import { isHan } from '@/shared/lib/han';
import type { Cue } from './transcriptImport';

/** Một mảnh của câu sau khi tách từ. isWord = false: dấu câu, khoảng trắng, chữ Latin. */
export interface CueToken {
  text: string;
  isWord: boolean;
  /** Pinyin của từ (khi máy chủ trả, hoặc ghép được từ pinyin cả câu) */
  pinyin?: string;
  /** Máy chủ cho biết từ có trong dữ liệu HSK hay không */
  inHsk?: boolean;
}

/** Trợ từ và từ quá phổ thông: không tính là "từ mới". */
export const PARTICLES = new Set(['了', '吧', '的', '呢', '吗', '啊', '嘛', '着', '过', '地', '得', '呀', '哦', '嗯', '哈', '啦']);

/** Từ thường gặp, giúp tách từ chính xác hơn khi kho từ vựng còn ít. */
const COMMON = [
  '怎么样', '一点儿', '一会儿', '不客气', '对不起', '没关系', '为什么', '怎么', '什么', '这个', '那个', '哪个', '这里', '那里', '哪里',
  '这儿', '那儿', '哪儿', '多少', '可以', '我们', '你们', '他们', '她们', '没有', '不是', '现在', '今天', '明天', '昨天', '时候', '东西',
  '朋友', '喜欢', '知道', '觉得', '一起', '一下', '一共', '认识', '高兴', '名字', '手机', '地铁', '老师', '学生', '中国', '汉语', '中文',
  '谢谢', '再见', '你好', '您好', '便宜', '因为', '所以', '但是', '已经', '还是', '或者', '应该', '需要', '希望', '准备', '开始',
];

const NUMERALS = /^[〇零一二三四五六七八九十百千万两]+$/;

/** Số (十五, 两千) hoặc trợ từ: không liệt kê là từ mới. */
export const isSkippableWord = (w: string) => NUMERALS.test(w) || PARTICLES.has(w);

const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;

/** Tách một đoạn toàn chữ Hán: ưu tiên từ dài nhất có trong từ điển, còn lại theo Intl.Segmenter. */
function segmentHanRun(run: string, dict: Set<string>): string[] {
  const seg = new Map<number, string>();
  if (segmenter) for (const s of segmenter.segment(run)) seg.set(s.index, s.segment);
  const out: string[] = [];
  let i = 0;
  while (i < run.length) {
    let word = '';
    for (let len = Math.min(4, run.length - i); len >= 2; len--) {
      const cand = run.slice(i, i + len);
      if (dict.has(cand)) { word = cand; break; }
    }
    if (!word) {
      word = seg.get(i) ?? run[i];
      // Không lấy cụm dính trợ từ ("贵了" → "贵" + "了").
      if (word.length > 1 && PARTICLES.has(word[word.length - 1])) word = word.slice(0, -1);
      // Không để Segmenter nuốt sang từ có trong từ điển phía sau.
      for (let k = 1; k < word.length; k++) {
        if ([2, 3, 4].some((len) => dict.has(run.slice(i + k, i + k + len)))) { word = word.slice(0, k); break; }
      }
    }
    // 儿化: "一点" + "儿" → "一点儿"
    if (word === '儿' && out.length) out[out.length - 1] += word;
    else out.push(word);
    i += word.length;
  }
  return out;
}

/** Âm tiết pinyin của cả câu, chỉ khi số âm tiết khớp số chữ Hán. */
function syllablesFor(cue: Cue): string[] | null {
  if (!cue.pinyin) return null;
  const syl = cue.pinyin.toLowerCase().split(/[\s,.!?;:'"，。！？；：、…·\-]+/).filter(Boolean);
  const hanCount = [...cue.text].filter(isHan).length;
  return syl.length === hanCount ? syl : null;
}

/**
 * Tách câu thành từ. Máy chủ trả cue.words thì dùng luôn;
 * không thì tự tách, với `known` (từ đã có trong kho) làm từ điển ưu tiên.
 */
export function tokenizeCue(cue: Cue, known: Set<string>): CueToken[] {
  if (cue.words?.length) {
    // Máy chủ bỏ dấu câu khỏi words: trả lại đúng câu bằng cách chèn phần còn thiếu.
    const out: CueToken[] = [];
    let pos = 0;
    for (const w of cue.words) {
      const at = cue.text.indexOf(w.text, pos);
      if (at < 0) continue;
      if (at > pos) out.push({ text: cue.text.slice(pos, at), isWord: false });
      out.push({ text: w.text, isWord: [...w.text].some(isHan), pinyin: w.pinyin?.replace(/\s+/g, ''), inHsk: w.inHsk });
      pos = at + w.text.length;
    }
    if (pos < cue.text.length) out.push({ text: cue.text.slice(pos), isWord: false });
    return out;
  }
  const dict = new Set([...COMMON, ...known]);
  const tokens: CueToken[] = [];
  for (const m of cue.text.matchAll(/(\p{Script=Han}+)|([^\p{Script=Han}]+)/gu)) {
    if (m[1]) for (const w of segmentHanRun(m[1], dict)) tokens.push({ text: w, isWord: true });
    else tokens.push({ text: m[2], isWord: false });
  }
  const syl = syllablesFor(cue);
  if (syl) {
    let k = 0;
    for (const t of tokens) {
      if (!t.isWord) continue;
      t.pinyin = syl.slice(k, k + t.text.length).join('');
      k += t.text.length;
    }
  }
  return tokens;
}

/** Một từ chưa có trong kho, gom từ các câu. */
export interface NewWordCandidate {
  hz: string;
  pinyin: string;
  /** Vị trí câu (trong danh sách truyền vào) có chứa từ này */
  cueIndexes: number[];
}

/**
 * Từ chưa có trong kho, theo thứ tự xuất hiện; bỏ số, trợ từ, từ đã có.
 * Máy chủ đánh dấu từ có trong dữ liệu HSK (inHsk) thì cũng coi là đã có.
 */
export function findNewWords(cues: Cue[], known: Set<string>): NewWordCandidate[] {
  const byHz = new Map<string, NewWordCandidate>();
  cues.forEach((cue, idx) => {
    for (const t of tokenizeCue(cue, known)) {
      if (!t.isWord || t.inHsk === true || known.has(t.text) || isSkippableWord(t.text)) continue;
      const c = byHz.get(t.text);
      if (c) {
        if (!c.cueIndexes.includes(idx)) c.cueIndexes.push(idx);
        if (!c.pinyin && t.pinyin) c.pinyin = t.pinyin;
      } else {
        byHz.set(t.text, { hz: t.text, pinyin: t.pinyin ?? '', cueIndexes: [idx] });
      }
    }
  });
  return [...byHz.values()];
}

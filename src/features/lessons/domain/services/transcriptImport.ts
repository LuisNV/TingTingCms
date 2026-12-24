import { round1, toSeconds } from '@/shared/lib/time';
import { newSentence, type Sentence } from '../entities/Lesson';
import { SentenceImportError } from './sentenceImport';

/** Một dòng phụ đề, mốc tính từ đầu tệp (giây). */
export interface Cue {
  start: number;
  end: number | null;
  text: string;
  /** Pinyin có dấu thanh, khi máy chủ trả kèm */
  pinyin?: string;
  /** Nghĩa tiếng Việt, khi máy chủ dịch kèm */
  vi?: string;
  /** Câu đã tách từ, khi máy chủ trả kèm (kèm gợi ý để thêm từ mới vào kho) */
  words?: CueWordHint[];
}

/** Gợi ý cho một chữ của từ (Hán Việt, chiết tự) — cùng dạng dữ liệu với mục Từ vựng. */
export interface SuggestedChar {
  char: string;
  hv: string;
  mean: string;
  parts: { c: string; name: string; mean: string }[];
  memo: string;
}

/** Một từ trong câu, do máy chủ tách. */
export interface CueWordHint {
  text: string;
  pinyin?: string;
  /** true: có trong dữ liệu HSK · false: chưa có · undefined: máy chủ không cho biết */
  inHsk?: boolean;
}

const ARROW = /((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})/;

const clean = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\{\\[^}]*\}/g, '').replace(/\s+/g, ' ').trim();

/** Phụ đề .srt / .vtt: "00:04:27,000 --> 00:04:29,600" + các dòng chữ. */
function parseSubtitles(txt: string): Cue[] {
  const cues: Cue[] = [];
  for (const block of txt.replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = block.split('\n');
    const i = lines.findIndex((l) => ARROW.test(l));
    if (i < 0) continue;
    const m = ARROW.exec(lines[i])!;
    const start = toSeconds(m[1]);
    const end = toSeconds(m[2]);
    const text = clean(lines.slice(i + 1).join(' '));
    if (start != null && text) cues.push({ start, end, text });
  }
  return cues;
}

/** Đọc tệp phụ đề .srt / .vtt. */
export function parseCues(input: string): Cue[] {
  const txt = input.trim();
  if (!txt) throw new SentenceImportError('Chưa có nội dung để nhập.');
  const cues = parseSubtitles(txt);
  if (!cues.length) {
    throw new SentenceImportError('Không tìm thấy câu nào có mốc giờ. Chọn tệp phụ đề .srt hoặc .vtt.');
  }
  return cues.sort((a, b) => a.start - b.start);
}

/** Dòng chú thích như [音乐], (掌声), 【笑声】: không phải lời thoại. */
export const isAnnotationCue = (text: string) => /^\s*[[(（【][^\])）】]*[\])）】]\s*$/.test(text);

/**
 * Đổi các câu đã chọn thành Sentence của bài.
 * Kết thúc: lấy từ phụ đề nếu có, không thì trước câu kế tiếp 0,4 giây (câu cuối +3 giây).
 */
export function cuesToSentences(cues: Cue[]): Sentence[] {
  const sorted = [...cues].sort((a, b) => a.start - b.start);
  return sorted.map((c, i) => {
    const next = sorted[i + 1]?.start;
    const end = c.end ?? (next != null ? Math.max(c.start + 0.5, next - 0.4) : c.start + 3);
    return newSentence(round1(c.start), round1(end), c.text, c.pinyin?.trim() ?? '', c.vi?.trim() ?? '');
  });
}

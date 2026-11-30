import { numToTone } from '@/shared/lib/pinyin';
import { round1, toSeconds } from '@/shared/lib/time';
import { newSentence, type Sentence } from '../entities/Lesson';
import { fillMissingEnds } from './sentenceTiming';

export class SentenceImportError extends Error {}

const r = (x: number | null) => (x == null ? null : round1(x));

/**
 * Đọc nội dung dán vào:
 * - Mảng JSON: [{"start": 2.0, "end": 5.6, "text": "…", "pinyin"?: "…", "vi"?: "…"}]
 * - Hoặc mỗi dòng: `2.0-5.6 | chữ Hán | pinyin | nghĩa`
 */
export function parseSentences(input: string): Sentence[] {
  const txt = input.trim();
  if (!txt) throw new SentenceImportError('Chưa có nội dung để dán.');

  if (txt[0] === '[') {
    let arr: unknown;
    try {
      arr = JSON.parse(txt);
    } catch {
      throw new SentenceImportError('JSON không đọc được. Kiểm tra dấu phẩy, ngoặc và dấu nháy kép.');
    }
    if (!Array.isArray(arr)) throw new SentenceImportError('JSON phải là một mảng các câu.');
    return arr.map((o: Record<string, unknown> | null, i) => {
      if (!o || typeof o.text !== 'string') throw new SentenceImportError(`Câu ${i + 1} thiếu "text".`);
      const st = toSeconds(o.start);
      if (st == null) throw new SentenceImportError(`Câu ${i + 1} thiếu "start" hoặc không phải số giây.`);
      const py = String(o.pinyin ?? o.py ?? '');
      const vi = String(o.vi ?? o.meaning ?? '');
      return newSentence(r(st), r(toSeconds(o.end)), o.text.trim(), numToTone(py), vi);
    });
  }

  return txt
    .split(/\n+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((line) => {
      const p = line.split(/\s*[|\t]\s*/);
      let st: number | null = null;
      let en: number | null = null;
      const rg = /^(\S+?)\s*(?:-|–|→)\s*(\S+)$/.exec(p[0]);
      if (rg && toSeconds(rg[1]) != null) {
        st = toSeconds(rg[1]);
        en = toSeconds(rg[2]);
        p.shift();
      } else if (toSeconds(p[0]) != null) {
        st = toSeconds(p.shift());
      }
      return newSentence(r(st), r(en), p[0] ?? '', numToTone(p[1] ?? ''), p[2] ?? '');
    });
}

/** Đọc + tự điền thời điểm còn thiếu (nối tiếp nhau cách 0,4s). */
export function importSentences(input: string, duration: number | null): Sentence[] {
  let t = 0;
  const rows = parseSentences(input).map((s) => {
    const start = s.start ?? round1(t);
    t = (s.end ?? start + 3) + 0.4;
    return { ...s, start };
  });
  return fillMissingEnds(rows, duration);
}

import type { Sentence } from '../entities/Lesson';

/** JSON câu gửi cho app (thời gian bằng giây, luôn có phần thập phân). */
export function exportSentencesJson(arr: Sentence[], withExtra: boolean): string {
  const data = arr
    .filter((s) => s.zh.trim())
    .map((s) => {
      const o: Record<string, unknown> = { start: s.start, end: s.end, text: s.zh.trim() };
      if (withExtra) {
        o.pinyin = s.py;
        o.vi = s.vi;
      }
      return o;
    });
  return JSON.stringify(data, null, 4).replace(/"(start|end)": (\d+)(,?)$/gm, '"$1": $2.0$3');
}

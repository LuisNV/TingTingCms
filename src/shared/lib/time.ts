/** Nhận "2.0", "2,0", "0:02", "0:02.5", "01:05" hoặc số → số giây; không hợp lệ → null. */
export function toSeconds(t: unknown): number | null {
  if (typeof t === 'number') return Number.isFinite(t) ? t : null;
  const s = String(t ?? '').trim().replace(',', '.');
  if (!s) return null;
  const m = /^(\d{1,2}):(\d{1,2}(?:\.\d+)?)$/.exec(s);
  if (m) return +m[1] * 60 + +m[2];
  return /^\d+(\.\d+)?$/.test(s) ? +s : null;
}

/** 65 → "01:05" */
export const toTimecode = (s: number): string =>
  String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/** 65.3 → "1:05.3" (dùng cho ô nhập thời điểm câu) */
export const formatTime = (s: number | null | undefined): string =>
  s == null ? '' : Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0');

export const round1 = (x: number): number => Math.round(x * 10) / 10;

/**
 * Nhận "2.0", "2,0", "0:02", "0:02.5", "01:05", "1:02:03" hoặc số → số giây; không hợp lệ → null.
 */
export function toSeconds(t: unknown): number | null {
  if (typeof t === 'number') return Number.isFinite(t) ? t : null;
  const s = String(t ?? '').trim().replace(',', '.');
  if (!s) return null;
  const m = /^(?:(\d{1,2}):)?(\d{1,3}):(\d{1,2}(?:\.\d+)?)$/.exec(s);
  if (m) return (m[1] ? +m[1] * 3600 : 0) + +m[2] * 60 + +m[3];
  return /^\d+(\.\d+)?$/.test(s) ? +s : null;
}

/** 65 → "01:05" (thời lượng bài, mốc trong bài) */
export const toTimecode = (s: number): string =>
  String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/** Mốc trên video gốc: 267 → "04:27", 3725 → "1:02:05" */
export const toClock = (s: number): string => {
  const h = Math.floor(s / 3600);
  const rest = toTimecode(s - h * 3600);
  return h ? `${h}:${rest}` : rest;
};

/** 65.3 → "1:05.3" (dùng cho ô nhập thời điểm câu) */
export const formatTime = (s: number | null | undefined): string =>
  s == null ? '' : Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0');

export const round1 = (x: number): number => Math.round(x * 10) / 10;

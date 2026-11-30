const HAN_RE = /\p{Script=Han}/u;

export const isHan = (c: string): boolean => HAN_RE.test(c);

/** Các chữ Hán khác nhau trong chuỗi, giữ thứ tự xuất hiện. */
export const hanChars = (s: string | undefined | null): string[] => [
  ...new Set([...(s ?? '')].filter(isHan)),
];

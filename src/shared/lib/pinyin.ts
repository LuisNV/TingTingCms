/** Đổi pinyin số thanh sang dấu thanh: "ni3 hao3" → "nǐ hǎo", "lv4" → "lǜ". */
const TONES: Record<string, string> = {
  a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ',
};

export function markSyllable(syl: string, tone: number): string {
  const s = syl.replace(/u:|v/g, 'ü').replace(/U:|V/g, 'Ü');
  if (!tone || tone === 5) return s;
  const l = s.toLowerCase();
  let i = l.indexOf('a');
  if (i < 0) i = l.indexOf('e');
  if (i < 0 && l.includes('ou')) i = l.indexOf('o');
  if (i < 0) {
    for (let k = l.length - 1; k >= 0; k--) {
      if ('iouü'.includes(l[k])) { i = k; break; }
    }
  }
  if (i < 0) return s;
  const m = TONES[l[i]][tone - 1];
  return s.slice(0, i) + (s[i] !== l[i] ? m.toUpperCase() : m) + s.slice(i + 1);
}

export const numToTone = (str: string): string =>
  str.replace(/([a-zA-ZüÜ:]+)([1-5])/g, (_, s: string, t: string) => markSyllable(s, +t));

export const hasToneNumber = (str: string): boolean => /[a-zü:][1-5]/i.test(str);

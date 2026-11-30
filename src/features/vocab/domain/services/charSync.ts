import { hanChars } from '@/shared/lib/han';
import type { CharInfo } from '../entities/Vocab';
import { HAN_VIET } from './hanVietDictionary';

/**
 * Giữ danh sách chữ (Hán Việt, chiết tự) khớp với từ đang gõ.
 * Chữ đã nhập trước đó được lấy lại từ `cache`, chữ mới được tự điền từ từ điển.
 */
export function syncCharsWithWord(hz: string, current: CharInfo[], cache: Map<string, CharInfo>): CharInfo[] {
  current.forEach((c) => cache.set(c.char, c));
  return hanChars(hz).map(
    (ch) =>
      cache.get(ch) ?? {
        char: ch,
        hv: HAN_VIET[ch]?.[0] ?? '',
        mean: HAN_VIET[ch]?.[1] ?? '',
        parts: [],
        memo: '',
      },
  );
}

export const sameCharOrder = (a: CharInfo[], b: string[]) =>
  a.length === b.length && a.every((c, i) => c.char === b[i]);

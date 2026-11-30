import type { HskFilter } from '@/shared/domain/types';
import type { Vocab } from '../entities/Vocab';

export const sortVocab = (list: Vocab[]) =>
  [...list].sort((a, b) => a.hsk - b.hsk || (a.ord ?? 0) - (b.ord ?? 0));

export function filterVocab(list: Vocab[], hsk: HskFilter, query: string): Vocab[] {
  const q = query.trim().toLowerCase();
  return sortVocab(
    list.filter((v) => (hsk === 'all' || v.hsk === hsk) && (!q || (v.hz + v.py + v.vi).toLowerCase().includes(q))),
  );
}

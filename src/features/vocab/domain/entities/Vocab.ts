import type { HskLevel, PublishStatus } from '@/shared/domain/types';

export const PARTS_OF_SPEECH = [
  'Danh từ', 'Động từ', 'Tính từ', 'Phó từ', 'Lượng từ', 'Đại từ', 'Số từ', 'Trợ từ', 'Cụm từ',
] as const;
export type PartOfSpeech = (typeof PARTS_OF_SPEECH)[number];

/** Tổng số từ của mỗi cấp HSK — hiện trong app dạng "HSK 1 · 3/150". */
export const LEVEL_TOTAL: Record<HskLevel, number> = { 1: 150, 2: 150, 3: 300, 4: 600, 5: 1300, 6: 2500 };

/** Một bộ phận khi chiết tự, ví dụ 亻 · nhân · người. */
export interface CharPart {
  c: string;
  name: string;
  mean: string;
}

/** Thông tin từng chữ Hán trong từ: âm Hán Việt, nghĩa, chiết tự, câu gợi nhớ. */
export interface CharInfo {
  char: string;
  hv: string;
  mean: string;
  parts: CharPart[];
  memo: string;
}

export interface Example {
  zh: string;
  py: string;
  vi: string;
  note: string;
}

export interface Vocab {
  id: string;
  revision?: number;
  hz: string;
  py: string;
  vi: string;
  pos: string;
  note: string;
  hsk: HskLevel;
  ord: number | null;
  status: PublishStatus;
  audio: string;
  /** Ý nghĩa ghép Hán Việt, ví dụ “ngươi tốt” → lời chào */
  hvg: string;
  chars: CharInfo[];
  examples: Example[];
}

export const emptyExample = (): Example => ({ zh: '', py: '', vi: '', note: '' });
export const emptyPart = (): CharPart => ({ c: '', name: '', mean: '' });

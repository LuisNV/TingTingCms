import { create } from 'zustand';
import type { HskFilter } from '@/shared/domain/types';

/** Trạng thái UI của danh sách từ — giữ lại khi chuyển qua lại giữa các trang. */
interface VocabFilterState {
  hsk: HskFilter;
  query: string;
  setHsk: (h: HskFilter) => void;
  setQuery: (q: string) => void;
}

export const useVocabFilterStore = create<VocabFilterState>()((set) => ({
  hsk: 'all',
  query: '',
  setHsk: (hsk) => set({ hsk }),
  setQuery: (query) => set({ query }),
}));

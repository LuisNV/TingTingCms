import { create } from 'zustand';
import type { HskFilter } from '@/shared/domain/types';

interface LessonFilterState {
  hsk: HskFilter;
  query: string;
  setHsk: (h: HskFilter) => void;
  setQuery: (q: string) => void;
}

export const useLessonFilterStore = create<LessonFilterState>()((set) => ({
  hsk: 'all',
  query: '',
  setHsk: (hsk) => set({ hsk }),
  setQuery: (query) => set({ query }),
}));

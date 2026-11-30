import { HSK_LEVELS, type HskFilter, type HskLevel } from '@/shared/domain/types';
import type { ChipOption } from '@/shared/ui/ChipGroup';

export type { HskFilter } from '@/shared/domain/types';

/** Chip lọc theo cấp: "Tất cả" + HSK 1–6 (không kèm số đếm). */
export const hskFilterOptions: ChipOption<HskFilter>[] = [
  { value: 'all', label: 'Tất cả' },
  ...HSK_LEVELS.map((n) => ({ value: n as HskFilter, label: `HSK ${n}` })),
];

export const hskPickerOptions: ChipOption<HskLevel>[] = HSK_LEVELS.map((n) => ({ value: n, label: `HSK ${n}` }));

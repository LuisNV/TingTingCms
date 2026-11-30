import { HSK_LEVELS, type HskFilter, type HskLevel } from '@/shared/domain/types';
export type { HskFilter } from '@/shared/domain/types';
import type { ChipOption } from '@/shared/ui/ChipGroup';


/** Chip lọc theo cấp: "Tất cả" + các cấp có dữ liệu (luôn hiện HSK 1–3). */
export function hskFilterOptions<T>(items: T[], levelOf: (t: T) => HskLevel): ChipOption<HskFilter>[] {
  const count = (l: HskFilter) => items.filter((x) => l === 'all' || levelOf(x) === l).length;
  return [
    { value: 'all', label: 'Tất cả', count: count('all') },
    ...HSK_LEVELS.map((n) => ({ value: n as HskFilter, label: `HSK ${n}`, count: count(n) })).filter(
      (o) => (o.count ?? 0) > 0 || (o.value as number) <= 3,
    ),
  ];
}

export const hskPickerOptions: ChipOption<HskLevel>[] = HSK_LEVELS.map((n) => ({ value: n, label: `HSK ${n}` }));

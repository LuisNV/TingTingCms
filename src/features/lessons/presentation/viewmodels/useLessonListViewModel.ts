import { useMemo } from 'react';
import { hskFilterOptions } from '@/shared/lib/hskFilter';
import { filterLessons, groupByTopic } from '../../domain/services/lessonFilter';
import { useLessonListQuery } from '../queries/lessonQueries';
import { useLessonFilterStore } from '../store/lessonFilterStore';

export function useLessonListViewModel() {
  const { data = [], isPending, error } = useLessonListQuery();
  const { hsk, query, setHsk, setQuery } = useLessonFilterStore();

  const groups = useMemo(() => groupByTopic(data, filterLessons(data, hsk, query)), [data, hsk, query]);
  const filterOptions = useMemo(() => hskFilterOptions(data, (l) => l.hsk), [data]);

  return {
    groups,
    filterOptions,
    hsk,
    query,
    setHsk,
    setQuery,
    isLoading: isPending,
    error: error ? 'Không tải được danh sách bài nghe.' : null,
  };
}

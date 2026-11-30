import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { hskFilterOptions } from '@/shared/lib/hskFilter';
import { filterVocab } from '../../domain/services/vocabFilter';
import { useVocabListQuery } from '../queries/vocabQueries';
import { useVocabFilterStore } from '../store/vocabFilterStore';

/** ViewModel danh sách từ: dữ liệu đã lọc + hành động cho View. */
export function useVocabListViewModel() {
  const { data = [], isPending, error } = useVocabListQuery();
  const { hsk, query, setHsk, setQuery } = useVocabFilterStore();
  const navigate = useNavigate();

  const rows = useMemo(() => filterVocab(data, hsk, query), [data, hsk, query]);
  const filterOptions = useMemo(() => hskFilterOptions(data, (v) => v.hsk), [data]);

  return {
    rows,
    filterOptions,
    hsk,
    query,
    isLoading: isPending,
    error: error ? 'Không tải được danh sách từ.' : null,
    setHsk,
    setQuery,
    openWord: (id: string) => navigate(`/vocab/${id}`),
  };
}

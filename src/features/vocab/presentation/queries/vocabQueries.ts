import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { HskLevel, PublishStatus } from '@/shared/domain/types';
import { useMemo } from 'react';
import type { Vocab } from '../../domain/entities/Vocab';
import type { QuickAddInput } from '../../domain/usecases/QuickAddVocabUseCase';
import { useVocabModule } from '../../di/VocabModuleContext';

export const vocabKeys = {
  all: ['vocab'] as const,
  list: () => [...vocabKeys.all, 'list'] as const,
  detail: (id: string) => [...vocabKeys.all, 'detail', id] as const,
  draft: (hsk: HskLevel) => [...vocabKeys.all, 'draft', hsk] as const,
};

export function useVocabListQuery() {
  const { getVocabList } = useVocabModule();
  return useQuery({ queryKey: vocabKeys.list(), queryFn: () => getVocabList.execute() });
}

export function useVocabCount() {
  return useVocabListQuery().data?.length;
}

/** Nguồn dữ liệu cho trang soạn: từ có sẵn (theo id) hoặc bản nháp mới. */
export function useVocabSourceQuery(id: string | undefined, newHsk: HskLevel) {
  const { getVocabById, createVocabDraft } = useVocabModule();
  return useQuery({
    queryKey: id ? vocabKeys.detail(id) : vocabKeys.draft(newHsk),
    queryFn: () => (id ? getVocabById.execute(id) : createVocabDraft.execute(newHsk)),
    staleTime: id ? 0 : Infinity,
    gcTime: id ? 5 * 60_000 : 0,
    refetchOnWindowFocus: false,
  });
}

export function useSaveVocabMutation() {
  const { saveVocab } = useVocabModule();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ vocab, status }: { vocab: Vocab; status: PublishStatus }) => saveVocab.execute(vocab, status),
    onSuccess: (res) => {
      if (!res.ok) return;
      qc.invalidateQueries({ queryKey: vocabKeys.list() });
      qc.setQueryData(vocabKeys.detail(res.value.id), res.value);
    },
  });
}

/** Tập chữ Hán của mọi từ trong kho (cả bản nháp), để biết từ nào chưa có. undefined khi chưa tải xong. */
export function useKnownVocabSet(): Set<string> | undefined {
  const { data } = useVocabListQuery();
  return useMemo(() => (data ? new Set(data.map((v) => v.hz.trim())) : undefined), [data]);
}

export function useQuickAddVocabMutation() {
  const { quickAddVocab } = useVocabModule();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: QuickAddInput) => quickAddVocab.execute(input),
    onSuccess: (res) => {
      if (!res.ok) return;
      qc.setQueryData<Vocab[]>(vocabKeys.list(), (list) => (list ? [...list, res.value] : list));
      qc.setQueryData(vocabKeys.detail(res.value.id), res.value);
      qc.invalidateQueries({ queryKey: vocabKeys.list() });
    },
  });
}

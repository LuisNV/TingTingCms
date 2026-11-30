import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { HskLevel, PublishStatus } from '@/shared/domain/types';
import type { Lesson } from '../../domain/entities/Lesson';
import type { TranscriptRequest } from '../../domain/repositories/TranscriptRepository';
import { useLessonModule } from '../../di/LessonModuleContext';

export const lessonKeys = {
  all: ['lessons'] as const,
  list: () => [...lessonKeys.all, 'list'] as const,
  detail: (id: string) => [...lessonKeys.all, 'detail', id] as const,
  draft: (hsk: HskLevel) => [...lessonKeys.all, 'draft', hsk] as const,
};

export function useLessonListQuery() {
  const { getLessonList } = useLessonModule();
  return useQuery({ queryKey: lessonKeys.list(), queryFn: () => getLessonList.execute() });
}

export function useLessonCount() {
  return useLessonListQuery().data?.length;
}

export function useLessonSourceQuery(id: string | undefined, newHsk: HskLevel) {
  const { getLessonById, createLessonDraft } = useLessonModule();
  return useQuery({
    queryKey: id ? lessonKeys.detail(id) : lessonKeys.draft(newHsk),
    queryFn: async () => (id ? getLessonById.execute(id) : createLessonDraft.execute(newHsk)),
    staleTime: id ? 0 : Infinity,
    gcTime: id ? 5 * 60_000 : 0,
    refetchOnWindowFocus: false,
  });
}

export function useSaveLessonMutation() {
  const { saveLesson } = useLessonModule();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ lesson, status }: { lesson: Lesson; status: PublishStatus }) => saveLesson.execute(lesson, status),
    onSuccess: (res) => {
      if (!res.ok) return;
      qc.invalidateQueries({ queryKey: lessonKeys.list() });
      qc.setQueryData(lessonKeys.detail(res.value.id), res.value);
    },
  });
}

export function useGenerateTranscriptMutation() {
  const { generateTranscript } = useLessonModule();
  return useMutation({ mutationFn: (req: TranscriptRequest) => generateTranscript.execute(req) });
}

export const useCanGenerateTranscript = () => useLessonModule().canGenerateTranscript;

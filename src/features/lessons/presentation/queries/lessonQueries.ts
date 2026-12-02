import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { env } from '@/shared/config/env';
import { httpClient } from '@/shared/data/httpClient';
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

export function useStoredLessonMedia(lesson: Lesson, enabled: boolean) {
  return useQuery({
    queryKey: [...lessonKeys.detail(lesson.id), 'media', lesson.revision],
    enabled: enabled && env.useRemoteApi && lesson.video === `/api/v1/lessons/${lesson.id}/media`,
    queryFn: async ({ signal }) => {
      const { data } = await httpClient.get<Blob>(`/admin/lessons/${encodeURIComponent(lesson.id)}/media`,
        { responseType: 'blob', timeout: 180_000, signal });
      return new File([data], 'lesson-media', { type: data.type });
    },
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
}

export function useSaveLessonMutation() {
  const { saveLesson } = useLessonModule();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ lesson, status, file }: { lesson: Lesson; status: PublishStatus; file?: File }) =>
      saveLesson.execute(lesson, status, file),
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

export function useGenerateFileTranscriptMutation() {
  const { generateTranscript } = useLessonModule();
  return useMutation({
    mutationFn: (req: Parameters<typeof generateTranscript.executeFile>[0]) => generateTranscript.executeFile(req),
  });
}

export const useCanGenerateTranscript = () => useLessonModule().canGenerateTranscript;

/** Xóa: bỏ bài khỏi danh sách ngay, rồi tải lại danh sách. */
export function useDeleteLessonMutation() {
  const { deleteLesson } = useLessonModule();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (l: Pick<Lesson, 'id' | 'revision'>) => deleteLesson.execute(l),
    onSuccess: (res, l) => {
      if (!res.ok) return;
      qc.setQueryData<Lesson[]>(lessonKeys.list(), (list) => list?.filter((x) => x.id !== l.id));
      qc.removeQueries({ queryKey: lessonKeys.detail(l.id) });
      qc.invalidateQueries({ queryKey: lessonKeys.list() });
    },
  });
}

export function useRestoreLessonMutation() {
  const { restoreLesson } = useLessonModule();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, revision }: { id: string; revision?: number }) => restoreLesson.execute(id, revision),
    onSuccess: (l) => {
      qc.setQueryData(lessonKeys.detail(l.id), l);
      qc.invalidateQueries({ queryKey: lessonKeys.list() });
    },
  });
}

export function useUnpublishLessonMutation() {
  const { unpublishLesson } = useLessonModule();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unpublishLesson.execute(id),
    onSuccess: (l) => {
      qc.setQueryData(lessonKeys.detail(l.id), l);
      qc.invalidateQueries({ queryKey: lessonKeys.list() });
    },
  });
}

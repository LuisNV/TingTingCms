import { useState } from 'react';
import { toast } from 'sonner';
import { useCurrentUser } from '@/features/auth';
import { apiErrorMessage } from '@/shared/data/apiResponse';
import type { Lesson } from '../../domain/entities/Lesson';
import { canDeleteLesson } from '../../domain/services/lessonPermissions';
import { useDeleteLessonMutation, useRestoreLessonMutation, useUnpublishLessonMutation } from '../queries/lessonQueries';
import { showUndoToast } from '../components/UndoToast';

export type DeleteTarget = Pick<Lesson, 'id' | 'revision' | 'title' | 'status' | 'listens' | 'sentences' | 'sentenceCount'>;

/**
 * ViewModel xóa bài nghe, dùng chung cho danh sách và trang sửa:
 * quyền xóa, hộp xác nhận, xóa, hoàn tác 10 giây, gỡ khỏi app.
 */
export function useDeleteLessonViewModel(onDeleted?: (l: DeleteTarget) => void) {
  const user = useCurrentUser();
  const del = useDeleteLessonMutation();
  const restore = useRestoreLessonMutation();
  const unpublishMut = useUnpublishLessonMutation();
  const [target, setTarget] = useState<DeleteTarget | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    if (!target) return;
    setError(null);
    const res = await del.mutateAsync(target);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    const l = target;
    setTarget(null);
    onDeleted?.(l);
    if (!res.canUndo) {
      toast('Bài nghe đã được xóa.');
      return;
    }
    showUndoToast(`Đã xóa “${l.title}”`, async () => {
      try {
        await restore.mutateAsync({ id: l.id, revision: l.revision === undefined ? undefined : l.revision + 1 });
        toast(`Đã khôi phục “${l.title}”${l.status === 'live' ? ', bài đang hiển thị lại trên app' : ''}`);
      } catch (e) {
        toast(apiErrorMessage(e, 'Không khôi phục được bài. Vui lòng thử lại.'));
      }
    });
  }

  async function unpublish(l: Pick<Lesson, 'id' | 'title'>) {
    setTarget(null);
    try {
      await unpublishMut.mutateAsync(l.id);
      toast(`Đã gỡ “${l.title}” khỏi app, bài chuyển về bản nháp`);
    } catch (e) {
      toast(apiErrorMessage(e, 'Không gỡ được bài khỏi app. Vui lòng thử lại.'));
    }
  }

  return {
    permission: (l: Pick<Lesson, 'status'>) => canDeleteLesson(l, user?.roles),
    target,
    error,
    isDeleting: del.isPending,
    open: (l: DeleteTarget) => {
      setError(null);
      setTarget(l);
    },
    close: () => setTarget(null),
    confirm,
    unpublish,
  };
}

export type DeleteLessonViewModel = ReturnType<typeof useDeleteLessonViewModel>;

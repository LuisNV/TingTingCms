import { Section } from '@/shared/ui';
import '../lessons.css';
import type { Lesson } from '../../domain/entities/Lesson';
import type { DeleteLessonViewModel } from '../viewmodels/useDeleteLessonViewModel';
import { TrashIcon } from './DeleteLessonDialog';

/** Mục "Xóa bài nghe" cuối trang sửa (chỉ bài đã lưu). */
export function LessonDangerZone({ lesson, del, onUnpublish }: { lesson: Lesson; del: DeleteLessonViewModel; onUnpublish: () => void }) {
  const perm = del.permission(lesson);
  const count = lesson.sentences.length;
  return (
    <Section title="Xóa bài nghe">
      <div className="card danger-zone">
        {lesson.status === 'live' && (
          <>
            <div className="dz-row">
              <div className="dz-text">
                <b>Gỡ bài khỏi app trước</b>
                <span>Chuyển về bản nháp: người học không thấy bài nữa, nội dung vẫn giữ để sửa và đăng lại.</span>
              </div>
              <button type="button" className="btn" onClick={onUnpublish}>Chuyển về bản nháp</button>
            </div>
            <hr />
          </>
        )}
        <div className="dz-row">
          <div className="dz-text">
            <b className="bad">Xóa vĩnh viễn</b>
            <span>
              {perm.allowed
                ? `Xóa bài, ${count} câu${lesson.status === 'live' ? ' và lượt nghe' : ''}. Có 10 giây để hoàn tác ngay sau khi xóa.`
                : perm.reason + '.'}
            </span>
          </div>
          <button type="button" className="btn danger-outline" disabled={!perm.allowed} onClick={() => del.open(lesson)}>
            <TrashIcon size={16} />Xóa bài nghe…
          </button>
        </div>
      </div>
    </Section>
  );
}

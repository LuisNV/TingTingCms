import { useEffect, useRef, useState } from 'react';
import '../lessons.css';
import type { DeleteLessonViewModel } from '../viewmodels/useDeleteLessonViewModel';

const TrashIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10" />
  </svg>
);
export { TrashIcon };

/** Hộp xác nhận xóa: bản nháp hỏi một câu; bài đã đăng phải tích ô "Tôi hiểu…". */
export function DeleteLessonDialog({ vm }: { vm: DeleteLessonViewModel }) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const l = vm.target;
  const [understood, setUnderstood] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (l && !d.open) {
      setUnderstood(false);
      d.showModal();
      // Huỷ được chọn sẵn: Enter vô tình không xóa bài.
      cancelRef.current?.focus();
    }
    if (!l && d.open) d.close();
  }, [l]);

  const live = l?.status === 'live';
  const count = l ? (l.sentenceCount ?? l.sentences.length) : 0;
  const canConfirm = !vm.isDeleting && (!live || understood);

  return (
    <dialog
      ref={ref}
      className="logout-dialog del-dialog"
      aria-labelledby="del-title"
      onCancel={(e) => {
        e.preventDefault();
        vm.close();
      }}
      onClick={(e) => e.target === e.currentTarget && vm.close()}
    >
      {l && (
        <div className="logout-body">
          <span className="logout-ic"><TrashIcon size={26} /></span>
          <div className="logout-text">
            <h2 id="del-title">{live ? `Xóa bài “${l.title}”?` : `Xóa bản nháp “${l.title}”?`}</h2>
            <p>{live ? 'Bài đang hiển thị trên app.' : `Bản nháp và ${count} câu sẽ biến mất khỏi danh sách. Bạn có thể hoàn tác trong 10 giây.`}</p>
          </div>
          {live && (
            <>
              <div className="del-warn">
                <b>{l.listens} lượt nghe · {count} câu.</b> Sau khi xóa, người học không thể mở bài này.
              </div>
              <label className="del-check">
                <input type="checkbox" checked={understood} onChange={(e) => setUnderstood(e.target.checked)} />
                Tôi hiểu bài và {count} câu sẽ bị ẩn khỏi app.
              </label>
            </>
          )}
          {vm.error && (
            <div className="alert" role="alert" style={{ width: '100%', boxSizing: 'border-box', textAlign: 'left' }}>
              <span>{vm.error}</span>
            </div>
          )}
          <div className="logout-actions">
            <button
              type="button"
              className="btn danger lg"
              onClick={vm.confirm}
              disabled={!canConfirm}
              title={live && !understood ? 'Đánh dấu ô xác nhận để xóa' : undefined}
            >
              {vm.isDeleting ? 'Đang xóa…' : live ? 'Xóa bài' : 'Xóa bản nháp'}
            </button>
            <button ref={cancelRef} type="button" className="btn lg" onClick={vm.close}>Huỷ</button>
          </div>
          {live && (
            <button type="button" className="link-btn" onClick={() => vm.unpublish(l)}>
              Chỉ gỡ khỏi app (chuyển về bản nháp)
            </button>
          )}
        </div>
      )}
    </dialog>
  );
}

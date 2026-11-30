import { toast } from 'sonner';
import '../lessons.css';

const UNDO_MS = 10_000;

/** Thông báo "Đã xóa …" kèm nút Hoàn tác và thanh đếm ngược 10 giây. */
export function showUndoToast(text: string, onUndo: () => void) {
  toast.custom(
    (id) => (
      <div className="undo-toast" role="status">
        <div className="undo-row">
          <span>{text}</span>
          <button
            type="button"
            onClick={() => {
              toast.dismiss(id);
              onUndo();
            }}
          >
            Hoàn tác
          </button>
        </div>
        <div className="undo-bar" aria-hidden="true"><span style={{ animationDuration: `${UNDO_MS}ms` }} /></div>
      </div>
    ),
    { duration: UNDO_MS, unstyled: true },
  );
}

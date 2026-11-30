import { useEffect, useRef } from 'react';

interface Props {
  open: boolean;
  unsavedLabel: string | null;
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onStayAndSave: () => void;
}

const LogoutIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 4H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    <path d="M12 6l4 4-4 4M16 10H8" />
  </svg>
);
export { LogoutIcon };

/** Hộp xác nhận đăng xuất (thẻ <dialog> gốc: tự giữ focus, Esc để đóng). */
export function LogoutDialog({ open, unsavedLabel, busy, onConfirm, onCancel, onStayAndSave }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="logout-dialog"
      aria-labelledby="logout-title"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="logout-body">
        <span className="logout-ic"><LogoutIcon size={26} /></span>
        <div className="logout-text">
          <h2 id="logout-title">Đăng xuất khỏi TingTing CMS?</h2>
          <p>
            {unsavedLabel ? (
              <>Bạn đang có bản nháp chưa lưu ở <b>{unsavedLabel}</b>. Nếu đăng xuất bây giờ, phần chưa lưu sẽ mất.</>
            ) : (
              'Bạn sẽ cần đăng nhập lại để tiếp tục quản lý nội dung.'
            )}
          </p>
        </div>
        <div className="logout-actions">
          <button type="button" className="btn danger lg" onClick={onConfirm} disabled={busy}>
            {busy ? 'Đang đăng xuất…' : 'Đăng xuất'}
          </button>
          {unsavedLabel ? (
            <button type="button" className="btn lg" onClick={onStayAndSave} autoFocus>Ở lại và lưu nháp</button>
          ) : (
            <button type="button" className="btn lg" onClick={onCancel} autoFocus>Huỷ</button>
          )}
        </div>
      </div>
    </dialog>
  );
}

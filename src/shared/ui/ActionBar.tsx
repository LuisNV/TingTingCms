import clsx from 'clsx';

interface Props {
  message: string;
  isError?: boolean;
  busy?: boolean;
  onDraft: () => void;
}

/** Thanh dính đáy form: thông báo + Lưu nháp + Đăng lên app (submit). */
export function ActionBar({ message, isError, busy, onDraft }: Props) {
  return (
    <div className="actions">
      <span className={clsx('msg', isError && 'bad')} role="status">{message}</span>
      <button className="btn" type="button" onClick={onDraft} disabled={busy}>Lưu nháp</button>
      <button className="btn primary" type="submit" disabled={busy}>Đăng lên app</button>
    </div>
  );
}

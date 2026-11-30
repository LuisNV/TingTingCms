import clsx from 'clsx';

interface Props {
  message: string;
  isError?: boolean;
  busy?: boolean;
  onDraft: () => void;
  draftLabel?: string;
}

/** Thanh dính đáy form: thông báo + Lưu nháp + Đăng lên app (submit). */
export function ActionBar({ message, isError, busy, onDraft, draftLabel = 'Lưu nháp' }: Props) {
  return (
    <div className="actions">
      <span className={clsx('msg', isError && 'bad')} role="status">{message}</span>
      <button className="btn" type="button" onClick={onDraft} disabled={busy}>{draftLabel}</button>
      <button className="btn primary" type="submit" disabled={busy}>Đăng lên app</button>
    </div>
  );
}

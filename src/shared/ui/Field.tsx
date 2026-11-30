import type { ReactNode } from 'react';

interface Props {
  label: ReactNode;
  htmlFor?: string;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}

/** Nhãn + ô nhập + gợi ý + lỗi. Không có htmlFor → nhãn là <span> (cho nhóm chip). */
export function Field({ label, htmlFor, required, hint, error, children }: Props) {
  const lbl = (
    <>
      {label} {required && <span className="req">*</span>}
    </>
  );
  return (
    <div className="field">
      {htmlFor ? <label htmlFor={htmlFor}>{lbl}</label> : <span className="lbl">{lbl}</span>}
      {children}
      {hint && <span className="hint">{hint}</span>}
      {error && <span className="err-msg">{error}</span>}
    </div>
  );
}

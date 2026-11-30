import { useState, type ReactNode } from 'react';
import clsx from 'clsx';

/** Khung iPhone bên phải trang soạn; trên màn hẹp có nút ẩn/hiện. */
export function PhonePreview({ note, children }: { note: string; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className={clsx('pv', collapsed && 'collapsed')}>
      <span className="pv-label">Xem trước trên app</span>
      <button className="btn sm pv-toggle" type="button" onClick={() => setCollapsed((c) => !c)}>
        {collapsed ? 'Hiện xem trước' : 'Ẩn xem trước'}
      </button>
      <div className="phone-frame">
        <div className="phone-scale">
          <span className="island" aria-hidden="true" />
          <div className="phone">{children}</div>
        </div>
      </div>
      <span className="pv-note">{note}</span>
    </div>
  );
}

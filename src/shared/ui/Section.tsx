import type { ReactNode } from 'react';

export function Section({ title, optional, extra, children }: { title: string; optional?: boolean; extra?: ReactNode; children: ReactNode }) {
  return (
    <div className="sec">
      <h2>
        {title}
        {optional && <span className="opt">không bắt buộc</span>}
        {extra && <span className="opt">{extra}</span>}
      </h2>
      {children}
    </div>
  );
}

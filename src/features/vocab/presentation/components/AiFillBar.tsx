import { AI_FIELD_LABEL, type AiFillViewModel, type AiMark } from '../viewmodels/useAiFillViewModel';

const Spark = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9z" />
    <path d="M19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9z" />
  </svg>
);

/** Nhãn nhỏ cạnh tên ô: "AI" khi ô đang là giá trị AI điền, "Đã sửa" khi người dùng sửa lại. */
export function AiTag({ mark }: { mark: AiMark }) {
  if (!mark) return null;
  return mark === 'ai' ? <span className="ai-tag">AI</span> : <span className="ai-tag edited">Đã sửa</span>;
}

/** Dải "Điền bằng AI" ngay dưới tiêu đề hộp Thêm từ. */
export function AiFillBar({ ai, hz }: { ai: AiFillViewModel; hz: string }) {
  const p = ai.phase;
  if (p.kind === 'error' && p.hidden) return null;

  if (p.kind === 'loading') {
    return (
      <div className="ai-bar on" role="status">
        <svg className="ai-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9" /></svg>
        <span className="ai-text"><b>{p.only ? `AI đang tạo lại ${AI_FIELD_LABEL[p.only].toLowerCase()}…` : 'AI đang điền…'}</b></span>
        <button type="button" className="ai-btn ghost" onClick={ai.cancel}>Huỷ</button>
      </div>
    );
  }

  if (p.kind === 'error') {
    return (
      <div className="ai-bar err" role="alert">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 8v5M12 16.5v.5" /><circle cx="12" cy="12" r="9" /></svg>
        <span className="ai-text">{p.message} Bạn vẫn nhập tay và lưu bình thường.</span>
        <button type="button" className="ai-btn ghost" onClick={ai.fill}>Thử lại</button>
      </div>
    );
  }

  if (p.kind === 'done') {
    const n = p.filled.length;
    return (
      <div className="ai-bar on" role="status">
        <Spark />
        <span className="ai-text">
          <b>{n ? `AI đã điền ${n} mục` : p.kept.length ? 'AI không đổi mục nào' : 'Đã có bản AI'}</b>
          {p.kept.length > 0 ? (
            <span>
              Giữ nguyên <b>{p.kept.map((f) => AI_FIELD_LABEL[f]).join(', ')}</b> vì bạn đã sửa.{' '}
              <button type="button" className="link-btn" onClick={ai.useAiForKept}>Dùng bản AI</button>
            </span>
          ) : (
            <span>Kiểm tra các ô có nhãn <span className="ai-tag">AI</span> trước khi lưu. Ô bạn sửa tay sẽ không bị ghi đè.</span>
          )}
        </span>
        <button type="button" className="ai-btn ghost" onClick={ai.fill}>Tạo lại</button>
      </div>
    );
  }

  return (
    <div className="ai-bar">
      <span className="ai-text muted">Điền nghĩa, từ loại, Hán Việt, HSK, chiết tự và câu ví dụ cho “{hz}”.</span>
      <button type="button" className="ai-btn" onClick={ai.fill}><Spark />Điền bằng AI</button>
    </div>
  );
}

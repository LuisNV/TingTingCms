import clsx from 'clsx';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';
import '../lessons.css';

const Spinner = () => (
  <svg className="spin" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M8 2a6 6 0 1 1-6 6" />
  </svg>
);

/**
 * Khung "Transcript" dưới ô chọn tệp: nhận dạng giọng nói trong tệp tải lên.
 * Trạng thái: tạo, đang tạo, đã tạo, không tạo được.
 */
export function TranscriptBar({ vm }: { vm: LessonEditorViewModel }) {
  const t = vm.transcript;
  const err = !t.isGenerating ? t.error : null;
  const tone = err ? (err.code === 'too_long' ? 'warn' : 'bad') : '';
  const blocked = !t.canGenerate || !!t.fileProblem;

  return (
    <div className={clsx('tr-bar', tone)} aria-live="polite">
      <div className="tr-text">
        <b>Transcript</b>
        {t.isGenerating ? (
          <span className="link-msg checking">
            <Spinner />
            Đang nhận dạng giọng nói trong tệp… có thể mất 1–2 phút. Vẫn soạn các phần khác được.
          </span>
        ) : err ? (
          <span className={clsx('tr-err', tone)}>{err.message}</span>
        ) : t.result ? (
          <>
            <span className="tr-done">Đã tạo {t.result.cues.length} câu.</span>
            <span className={clsx('pill', t.needsReview ? 'warn' : 'ok')}>{t.sourceLabel}</span>
          </>
        ) : !t.canGenerate ? (
          <span className="hint">
            Cần kết nối máy chủ Workhub để tạo tự động. Trong lúc này hãy tải tệp phụ đề ở mục Các câu.
          </span>
        ) : t.fileProblem ? (
          <span className="hint warn-text">{t.fileProblem}</span>
        ) : (
          <span className="hint">
            Nhận dạng lời thoại tiếng Trung trong tệp, kèm pinyin, bản dịch và từ mới. Nhận M4A, MP3, MP4 · tối đa 24 MB, 5 phút.
          </span>
        )}
      </div>

      {t.isGenerating ? (
        <button type="button" className="btn primary sm" disabled>Đang tạo…</button>
      ) : err ? (
        <>
          <button type="button" className="btn sm" onClick={t.useSubtitleInstead}>Tải tệp phụ đề</button>
          <button type="button" className="btn primary sm" onClick={t.generate} disabled={blocked}>Thử lại</button>
        </>
      ) : t.result ? (
        <>
          <button type="button" className="btn sm" onClick={t.generate} disabled={blocked}>Tạo lại</button>
          <button type="button" className="btn primary sm" onClick={t.open}>Xem và chọn câu</button>
        </>
      ) : (
        <button type="button" className="btn primary sm" onClick={t.generate} disabled={blocked}>Tạo transcript</button>
      )}
    </div>
  );
}

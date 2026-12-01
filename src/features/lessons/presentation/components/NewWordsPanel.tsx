import clsx from 'clsx';
import { QuickAddWordDialog } from '@/features/vocab';
import type { Cue } from '../../domain/services/transcriptImport';
import type { NewWordsViewModel } from '../viewmodels/useNewWordsViewModel';
import '../lessons.css';

type Analysis = NonNullable<ReturnType<NewWordsViewModel['analyze']>>;

const Check = () => (
  <svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9.5l4 4 8-9" />
  </svg>
);

/** Câu đã tách từ; từ chưa có trong kho gạch chân cam, bấm để thêm. */
export function SegmentedSentence({ index, a, cues, nw }: { index: number; a: Analysis; cues: Cue[]; nw: NewWordsViewModel }) {
  return (
    <span className="zh seg" lang="zh-CN">
      {a.tokens[index].map((t, i) => {
        const st = a.tokenStatus(t);
        if (st === 'new') {
          const c = a.candidates.find((x) => x.hz === t.text)!;
          return (
            <button
              key={i}
              type="button"
              className="w-new"
              title={`“${t.text}” chưa có trong kho — bấm để thêm`}
              onClick={(e) => {
                e.preventDefault();
                nw.open(c, cues);
              }}
            >
              {t.text}
            </button>
          );
        }
        return <span key={i} className={clsx(st === 'added' && 'w-added')}>{t.text}</span>;
      })}
    </span>
  );
}

/** Khung "Từ chưa có trong kho" dưới bảng xem trước. */
export function NewWordsPanel({ a, cues, nw }: { a: Analysis; cues: Cue[]; nw: NewWordsViewModel }) {
  const shown = a.candidates;
  return (
    <section className="nw-panel" aria-label="Từ chưa có trong kho">
      {shown.length === 0 ? (
        <div className="nw-empty"><Check />Tất cả từ trong các câu đã có trong kho.</div>
      ) : (
        <>
          <div className="nw-head">
            <div>
              <b>Từ chưa có trong kho · {a.pending} từ</b>
              <span>Thêm để người học tra được nghĩa khi chạm vào từ trong bài nghe. Từ thêm từ đây lưu ở dạng bản nháp.</span>
            </div>
            {a.pending > 0 && (
              <button type="button" className="btn sm" onClick={() => nw.ignoreAll(shown.filter((c) => a.status(c.hz) === 'new').map((c) => c.hz))}>
                Bỏ qua tất cả
              </button>
            )}
          </div>
          {shown.map((c) => {
            const st = a.status(c.hz);
            const where = `${c.cueIndexes.length} câu · câu ${c.cueIndexes.map((i) => i + 1).join(', ')}`;
            return (
              <div key={c.hz} className={clsx('nw-row', st === 'ignored' && 'ignored')}>
                <span className="nw-hz" lang="zh-CN">{c.hz}</span>
                <span className="nw-info">
                  {(c.suggestion?.pinyin || c.pinyin) && (
                    <span className="py">
                      {c.suggestion?.pinyin || c.pinyin}
                      {c.suggestion?.meaning && <span className="nw-mean"> · {c.suggestion.meaning}</span>}
                    </span>
                  )}
                  <span className="sub">{st === 'ignored' ? 'Đã bỏ qua trong bài này' : st === 'exists' ? 'Vừa có người khác thêm vào kho' : where}</span>
                </span>
                {c.suggestion?.hsk && st === 'new' ? <span className="nw-hsk">Gợi ý HSK {c.suggestion.hsk}</span> : <span />}
                <span className="nw-act">
                  {st === 'new' && (
                    <>
                      <button type="button" className="btn text sm muted-btn" onClick={() => nw.ignore(c.hz)}>Bỏ qua</button>
                      <button type="button" className="btn primary sm" onClick={() => nw.open(c, cues)}>+ Thêm</button>
                    </>
                  )}
                  {st === 'ignored' && <button type="button" className="btn text sm" onClick={() => nw.unignore(c.hz)}>Hoàn tác</button>}
                  {st === 'added' && (
                    <>
                      <span className="nw-badge ok"><Check />Đã thêm · bản nháp</span>
                      <a href={`/vocab/${nw.addedId(c.hz)}`} target="_blank" rel="noreferrer">Mở</a>
                    </>
                  )}
                  {st === 'exists' && <span className="nw-badge">Đã có trong kho</span>}
                </span>
              </div>
            );
          })}
        </>
      )}
      {a.knownInText.length > 0 && (
        <div className="nw-foot">
          Đã có trong kho hoặc dữ liệu HSK: {a.knownInText.join(' · ')}. Số và trợ từ (了, 吧…) không liệt kê.
        </div>
      )}
      <QuickAddWordDialog seed={nw.seed} onClose={nw.close} onDone={nw.onDone} />
    </section>
  );
}

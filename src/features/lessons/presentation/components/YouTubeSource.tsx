import clsx from 'clsx';
import { features } from '@/shared/config/features';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';
import { TranscriptBar } from './TranscriptBar';

const Check = () => (
  <svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9.5l4 4 8-9" />
  </svg>
);
const Spinner = () => (
  <svg className="spin" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M8 2a6 6 0 1 1-6 6" />
  </svg>
);

/** Ô link + trình phát YouTube nhúng + thanh thời gian có tô đoạn bài nghe. */
export function YouTubeSource({ vm }: { vm: LessonEditorViewModel }) {
  const { register, formState: { errors } } = vm.form;
  const yt = vm.yt;
  const st = yt.linkStatus;
  const formErr = errors.youtube?.url?.message;
  const bad = st.kind === 'invalid' || st.kind === 'error' || !!formErr;

  return (
    <>
      <div className="field">
        <label htmlFor="yt-link">Link YouTube</label>
        <input
          id="yt-link"
          className={clsx('input', bad && 'err', st.kind === 'ok' && !formErr && 'ok')}
          placeholder="https://youtu.be/… hoặc https://www.youtube.com/watch?v=…"
          autoComplete="off"
          inputMode="url"
          aria-invalid={bad}
          aria-describedby="yt-link-msg"
          {...register('youtube.url')}
        />
        <div id="yt-link-msg" aria-live="polite">
          {st.kind === 'ok' && !formErr && <span className="link-msg ok"><Check />{st.message}</span>}
          {st.kind === 'checking' && <span className="link-msg checking"><Spinner />{st.message}</span>}
          {(st.kind === 'invalid' || st.kind === 'error') && (
            <span className="link-msg error">
              <span>{st.message}</span>
              {st.kind === 'error' && st.embedBlocked && features.lessonFileUpload && (
                <button type="button" className="btn sm" onClick={() => vm.setSource('file')}>Tải tệp lên thay</button>
              )}
            </span>
          )}
          {formErr && st.kind !== 'invalid' && <span className="link-msg error">{formErr}</span>}
          {st.kind === 'empty' && !formErr && (
            <span className="hint">Dán link có <code>&amp;t=260</code> để lấy luôn mốc đó làm điểm bắt đầu đoạn.</span>
          )}
        </div>
      </div>

      {st.kind === 'ok' && <TranscriptBar vm={vm} />}

      <div className="player">
        <div className="player-frame">
          <div ref={yt.playerRef} />
          {!yt.playerReady && st.kind !== 'checking' && (
            <div className="player-empty">{st.kind === 'error' ? 'Không phát được video này' : 'Trình phát YouTube sẽ hiện ở đây sau khi dán link'}</div>
          )}
        </div>
        <div className="player-bar">
          <button
            type="button"
            className="timeline"
            aria-label="Thanh thời gian video, bấm để tua"
            disabled={!yt.playerReady}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              yt.seekFraction((e.clientX - r.left) / r.width);
            }}
          >
            <span className="track" />
            {yt.timeline.segLeft != null && yt.timeline.segWidth != null && (
              <span className="seg" style={{ left: `${yt.timeline.segLeft}%`, width: `${yt.timeline.segWidth}%` }} />
            )}
            {yt.timeline.head != null && <span className="head" style={{ left: `${yt.timeline.head}%` }} />}
          </button>
          <div className="player-info">
            <b>{yt.nowText}</b>
            <span>Vùng xanh = đoạn bài nghe</span>
          </div>
        </div>
      </div>
    </>
  );
}

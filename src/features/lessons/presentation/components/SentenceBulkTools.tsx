import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { Icon } from '@/shared/ui';
import { NewWordsPanel, SegmentedSentence } from './NewWordsPanel';
import { toClock, toTimecode } from '@/shared/lib/time';
import type { WordSuggestion } from '../../domain/entities/Transcript';
import { SentenceImportError } from '../../domain/services/sentenceImport';
import { isAnnotationCue, parseCues, previewCues, type Cue, type CuePreview } from '../../domain/services/transcriptImport';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';

const PLACEHOLDER = `[
    {"start": 2.0, "end": 5.6, "text": "你好，这个多少钱？"},
    {"start": 6.0, "end": 8.1, "text": "十五块。"}
]`;

import type { ImportTab } from '../viewmodels/useLessonEditorViewModel';

const TABS: { value: ImportTab; label: string }[] = [
  { value: 'transcript', label: 'Dán transcript YouTube' },
  { value: 'subtitle', label: 'Tải tệp .srt / .vtt' },
  { value: 'json', label: 'JSON / từng dòng' },
];

const TRANSCRIPT_PLACEHOLDER = `4:22
你好，这个多少钱？
4:27
十五块。`;

/**
 * Nhập nhiều câu. Nguồn YouTube: transcript tự tạo, dán transcript YouTube, tệp phụ đề, JSON.
 * Nguồn tải tệp lên: chỉ tệp phụ đề và JSON / từng dòng (không có transcript YouTube).
 */
export function PastePanel({ vm }: { vm: LessonEditorViewModel }) {
  const generated = vm.transcript.result;
  const base = vm.isYouTube ? TABS : TABS.filter((t) => t.value !== 'transcript');
  const tabs = generated ? [{ value: 'generated' as const, label: 'Transcript tự tạo' }, ...base] : base;
  const [tab, setTab] = useState<ImportTab>(() => {
    const wanted = vm.importTab ?? (generated ? 'generated' : vm.isYouTube ? 'transcript' : 'subtitle');
    return tabs.some((t) => t.value === wanted) ? wanted : tabs[0].value;
  });
  const ref = useRef<HTMLDivElement>(null);
  // Mở từ nút "Tạo transcript" ở trên → cuộn tới bảng xem trước.
  useEffect(() => {
    if (generated) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="panel" ref={ref}>
      <div className="seg-tabs" role="tablist" aria-label="Nguồn câu">
        {tabs.map((t) => (
          <button key={t.value} type="button" role="tab" aria-selected={tab === t.value} onClick={() => setTab(t.value)}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'json' ? (
        <JsonLinesImport vm={vm} />
      ) : tab === 'generated' && generated ? (
        <CueImport key={tab} vm={vm} preset={generated.cues} presetNote={vm.transcript.sourceLabel} presetReview={vm.transcript.needsReview} suggestions={generated.vocabulary} />
      ) : (
        <CueImport key={tab} vm={vm} fromFile={tab === 'subtitle'} />
      )}
    </div>
  );
}

function CueImport({
  vm, fromFile = false, preset, presetNote, presetReview, suggestions,
}: {
  vm: LessonEditorViewModel;
  fromFile?: boolean;
  preset?: Cue[];
  presetNote?: string | null;
  presetReview?: boolean;
  /** Gợi ý từ mới (AI) đi kèm transcript tự tạo */
  suggestions?: WordSuggestion[];
}) {
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [replace, setReplace] = useState(true);
  // Lựa chọn người dùng đổi so với mặc định (mặc định: chọn câu trong đoạn, trừ dòng chú thích như [音乐]).
  const [overrides, setOverrides] = useState<Map<number, boolean>>(new Map());
  const { start: segStart, end: segEnd } = vm.segment;

  const parsed = useMemo(() => {
    if (preset) return { rows: previewCues(preset, segStart, segEnd), error: null as string | null };
    if (!text.trim()) return { rows: [] as CuePreview[], error: null as string | null };
    try {
      return { rows: previewCues(parseCues(text), segStart, segEnd), error: null };
    } catch (e) {
      if (e instanceof SentenceImportError) return { rows: [], error: e.message };
      throw e;
    }
  }, [text, segStart, segEnd, preset]);

  const isChosen = (r: CuePreview) => r.inRange && (overrides.get(r.index) ?? !isAnnotationCue(r.cue.text));
  const chosen = parsed.rows.filter(isChosen);
  // Tách từ các câu được chọn và so với kho Từ vựng.
  const chosenCues = chosen.map((r) => r.cue);
  const words = vm.newWords.ready && chosenCues.length ? vm.newWords.analyze(chosenCues, suggestions) : null;
  const outCount = parsed.rows.filter((r) => !r.inRange).length;
  const inCount = parsed.rows.length - outCount;
  const canPlay = vm.playback.available && vm.playback.playerReady;
  const segLabel = vm.isYouTube && vm.preview.youtube?.start != null
    ? `${toClock(segStart)}–${segEnd != null ? toClock(segEnd) : '…'}`
    : null;
  const example = chosen.find((r) => r.lessonStart! > 0);

  return (
    <>
      {segLabel ? (
        <p className="hint" style={{ margin: 0, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {preset && presetNote && <span className={`pill ${presetReview ? 'warn' : 'ok'}`}>{presetNote}</span>}
          <span>Chỉ lấy câu trong đoạn <b>{segLabel}</b>, mốc đổi về tính từ đầu đoạn.</span>
        </p>
      ) : vm.isYouTube ? (
        <p className="hint" style={{ margin: 0 }}>Chưa chọn đoạn bài nghe: giữ nguyên mốc của video gốc.</p>
      ) : null}

      {preset ? (
        !segLabel && presetNote && <span className={`pill ${presetReview ? 'warn' : 'ok'}`} style={{ alignSelf: 'flex-start' }}>{presetNote}</span>
      ) : fromFile ? (
        <label className={clsx('upload', fileName && 'has')}>
          <span className="txt"><b>{fileName || 'Chọn tệp phụ đề'}</b><small>.srt hoặc .vtt, mã hoá UTF-8</small></span>
          <span className="btn sm">Chọn tệp</span>
          <input
            type="file"
            accept=".srt,.vtt,text/vtt,application/x-subrip"
            className="vh"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setFileName(f.name);
              setOverrides(new Map());
              setText(await f.text());
              e.target.value = '';
            }}
          />
        </label>
      ) : (
        <div className="field">
          <label htmlFor="tr-in">Transcript (trên YouTube mở “Hiện bản chép lời”, chọn hết rồi dán vào đây)</label>
          <textarea
            id="tr-in"
            className="input hz-in paste-in"
            placeholder={TRANSCRIPT_PLACEHOLDER}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setOverrides(new Map());
            }}
          />
        </div>
      )}

      {parsed.error && <span className="err-msg">{parsed.error}</span>}

      {parsed.rows.length > 0 && (
        <>
          <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
            <b style={{ fontSize: 14 }}>Xem trước: {chosen.length} câu được chọn</b>
            {vm.isYouTube && (
              <span className="hint">
                {inCount} câu trong đoạn{outCount > 0 ? ` · ${outCount} câu ngoài đoạn sẽ bỏ qua` : ''}
              </span>
            )}
          </div>
          <div className="import-preview">
            <div className="ip-scroll">
              <div className={clsx('ip-head', canPlay && 'play')}>
                <span /><span>{vm.isYouTube ? 'YouTube' : 'Mốc gốc'}</span><span>Trong bài</span><span>Câu</span>{canPlay && <span />}<span>Trạng thái</span>
              </div>
              {parsed.rows.map((r) => (
                <label key={r.index} className={clsx('ip-row', canPlay && 'play', (!r.inRange || !isChosen(r)) && 'out')}>
                  <input
                    type="checkbox"
                    disabled={!r.inRange}
                    checked={isChosen(r)}
                    onChange={(e) =>
                      setOverrides((m) => new Map(m).set(r.index, e.target.checked))
                    }
                  />
                  <span className="tc">{toClock(r.cue.start)}</span>
                  <b className="tc">{r.lessonStart != null ? toTimecode(r.lessonStart) : '—'}</b>
                  <span className="ip-text">
                    {words && chosen.indexOf(r) >= 0 ? (
                      <SegmentedSentence index={chosen.indexOf(r)} a={words} cues={chosenCues} nw={vm.newWords} />
                    ) : (
                      <span className="zh" lang="zh-CN">{r.cue.text}</span>
                    )}
                    {r.cue.pinyin && <span className="py">{r.cue.pinyin}</span>}
                    {r.cue.vi && <span className="vi">{r.cue.vi}</span>}
                  </span>
                  {canPlay && (
                    <button
                      type="button"
                      className="ip-play"
                      aria-label={`Nghe câu ${r.cue.text}`}
                      title="Nghe câu này"
                      style={{ visibility: r.inRange ? 'visible' : 'hidden' }}
                      onClick={(e) => {
                        e.preventDefault();
                        const next = parsed.rows[r.index + 1]?.cue.start;
                        vm.playback.playAt(r.cue.start, r.cue.end ?? (next != null ? next - 0.4 : null));
                      }}
                    >
                      <Icon name="spk" width={14} height={14} />
                    </button>
                  )}
                  <span className="ip-badge">{!r.inRange ? 'Ngoài đoạn' : isChosen(r) ? 'Trong đoạn' : isAnnotationCue(r.cue.text) && !overrides.has(r.index) ? 'Chú thích' : 'Đã bỏ chọn'}</span>
                </label>
              ))}
            </div>
          </div>
          {words && <NewWordsPanel a={words} cues={chosenCues} nw={vm.newWords} />}
          {canPlay && (
            <p className="note" style={{ paddingBlock: 8 }}>Bấm loa để nghe câu trước khi chọn. Bỏ chọn câu nghe sai hoặc không cần.</p>
          )}
          {example && segStart > 0 && (
            <p className="note">
              Ví dụ: câu ở <b>{toClock(example.cue.start)}</b> trên YouTube thành <b>{toTimecode(example.lessonStart!)}</b> trong bài. {fillNote(preset)}
            </p>
          )}
          <div className="ip-actions">
            <label className="check">
              <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} />
              Thay danh sách câu hiện tại
            </label>
            <button type="button" className="btn sm" onClick={vm.closePanel}>Đóng</button>
            <button type="button" className="btn primary sm" disabled={!chosen.length} onClick={() => vm.importCues(chosen.map((r) => r.cue), replace)}>
              Đưa {chosen.length} câu vào danh sách
            </button>
          </div>
        </>
      )}
    </>
  );
}

/** Câu nhắc phần nào đã điền sẵn, phần nào điền tiếp. */
function fillNote(cues?: Cue[]) {
  const py = cues?.some((c) => c.pinyin);
  const vi = cues?.some((c) => c.vi);
  if (py && vi) return 'Pinyin và nghĩa tiếng Việt điền sẵn, nên đọc lại trong danh sách câu.';
  if (py) return 'Pinyin điền sẵn, nghĩa tiếng Việt điền tiếp trong danh sách câu.';
  return 'Pinyin và nghĩa điền tiếp trong danh sách câu.';
}

function JsonLinesImport({ vm }: { vm: LessonEditorViewModel }) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <label className="hint" htmlFor="s-paste-in">
        Dán mảng JSON dạng <code>{'[{"start": 2.0, "end": 5.6, "text": "…"}]'}</code>, có thể thêm <code>"pinyin"</code> và <code>"vi"</code>.
        Hoặc mỗi dòng một câu: <code>2.0-5.6 | chữ Hán | pinyin | nghĩa</code>. Mốc tính trong bài. Danh sách câu hiện tại sẽ được thay bằng nội dung dán vào.
      </label>
      <textarea id="s-paste-in" className="input hz-in paste-in" placeholder={PLACEHOLDER} value={text} onChange={(e) => setText(e.target.value)} />
      {error && <span className="err-msg">{error}</span>}
      <div>
        <button
          className="btn sm"
          type="button"
          onClick={() => {
            const err = vm.importText(text);
            setError(err);
            if (!err) setText('');
          }}
        >
          Thay danh sách câu
        </button>
      </div>
    </>
  );
}

export function JsonPanel({ vm }: { vm: LessonEditorViewModel }) {
  const [withExtra, setWithExtra] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const json = vm.exportJson(withExtra);
  return (
    <div className="panel">
      <label className="hint" htmlFor="s-json-out">Dữ liệu câu gửi cho app, thời gian tính bằng giây.</label>
      <textarea id="s-json-out" ref={ref} className="input json-out" readOnly value={json} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          className="btn sm"
          type="button"
          onClick={async () => {
            if (!(await vm.copyJson(json))) {
              ref.current?.focus();
              ref.current?.select();
            }
          }}
        >
          Sao chép JSON
        </button>
        <label className="hint" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <input type="checkbox" checked={withExtra} onChange={(e) => setWithExtra(e.target.checked)} /> Kèm pinyin và nghĩa
        </label>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { Icon } from '@/shared/ui';
import { NewWordsPanel, SegmentedSentence } from './NewWordsPanel';
import { toClock } from '@/shared/lib/time';
import type { WordSuggestion } from '../../domain/entities/Transcript';
import { SentenceImportError } from '../../domain/services/sentenceImport';
import { isAnnotationCue, parseCues, type Cue } from '../../domain/services/transcriptImport';
import type { ImportTab, LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';

const PLACEHOLDER = `[
    {"start": 2.0, "end": 5.6, "text": "你好，这个多少钱？"},
    {"start": 6.0, "end": 8.1, "text": "十五块。"}
]`;

const TABS: { value: ImportTab; label: string }[] = [
  { value: 'subtitle', label: 'Tải tệp .srt / .vtt' },
  { value: 'json', label: 'JSON / từng dòng' },
];

/** Nhập nhiều câu: transcript tự tạo (nếu có), tệp phụ đề, JSON / từng dòng. */
export function PastePanel({ vm }: { vm: LessonEditorViewModel }) {
  const generated = vm.transcript.result;
  const tabs = generated ? [{ value: 'generated' as const, label: 'Transcript tự tạo' }, ...TABS] : TABS;
  const [tab, setTab] = useState<ImportTab>(() => {
    const wanted = vm.importTab ?? (generated ? 'generated' : 'subtitle');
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
        <CueImport key={tab} vm={vm} />
      )}
    </div>
  );
}

/** Xem trước và chọn câu từ transcript tự tạo (preset) hoặc từ tệp phụ đề. */
function CueImport({
  vm, preset, presetNote, presetReview, suggestions,
}: {
  vm: LessonEditorViewModel;
  preset?: Cue[];
  presetNote?: string | null;
  presetReview?: boolean;
  /** Gợi ý từ mới (AI) đi kèm transcript tự tạo */
  suggestions?: WordSuggestion[];
}) {
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [replace, setReplace] = useState(true);
  // Lựa chọn người dùng đổi so với mặc định (mặc định: chọn hết, trừ dòng chú thích như [音乐]).
  const [overrides, setOverrides] = useState<Map<number, boolean>>(new Map());

  const parsed = useMemo(() => {
    if (preset) return { cues: preset, error: null as string | null };
    if (!text.trim()) return { cues: [] as Cue[], error: null as string | null };
    try {
      return { cues: parseCues(text), error: null };
    } catch (e) {
      if (e instanceof SentenceImportError) return { cues: [], error: e.message };
      throw e;
    }
  }, [text, preset]);

  const isChosen = (i: number) => overrides.get(i) ?? !isAnnotationCue(parsed.cues[i].text);
  const chosenIdx = parsed.cues.map((_, i) => i).filter(isChosen);
  // Tách từ các câu được chọn và so với kho Từ vựng.
  const chosenCues = chosenIdx.map((i) => parsed.cues[i]);
  const words = vm.newWords.ready && chosenCues.length ? vm.newWords.analyze(chosenCues, suggestions) : null;
  const canPlay = vm.playback.available && vm.playback.playerReady;

  return (
    <>
      {preset ? (
        presetNote && <span className={`pill ${presetReview ? 'warn' : 'ok'}`} style={{ alignSelf: 'flex-start' }}>{presetNote}</span>
      ) : (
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
      )}

      {parsed.error && <span className="err-msg">{parsed.error}</span>}

      {parsed.cues.length > 0 && (
        <>
          <b style={{ fontSize: 14 }}>Xem trước: {chosenIdx.length} câu được chọn</b>
          <div className="import-preview">
            <div className="ip-scroll">
              <div className={clsx('ip-head', canPlay && 'play')}>
                <span /><span>Mốc</span><span>Câu</span>{canPlay && <span />}<span>Trạng thái</span>
              </div>
              {parsed.cues.map((cue, i) => {
                const pos = chosenIdx.indexOf(i);
                return (
                  <label key={i} className={clsx('ip-row', canPlay && 'play', pos < 0 && 'out')}>
                    <input
                      type="checkbox"
                      checked={pos >= 0}
                      onChange={(e) => setOverrides((m) => new Map(m).set(i, e.target.checked))}
                    />
                    <span className="tc">{toClock(cue.start)}</span>
                    <span className="ip-text">
                      {words && pos >= 0 ? (
                        <SegmentedSentence index={pos} a={words} cues={chosenCues} nw={vm.newWords} />
                      ) : (
                        <span className="zh" lang="zh-CN">{cue.text}</span>
                      )}
                      {cue.pinyin && <span className="py">{cue.pinyin}</span>}
                      {cue.vi && <span className="vi">{cue.vi}</span>}
                    </span>
                    {canPlay && (
                      <button
                        type="button"
                        className="ip-play"
                        aria-label={`Nghe câu ${cue.text}`}
                        title="Nghe câu này"
                        onClick={(e) => {
                          e.preventDefault();
                          const next = parsed.cues[i + 1]?.start;
                          vm.playback.playAt(cue.start, cue.end ?? (next != null ? next - 0.4 : null));
                        }}
                      >
                        <Icon name="spk" width={14} height={14} />
                      </button>
                    )}
                    <span className="ip-badge">{pos >= 0 ? 'Đã chọn' : isAnnotationCue(cue.text) && !overrides.has(i) ? 'Chú thích' : 'Đã bỏ chọn'}</span>
                  </label>
                );
              })}
            </div>
          </div>
          {words && <NewWordsPanel a={words} cues={chosenCues} nw={vm.newWords} />}
          {canPlay && (
            <p className="note" style={{ paddingBlock: 8 }}>Bấm loa để nghe câu trước khi chọn. Bỏ chọn câu nghe sai hoặc không cần.</p>
          )}
          {preset && <p className="note">{fillNote(preset)}</p>}
          <div className="ip-actions">
            <label className="check">
              <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} />
              Thay danh sách câu hiện tại
            </label>
            <button type="button" className="btn sm" onClick={vm.closePanel}>Đóng</button>
            <button type="button" className="btn primary sm" disabled={!chosenIdx.length} onClick={() => vm.importCues(chosenCues, replace)}>
              Đưa {chosenIdx.length} câu vào danh sách
            </button>
          </div>
        </>
      )}
    </>
  );
}

/** Câu nhắc phần nào đã điền sẵn, phần nào điền tiếp. */
function fillNote(cues: Cue[]) {
  const py = cues.some((c) => c.pinyin);
  const vi = cues.some((c) => c.vi);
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

import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { toClock, toTimecode } from '@/shared/lib/time';
import { SentenceImportError } from '../../domain/services/sentenceImport';
import { parseCues, previewCues, type Cue, type CuePreview } from '../../domain/services/transcriptImport';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';

const PLACEHOLDER = `[
    {"start": 2.0, "end": 5.6, "text": "你好，这个多少钱？"},
    {"start": 6.0, "end": 8.1, "text": "十五块。"}
]`;

type ImportTab = 'generated' | 'transcript' | 'subtitle' | 'json';

const TABS: { value: ImportTab; label: string }[] = [
  { value: 'transcript', label: 'Dán transcript YouTube' },
  { value: 'subtitle', label: 'Tải tệp .srt / .vtt' },
  { value: 'json', label: 'JSON / từng dòng' },
];

const TRANSCRIPT_PLACEHOLDER = `4:22
你好，这个多少钱？
4:27
十五块。`;

/** Nhập nhiều câu: transcript YouTube, tệp phụ đề, hoặc JSON / từng dòng như trước. */
export function PastePanel({ vm }: { vm: LessonEditorViewModel }) {
  const generated = vm.isYouTube ? vm.transcript.result : null;
  const [tab, setTab] = useState<ImportTab>(generated ? 'generated' : vm.isYouTube ? 'transcript' : 'json');
  const tabs = generated ? [{ value: 'generated' as const, label: 'Transcript tự tạo' }, ...TABS] : TABS;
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
        <CueImport key={tab} vm={vm} preset={generated.cues} presetNote={vm.transcript.sourceLabel} />
      ) : (
        <CueImport key={tab} vm={vm} fromFile={tab === 'subtitle'} />
      )}
    </div>
  );
}

function CueImport({ vm, fromFile = false, preset, presetNote }: { vm: LessonEditorViewModel; fromFile?: boolean; preset?: Cue[]; presetNote?: string | null }) {
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [replace, setReplace] = useState(true);
  const [excluded, setExcluded] = useState<Set<number>>(new Set());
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

  const chosen = parsed.rows.filter((r) => r.inRange && !excluded.has(r.index));
  const outCount = parsed.rows.filter((r) => !r.inRange).length;
  const segLabel = vm.isYouTube && vm.preview.youtube?.start != null
    ? `${toClock(segStart)}–${segEnd != null ? toClock(segEnd) : '…'}`
    : null;
  const example = chosen.find((r) => r.lessonStart! > 0);

  return (
    <>
      {segLabel ? (
        <p className="hint" style={{ margin: 0 }}>Chỉ lấy câu trong đoạn <b>{segLabel}</b>, mốc đổi về tính từ đầu đoạn.</p>
      ) : vm.isYouTube ? (
        <p className="hint" style={{ margin: 0 }}>Chưa chọn đoạn bài nghe: giữ nguyên mốc của video gốc.</p>
      ) : null}

      {preset ? (
        <p className="hint" style={{ margin: 0 }}>Tạo từ {presetNote}.</p>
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
              setExcluded(new Set());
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
              setExcluded(new Set());
            }}
          />
        </div>
      )}

      {parsed.error && <span className="err-msg">{parsed.error}</span>}

      {parsed.rows.length > 0 && (
        <>
          <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
            <b style={{ fontSize: 14 }}>Xem trước: {chosen.length} câu</b>
            {outCount > 0 && <span className="hint">{outCount} câu ngoài đoạn sẽ bỏ qua</span>}
          </div>
          <div className="import-preview">
            <div className="ip-scroll">
              <div className="ip-head"><span /><span>{vm.isYouTube ? 'YouTube' : 'Mốc gốc'}</span><span>Trong bài</span><span>Câu</span><span>Trạng thái</span></div>
              {parsed.rows.map((r) => (
                <label key={r.index} className={clsx('ip-row', !r.inRange && 'out')}>
                  <input
                    type="checkbox"
                    disabled={!r.inRange}
                    checked={r.inRange && !excluded.has(r.index)}
                    onChange={(e) =>
                      setExcluded((s) => {
                        const n = new Set(s);
                        if (e.target.checked) n.delete(r.index);
                        else n.add(r.index);
                        return n;
                      })
                    }
                  />
                  <span className="tc">{toClock(r.cue.start)}</span>
                  <b className="tc">{r.lessonStart != null ? toTimecode(r.lessonStart) : '—'}</b>
                  <span className="zh" lang="zh-CN">{r.cue.text}</span>
                  <span className="ip-badge">{r.inRange ? 'Trong đoạn' : 'Ngoài đoạn'}</span>
                </label>
              ))}
            </div>
          </div>
          {example && segStart > 0 && (
            <p className="note">
              Ví dụ: câu ở <b>{toClock(example.cue.start)}</b> trên YouTube thành <b>{toTimecode(example.lessonStart!)}</b> trong bài. Pinyin và nghĩa điền tiếp trong danh sách câu.
            </p>
          )}
          <div className="ip-actions">
            <label className="check">
              <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} />
              Thay danh sách câu hiện tại
            </label>
            <button type="button" className="btn primary sm" disabled={!chosen.length} onClick={() => vm.importCues(chosen.map((r) => r.cue), replace)}>
              Đưa {chosen.length} câu vào danh sách
            </button>
          </div>
        </>
      )}
    </>
  );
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

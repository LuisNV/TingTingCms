import { useRef, useState } from 'react';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';

const PLACEHOLDER = `[
    {"start": 2.0, "end": 5.6, "text": "你好，这个多少钱？"},
    {"start": 6.0, "end": 8.1, "text": "十五块。"}
]`;

export function PastePanel({ vm }: { vm: LessonEditorViewModel }) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="panel">
      <label className="hint" htmlFor="s-paste-in">
        Dán mảng JSON dạng <code>{'[{"start": 2.0, "end": 5.6, "text": "…"}]'}</code>, có thể thêm <code>"pinyin"</code> và <code>"vi"</code>.
        Hoặc mỗi dòng một câu: <code>2.0-5.6 | chữ Hán | pinyin | nghĩa</code>. Danh sách câu hiện tại sẽ được thay bằng nội dung dán vào.
      </label>
      <textarea id="s-paste-in" className="input hz-in paste-in" autoFocus placeholder={PLACEHOLDER} value={text} onChange={(e) => setText(e.target.value)} />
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
    </div>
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

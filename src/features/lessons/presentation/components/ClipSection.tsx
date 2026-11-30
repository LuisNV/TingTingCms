import { Controller } from 'react-hook-form';
import { Field, Section } from '@/shared/ui';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';
import { TimeInput } from './TimeInput';

/** Chọn đoạn bài nghe trên video YouTube (tối đa 3 phút). */
export function ClipSection({ vm }: { vm: LessonEditorViewModel }) {
  const { control, formState: { errors } } = vm.form;
  const yt = vm.yt;
  const ends = [
    { k: 'start' as const, label: 'Bắt đầu (trên YouTube)', mark: yt.markStart },
    { k: 'end' as const, label: 'Kết thúc (trên YouTube)', mark: yt.markEnd },
  ];
  return (
    <Section title="Đoạn bài nghe">
      <div className="card">
        <div className="clip-grid">
          {ends.map(({ k, label, mark }) => {
            const err = yt.clipError(k) ?? errors.youtube?.[k]?.message;
            return (
              <Field key={k} label={label} htmlFor={`clip-${k}`} error={err}>
                <Controller
                  control={control}
                  name={`youtube.${k}`}
                  render={({ field }) => (
                    <TimeInput
                      ref={field.ref}
                      id={`clip-${k}`}
                      className="input"
                      clock
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      invalid={!!err}
                      title={label}
                      label={label}
                    />
                  )}
                />
                <button type="button" className="btn soft sm" onClick={mark} disabled={!yt.playerReady}>Lấy mốc hiện tại</button>
              </Field>
            );
          })}
          <div className="field">
            <span className="lbl">Độ dài đoạn</span>
            <div className="clip-len">
              <b>{yt.lengthText}</b>
              {yt.lengthText !== '--:--' && <span className={`pill ${yt.lengthOk ? 'ok' : 'bad'}`}>{yt.lengthOk ? '≤ 03:00' : '> 03:00'}</span>}
            </div>
            <span className="hint">
              Người học chỉ nghe đoạn này. Mốc câu tính từ {yt.startText || 'điểm bắt đầu'} = 00:00.
            </span>
            <button type="button" className="btn sm" onClick={yt.previewClip} disabled={!yt.playerReady || !yt.startText}>Nghe cả đoạn</button>
          </div>
        </div>
      </div>
    </Section>
  );
}

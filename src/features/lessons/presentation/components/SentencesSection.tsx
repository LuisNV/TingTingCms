import { Controller } from 'react-hook-form';
import { Icon, PinyinInput, Section } from '@/shared/ui';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';
import { JsonPanel, PastePanel } from './SentenceBulkTools';
import { TimeInput } from './TimeInput';

export function SentencesSection({ vm }: { vm: LessonEditorViewModel }) {
  const { register, control } = vm.form;
  const { fields } = vm.sentences;
  return (
    <Section title="Các câu" extra={`${vm.sentenceCount} câu`}>
      <div className="card flush">
        {fields.length > 0 && (
          <div className="sent-head" aria-hidden="true">
            <span /><span>Bắt đầu</span><span>Kết thúc</span><span>Câu · pinyin · nghĩa</span><span />
          </div>
        )}
        <div className="sent-rows">
          {fields.length ? (
            fields.map((f, i) => (
              <div className="sent" key={f.key}>
                <span className="idx">{i + 1}</span>
                {(['start', 'end'] as const).map((k) => (
                  <Controller
                    key={k}
                    control={control}
                    name={`sentences.${i}.${k}`}
                    render={({ field }) => (
                      <TimeInput
                        ref={field.ref}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        invalid={vm.badTime(i, k)}
                        title={k === 'start' ? 'Bắt đầu' : 'Kết thúc'}
                        label={`${k === 'start' ? 'Bắt đầu' : 'Kết thúc'} câu ${i + 1}`}
                      />
                    )}
                  />
                ))}
                <div className="ex-f">
                  <input className="input hz-in" lang="zh-CN" placeholder="Câu bằng chữ Hán" aria-label={`Chữ Hán câu ${i + 1}`} {...register(`sentences.${i}.zh`)} />
                  <div className="grid2">
                    <Controller
                      control={control}
                      name={`sentences.${i}.py`}
                      render={({ field }) => <PinyinInput className="input py" placeholder="Pinyin" aria-label={`Pinyin câu ${i + 1}`} {...field} />}
                    />
                    <input className="input" placeholder="Nghĩa tiếng Việt" aria-label={`Nghĩa câu ${i + 1}`} {...register(`sentences.${i}.vi`)} />
                  </div>
                </div>
                <button type="button" className="icon-btn" aria-label={`Xoá câu ${i + 1}`} onClick={() => vm.removeSentence(i)}>
                  <Icon name="x" />
                </button>
              </div>
            ))
          ) : (
            <div className="list-empty">Chưa có câu nào.</div>
          )}
        </div>
        <div className="add-row">
          <button className="btn text sm" type="button" onClick={vm.addSentence}><Icon name="plus" />Thêm câu</button>
          <button className="btn text sm" type="button" aria-expanded={vm.panel === 'paste'} onClick={() => vm.togglePanel('paste')}>Dán nhiều câu / JSON</button>
          <button className="btn text sm" type="button" aria-expanded={vm.panel === 'json'} onClick={() => vm.togglePanel('json')}>Xem JSON</button>
        </div>
        {vm.panel === 'paste' && <PastePanel vm={vm} />}
        {vm.panel === 'json' && <JsonPanel vm={vm} />}
      </div>
      {vm.timingMessage && <span className="err-msg" style={{ paddingLeft: 4 }}>{vm.timingMessage}</span>}
    </Section>
  );
}

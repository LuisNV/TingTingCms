import { Controller } from 'react-hook-form';
import { Icon, PinyinInput, Section } from '@/shared/ui';
import type { VocabEditorViewModel } from '../viewmodels/useVocabEditorViewModel';

export function ExamplesSection({ vm }: { vm: VocabEditorViewModel }) {
  const { register, control } = vm.form;
  const { fields } = vm.examples;
  return (
    <Section title="Ví dụ">
      <div className="card flush">
        <div>
          {fields.length ? (
            fields.map((f, i) => (
              <div className="ex" key={f.id}>
                <div className="ex-f">
                  <input className="input hz-in" lang="zh-CN" placeholder="Câu ví dụ bằng chữ Hán" aria-label={`Câu ví dụ ${i + 1}`} {...register(`examples.${i}.zh`)} />
                  <div className="grid2">
                    <Controller
                      control={control}
                      name={`examples.${i}.py`}
                      render={({ field }) => <PinyinInput className="input py" placeholder="Pinyin" aria-label={`Pinyin câu ${i + 1}`} {...field} />}
                    />
                    <input className="input" placeholder="Nghĩa tiếng Việt" aria-label={`Nghĩa câu ${i + 1}`} {...register(`examples.${i}.vi`)} />
                  </div>
                  <input className="input" placeholder="Ghi chú (không bắt buộc)" aria-label={`Ghi chú câu ${i + 1}`} {...register(`examples.${i}.note`)} />
                </div>
                <button type="button" className="icon-btn" aria-label={`Xoá câu ví dụ ${i + 1}`} onClick={() => vm.removeExample(i)}>
                  <Icon name="x" />
                </button>
              </div>
            ))
          ) : (
            <div className="list-empty">Chưa có câu ví dụ. Nên có ít nhất 1 câu.</div>
          )}
        </div>
        <div className="add-row">
          <button className="btn text sm" type="button" onClick={vm.addExample}>
            <Icon name="plus" />Thêm câu ví dụ
          </button>
        </div>
      </div>
    </Section>
  );
}

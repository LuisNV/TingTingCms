import { Fragment, type ReactNode } from 'react';
import { useFieldArray, type Control, type UseFormRegister } from 'react-hook-form';
import { Icon, Section } from '@/shared/ui';
import { emptyPart } from '../../domain/entities/Vocab';
import type { VocabEditorViewModel, VocabForm } from '../viewmodels/useVocabEditorViewModel';

function CharBreakdown({ index, char, control, register }: { index: number; char: string; control: Control<VocabForm>; register: UseFormRegister<VocabForm> }) {
  const parts = useFieldArray({ control, name: `chars.${index}.parts` });
  return (
    <div className="ct">
      <span className="cbox" lang="zh-CN">{char}</span>
      <div className="ct-body">
        {parts.fields.map((p, j) => (
          <Fragment key={p.id}>
            {j > 0 && <span className="plus" aria-hidden="true">+</span>}
            <div className="part">
              <input className="input hz-in" lang="zh-CN" placeholder="亻" aria-label={`Bộ phận ${j + 1} của ${char}`} {...register(`chars.${index}.parts.${j}.c`)} />
              <input className="input" placeholder="Tên (nhân)" aria-label="Tên bộ phận" {...register(`chars.${index}.parts.${j}.name`)} />
              <input className="input" placeholder="Nghĩa (người)" aria-label="Nghĩa bộ phận" {...register(`chars.${index}.parts.${j}.mean`)} />
              <button type="button" className="icon-btn" aria-label="Xoá bộ phận" onClick={() => parts.remove(j)}>
                <Icon name="x" />
              </button>
            </div>
          </Fragment>
        ))}
        <div>
          <button type="button" className="btn text sm" onClick={() => parts.append(emptyPart(), { shouldFocus: true })}>
            <Icon name="plus" />Thêm bộ phận
          </button>
        </div>
        <input className="input" placeholder={`Câu gợi nhớ cho chữ ${char}`} aria-label={`Câu gợi nhớ cho ${char}`} {...register(`chars.${index}.memo`)} />
      </div>
    </div>
  );
}

export function ChietTuSection({ vm, extra }: { vm: Pick<VocabEditorViewModel, 'form' | 'chars'>; extra?: ReactNode }) {
  const { control, register } = vm.form;
  const fields = vm.chars.fields;
  return (
    <Section title="Chiết tự" optional extra={extra}>
      <div className="card flush">
        {fields.length ? (
          fields.map((f, i) => <CharBreakdown key={f.id} index={i} char={f.char} control={control} register={register} />)
        ) : (
          <div className="list-empty">Tách mỗi chữ thành bộ thủ và viết một câu gợi nhớ.</div>
        )}
      </div>
      <p className="hint" style={{ margin: 0, padding: '0 4px' }}>
        Câu gợi nhớ: viết <code>**chữ**</code> để in đậm, ví dụ <code>**Mẹ** bế **con** → điều **tốt**</code>.
      </p>
    </Section>
  );
}

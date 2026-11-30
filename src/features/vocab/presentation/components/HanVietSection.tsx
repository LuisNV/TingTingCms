import { Section } from '@/shared/ui';
import type { VocabEditorViewModel } from '../viewmodels/useVocabEditorViewModel';

export function HanVietSection({ vm }: { vm: VocabEditorViewModel }) {
  const { register } = vm.form;
  const fields = vm.chars.fields;
  return (
    <Section title="Hán Việt" optional>
      <div className="card flush">
        {fields.length ? (
          fields.map((f, i) => (
            <div className="char-row" key={f.id}>
              <span className="cbox" lang="zh-CN">{f.char}</span>
              <input className="input" placeholder="Âm Hán Việt" aria-label={`Âm Hán Việt của ${f.char}`} {...register(`chars.${i}.hv`)} />
              <input className="input" placeholder="Nghĩa của chữ" aria-label={`Nghĩa của ${f.char}`} {...register(`chars.${i}.mean`)} />
            </div>
          ))
        ) : (
          <div className="list-empty">Nhập chữ Hán ở trên, mỗi chữ sẽ có một dòng ở đây. Chữ thông dụng được tự điền âm Hán Việt.</div>
        )}
      </div>
      <div className="field" style={{ padding: '0 4px' }}>
        <label htmlFor="v-hvg">Ý nghĩa ghép</label>
        <input id="v-hvg" className="input" placeholder="“ngươi tốt” → lời chào" {...register('hvg')} />
      </div>
    </Section>
  );
}

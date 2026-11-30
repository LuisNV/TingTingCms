import clsx from 'clsx';
import { hskPickerOptions } from '@/shared/lib/hskFilter';
import { ChipGroup, Field, Section } from '@/shared/ui';
import { COVER_GRADIENTS, LESSON_TOPICS, MAX_COVER_LENGTH } from '../../domain/entities/Lesson';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';

export function LessonInfoSection({ vm }: { vm: LessonEditorViewModel }) {
  const { register, formState: { errors } } = vm.form;
  return (
    <Section title="Thông tin bài">
      <div className="card">
        <Field label="Tên bài" htmlFor="l-title" required error={errors.title?.message}>
          <input id="l-title" className={clsx('input', errors.title && 'err')} placeholder="Hỏi giá ở cửa hàng" {...register('title')} />
        </Field>
        <div className="grid2">
          <Field label="Chữ trên ảnh bìa" htmlFor="l-cover" required hint="Tối đa 8 ký tự để vừa thẻ video." error={errors.cover?.message}>
            <input id="l-cover" className={clsx('input hz-in', errors.cover && 'err')} lang="zh-CN" placeholder="多少钱？" maxLength={MAX_COVER_LENGTH} {...register('cover')} />
          </Field>
          <Field label="Chủ đề" htmlFor="l-topic">
            <select id="l-topic" className="input" {...register('topic')}>
              {LESSON_TOPICS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid2">
          <Field label="Cấp HSK" required>
            <ChipGroup ariaLabel="Cấp HSK" options={hskPickerOptions} value={vm.preview.hsk} onChange={vm.setHsk} />
          </Field>
          <Field label="Màu ảnh bìa">
            <div className="swatches" role="radiogroup" aria-label="Màu ảnh bìa">
              {COVER_GRADIENTS.map((g, i) => (
                <button
                  key={g}
                  type="button"
                  className="sw"
                  role="radio"
                  aria-checked={i === vm.preview.gradient}
                  aria-label={`Màu ${i + 1}`}
                  style={{ background: g }}
                  onClick={() => vm.setGradient(i)}
                />
              ))}
            </div>
          </Field>
        </div>
      </div>
    </Section>
  );
}

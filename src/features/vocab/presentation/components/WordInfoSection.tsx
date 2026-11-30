import { Controller } from 'react-hook-form';
import clsx from 'clsx';
import { hskPickerOptions } from '@/shared/lib/hskFilter';
import { ChipGroup, Field, PinyinInput, Section, UploadBox } from '@/shared/ui';
import { PARTS_OF_SPEECH } from '../../domain/entities/Vocab';
import type { VocabEditorViewModel } from '../viewmodels/useVocabEditorViewModel';

export function WordInfoSection({ vm }: { vm: VocabEditorViewModel }) {
  const { register, control, formState: { errors } } = vm.form;
  const pos = vm.preview.pos;
  const partsOfSpeech: readonly string[] = PARTS_OF_SPEECH;
  return (
    <Section title="Từ">
      <div className="card">
        <div className="grid2">
          <Field label="Chữ Hán" htmlFor="v-hz" required error={errors.hz?.message}>
            <input id="v-hz" className={clsx('input big-hz', errors.hz && 'err')} lang="zh-CN" placeholder="你好" autoComplete="off" {...register('hz')} />
          </Field>
          <Field
            label="Pinyin"
            htmlFor="v-py"
            required
            error={errors.py?.message}
            hint={<>Gõ số thanh cũng được: <code>ni3 hao3</code> tự đổi thành <code>nǐ hǎo</code>, <code>lv4</code> thành <code>lǜ</code>.</>}
          >
            <Controller
              control={control}
              name="py"
              render={({ field }) => (
                <PinyinInput id="v-py" className={clsx('input py big-py', errors.py && 'err')} placeholder="nǐ hǎo" {...field} />
              )}
            />
          </Field>
        </div>
        <div className="grid2">
          <Field label="Nghĩa tiếng Việt" htmlFor="v-vi" required error={errors.vi?.message}>
            <input id="v-vi" className={clsx('input', errors.vi && 'err')} placeholder="xin chào" {...register('vi')} />
          </Field>
          <Field label="Từ loại" htmlFor="v-pos">
            <select id="v-pos" className="input" {...register('pos')}>
              {!partsOfSpeech.includes(pos) && <option value={pos}>{pos || "Chưa phân loại"}</option>}
              {partsOfSpeech.map((p) => <option key={p}>{p}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Giải thích ngắn" htmlFor="v-note" hint="Hiện sau từ loại, ví dụ “Cụm từ · dùng khi gặp mặt”.">
          <input id="v-note" className="input" placeholder="dùng khi gặp mặt" {...register('note')} />
        </Field>
        <div className="grid2">
          <Field label="Cấp HSK" required>
            {vm.lockHsk ? <span>HSK {vm.preview.hsk}</span> : (
              <ChipGroup ariaLabel="Cấp HSK" options={hskPickerOptions} value={vm.preview.hsk} onChange={vm.setHsk} />
            )}
          </Field>
          <Field label="Thứ tự trong cấp" htmlFor="v-ord" hint={vm.ordHint}>
            <input
              id="v-ord"
              className="input"
              type="number"
              min={1}
              inputMode="numeric"
              style={{ maxWidth: 140 }}
              {...register('ord', { setValueAs: (v) => (v === '' || v == null ? null : Number(v) || null) })}
            />
          </Field>
        </div>
        <Field label="Phát âm">
          {vm.isRemote ? (
            <input className="input" aria-label="Đường dẫn phát âm" placeholder="URL HTTPS hoặc /audio/…" {...register('audio')} />
          ) : (
            <UploadBox icon="spk" accept="audio/*" fileName={vm.audio} placeholder="Chọn tệp âm thanh" meta={vm.audioMeta} onFile={vm.setAudioFile} />
          )}
        </Field>
      </div>
    </Section>
  );
}

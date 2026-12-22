import { Fragment, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { Controller } from 'react-hook-form';
import { hskPickerOptions } from '@/shared/lib/hskFilter';
import { BoldText, ChipGroup, Field, PinyinInput } from '@/shared/ui';
import { PARTS_OF_SPEECH } from '../../domain/entities/Vocab';
import { useQuickAddWordViewModel, type QuickAddOutcome, type QuickAddSeed } from '../viewmodels/useQuickAddWordViewModel';
import { ChietTuSection } from './ChietTuSection';
import { AiFillBar, AiTag } from './AiFillBar';
import '../vocab.css';

interface Props {
  seed: QuickAddSeed | null;
  onClose: () => void;
  onDone: (o: QuickAddOutcome) => void;
}

/** Hộp "Thêm từ … vào kho" — mở từ nơi khác (bài nghe), lưu thành bản nháp. */
export function QuickAddWordDialog({ seed, onClose, onDone }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (seed && !d.open) d.showModal();
    if (!seed && d.open) d.close();
  }, [seed]);

  // Portal: hộp có <form> riêng, có thể được mở từ bên trong một <form> khác (trang sửa bài nghe).
  return createPortal(
    <dialog
      ref={ref}
      className="qa-dialog"
      aria-labelledby="qa-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {seed && <QuickAddForm key={seed.hz} seed={seed} onClose={onClose} onDone={onDone} />}
    </dialog>,
    document.body,
  );
}

function QuickAddForm({ seed, onClose, onDone }: { seed: QuickAddSeed; onClose: () => void; onDone: (o: QuickAddOutcome) => void }) {
  const vm = useQuickAddWordViewModel(seed, onDone);
  const { register, control, formState: { errors } } = vm.form;
  const chars = vm.values.chars ?? [];
  const ctChars = chars.filter((c) => (c.parts ?? []).some((p) => p.c) || c.memo);
  const hskOptions = hskPickerOptions.map((o) => (o.value === seed.hsk && seed.hskSuggested ? { ...o, label: `${o.label} · gợi ý` } : o));
  const ai = vm.ai;
  const aiCls = (f: Parameters<typeof ai.mark>[0]) => ai.mark(f) === 'ai' && 'ai-filled';
  const busy = (f: Parameters<typeof ai.mark>[0]) => ai.isLoading && (!ai.loadingField || ai.loadingField === f);

  return (
    <form
      className="qa-body"
      noValidate
      onSubmit={(e) => {
        // Sự kiện React vẫn nổi qua portal: chặn để không kích hoạt form cha (Đăng lên app).
        e.stopPropagation();
        vm.submit(e);
      }}
    >
      <div className="qa-head">
        <span className="qa-char" lang="zh-CN">{seed.hz}</span>
        <div className="qa-title">
          <h2 id="qa-title">Thêm từ “{seed.hz}” vào kho</h2>
          <span>{seed.context}</span>
        </div>
        <button type="button" className="icon-btn qa-close" aria-label="Đóng" onClick={onClose}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
        </button>
      </div>

      {ai.available && <AiFillBar ai={ai} hz={seed.hz} />}

      <div className="grid2">
        <Field label={<>Pinyin<AiTag mark={ai.mark('py')} /></>} htmlFor="qa-py" required error={errors.py?.message} hint={!errors.py && seed.py ? 'Lấy từ pinyin của transcript' : undefined}>
          <Controller
            control={control}
            name="py"
            rules={{
              required: 'Nhập pinyin có dấu thanh.',
              validate: (v) => !/[1-5]/.test(v) || 'Pinyin còn số thanh chưa đổi được.',
            }}
            render={({ field }) => <PinyinInput id="qa-py" className={clsx('input py', errors.py && 'err', aiCls('py'))} placeholder="Pinyin có dấu thanh" {...field} />}
          />
        </Field>
        <Field label={<>Nghĩa tiếng Việt<AiTag mark={ai.mark('vi')} /></>} htmlFor="qa-vi" required error={errors.vi?.message}>
          <input id="qa-vi" className={clsx('input', errors.vi && 'err', aiCls('vi'), busy('vi') && !vm.values.vi && 'ai-wait')} placeholder="Nghĩa của từ" {...register('vi', { validate: (v) => !!v.trim() || 'Nhập nghĩa tiếng Việt.' })} />
          {!errors.vi && seed.vi && !ai.mark('vi') && <span className="hint warn-hint">Gợi ý tự động, nên kiểm tra</span>}
        </Field>
        <Field label={<>Từ loại<AiTag mark={ai.mark('pos')} /></>} htmlFor="qa-pos">
          <select id="qa-pos" className={clsx('input', aiCls('pos'))} {...register('pos')}>
            {PARTS_OF_SPEECH.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
        <Field label={<>Hán Việt<AiTag mark={ai.mark('hanViet')} /></>}>
          <div className={clsx('qa-hv', busy('hanViet') && !vm.hanVietWord && 'ai-wait')}>
            {vm.hanVietWord && <b className="qa-hv-word">{vm.hanVietWord.toUpperCase()}</b>}
            {vm.hanViet.length ? (
              vm.hanViet.map((c) => (
                <span key={c.char}><span lang="zh-CN" className="hz">{c.char}</span> <b>{c.hv}</b> <span className="muted">{c.mean}</span></span>
              ))
            ) : (
              !vm.hanVietWord && <span className="muted">Chưa có, điền ở trang đầy đủ</span>
            )}
          </div>
        </Field>
      </div>

      <Field label={<>Cấp HSK<AiTag mark={ai.mark('hsk')} /></>} required hint={vm.hskNote ?? `Thứ tự trong cấp tự xếp cuối danh sách HSK ${vm.values.hsk}.`}>
        <ChipGroup ariaLabel="Cấp HSK" options={hskOptions} value={vm.values.hsk} onChange={vm.setHsk} />
      </Field>

      <div className={clsx('qa-ct', aiCls('chars'))}>
        <ChietTuSection
          vm={vm}
          extra={
            <>
              <AiTag mark={ai.mark('chars')} />
              {ai.available && ai.hasRun && (
                <button type="button" className="btn text sm qa-regen" onClick={() => ai.regenerate('chars')} disabled={ai.isLoading}>
                  {ai.loadingField === 'chars' ? 'Đang tạo…' : 'Tạo lại phần này'}
                </button>
              )}
            </>
          }
        />
        {ctChars.length > 0 && (
          <div className="qa-ct-preview">
            <span className="muted">Trong app:</span>
            {ctChars.map((c) => (
              <Fragment key={c.char}>
                {c.parts.filter((p) => p.c).map((p, j) => (
                  <Fragment key={j}>
                    {j > 0 && <span className="plus-sm">+</span>}
                    <span className="p-chip"><span className="c" lang="zh-CN">{p.c}</span><b>{p.name}</b><span className="muted">{p.mean}</span></span>
                  </Fragment>
                ))}
                {c.memo && <span className="qa-memo"><BoldText text={c.memo} /></span>}
              </Fragment>
            ))}
          </div>
        )}
        {ai.mark('chars') ? (
          <span className="hint warn-hint">AI tách bộ phận và viết câu gợi nhớ, nên kiểm tra.</span>
        ) : (
          seed.chars?.some((c) => c.parts.length > 0 || !!c.memo) && (
            <span className="hint warn-hint">Bộ phận và câu gợi nhớ là gợi ý tự động, nên kiểm tra.</span>
          )
        )}
      </div>

      {(vm.exampleOptions.length > 0 || ai.hasRun) && (
        <div className="field">
          <span className="lbl qa-lbl-row">
            Câu ví dụ
            {ai.available && ai.hasRun && (
              <button type="button" className="btn text sm qa-regen" onClick={() => ai.regenerate('examples')} disabled={ai.isLoading}>
                {ai.loadingField === 'examples' ? 'Đang tạo…' : 'Tạo câu khác'}
              </button>
            )}
          </span>
          {vm.exampleOptions.map((ex) => (
            <label className={clsx('qa-example', 'ai' in ex && 'ai-filled')} key={ex.zh}>
              <input type="checkbox" checked={vm.isPicked(ex.zh)} onChange={() => vm.togglePick(ex.zh)} />
              <span className="qa-ex-text">
                <span lang="zh-CN" className="hz">
                  {ex.zh.split(seed.hz).map((part, j) => (
                    <Fragment key={j}>{j > 0 && <b className="accent">{seed.hz}</b>}{part}</Fragment>
                  ))}
                </span>
                {ex.py && <span className="muted sm">{ex.py}</span>}
                {ex.vi && <span>{ex.vi}</span>}
              </span>
              {'ai' in ex ? <AiTag mark="ai" /> : ex.note && <span className="muted sm nowrap">{ex.note}</span>}
            </label>
          ))}
        </div>
      )}

      <p className="note qa-audio">Chưa có tệp phát âm: app dùng giọng đọc máy. Thêm tệp sau ở trang từ đầy đủ.</p>

      {vm.error && <div className="alert" role="alert"><span>{vm.error}</span></div>}

      <div className="qa-actions">
        <span className="muted sm">Lưu thành <b>bản nháp</b> trong mục Từ vựng; đăng lên app ở đó.</span>
        <button type="button" className="btn" onClick={vm.saveAndOpen} disabled={vm.isSaving}>Lưu &amp; mở trang đầy đủ</button>
        <button type="submit" className="btn primary" disabled={vm.isSaving}>{vm.isSaving ? 'Đang lưu…' : 'Lưu vào kho'}</button>
      </div>
    </form>
  );
}

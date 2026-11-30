import { useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm, useWatch, type Path } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { env } from '@/shared/config/env';
import { apiErrorMessage } from '@/shared/data/apiResponse';
import { toast } from 'sonner';
import type { PublishStatus } from '@/shared/domain/types';
import { useUnsavedChangesStore } from '@/shared/state/unsavedChangesStore';
import { hanChars } from '@/shared/lib/han';
import { emptyExample, LEVEL_TOTAL, type CharInfo, type Vocab } from '../../domain/entities/Vocab';
import { sameCharOrder, syncCharsWithWord } from '../../domain/services/charSync';
import { useSaveVocabMutation } from '../queries/vocabQueries';

export type VocabForm = Vocab;

/**
 * ViewModel trang soạn từ.
 * - Giữ state form (react-hook-form), đồng bộ danh sách chữ theo từ đang gõ.
 * - Gọi use case lưu, đổ lỗi domain trở lại form, điều hướng sau khi lưu.
 */
export function useVocabEditorViewModel(initial: Vocab, isNew: boolean) {
  const form = useForm<VocabForm>({ defaultValues: initial, mode: 'onSubmit' });
  const { control, getValues, setValue, setError, clearErrors, setFocus } = form;
  const save = useSaveVocabMutation();
  const navigate = useNavigate();

  const chars = useFieldArray({ control, name: 'chars' });
  const examples = useFieldArray({ control, name: 'examples' });

  const [message, setMessage] = useState(() =>
    isNew ? 'Bản nháp chưa lưu' : initial.status === 'live' ? 'Đang hiển thị trên app' : 'Bản nháp',
  );
  const [isError, setIsError] = useState(false);

  // Đồng bộ dòng Hán Việt / chiết tự với các chữ trong từ.
  const hz = useWatch({ control, name: 'hz' });
  const charCache = useRef(new Map<string, CharInfo>());
  const charKey = hanChars(hz).join('');
  useEffect(() => {
    const wanted = hanChars(getValues('hz'));
    const current = getValues('chars');
    if (sameCharOrder(current, wanted)) return;
    chars.replace(syncCharsWithWord(getValues('hz'), current, charCache.current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charKey]);

  // Toàn bộ giá trị để vẽ khung xem trước.
  const preview = useWatch({ control }) as VocabForm;
  const hsk = preview.hsk;
  const ord = preview.ord;
  const ordHint = env.useRemoteApi ? 'Thứ tự hiển thị trong CMS.' : `Trong app hiện “HSK ${hsk} · ${ord || '?'}/${LEVEL_TOTAL[hsk]}”`;

  const audio = preview.audio;
  const audioMeta = audio
    ? 'Đã gắn phát âm. Chọn tệp khác để thay.'
    : 'MP3 hoặc M4A, giọng chuẩn. Không có thì app dùng giọng đọc máy.';

  async function submit(status: PublishStatus): Promise<boolean> {
    clearErrors();
    let res;
    try {
      res = await save.mutateAsync({ vocab: getValues(), status });
    } catch (error) {
      setMessage(apiErrorMessage(error, 'Không lưu được từ. Vui lòng thử lại.'));
      setIsError(true);
      return false;
    }
    if (!res.ok) {
      Object.entries(res.errors).forEach(([k, m]) => setError(k as Path<VocabForm>, { type: 'domain', message: m }));
      setMessage('Còn thiếu: ' + res.missing.join(', '));
      setIsError(true);
      const first = Object.keys(res.errors)[0];
      if (first) setFocus(first as Path<VocabForm>);
      return false;
    }
    const v = res.value;
    form.reset(v);
    setMessage(status === 'live' ? 'Đang hiển thị trên app' : 'Đã lưu nháp');
    setIsError(false);
    toast(status === 'live' ? `Đã đăng ${v.hz} lên app` : `Đã lưu nháp ${v.hz}`);
    if (status === 'live' || !isNew) navigate('/vocab');
    else navigate(`/vocab/${v.id}`, { replace: true });
    return true;
  }

  // Báo cho hộp xác nhận đăng xuất biết đang có thay đổi chưa lưu.
  const isDirty = form.formState.isDirty;
  const setUnsaved = useUnsavedChangesStore((s) => s.set);
  const draftStatus: PublishStatus = initial.status === 'live' ? 'live' : 'draft';
  useEffect(() => {
    setUnsaved(isDirty ? { label: `từ ${hz?.trim() || 'mới'}`, saveDraft: () => submit(draftStatus) } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDirty, hz]);
  useEffect(() => () => setUnsaved(null), [setUnsaved]);

  const title = isNew ? 'Thêm từ mới' : `Sửa từ ${initial.hz}`;

  return {
    form,
    title,
    preview,
    ordHint,
    audio,
    audioMeta,
    message,
    isError,
    isSaving: save.isPending,
    chars,
    examples,
    isRemote: env.useRemoteApi,
    lockHsk: env.useRemoteApi && !isNew,
    setHsk: (h: Vocab['hsk']) => setValue('hsk', h),
    setAudioFile: (f: File) => setValue('audio', f.name),
    addExample: () => examples.append(emptyExample(), { shouldFocus: true }),
    removeExample: (i: number) => examples.remove(i),
    publish: form.handleSubmit(() => submit('live')),
    draftLabel: initial.status === 'live' ? (env.useRemoteApi ? 'Lưu nháp và ẩn khỏi app' : 'Lưu thay đổi') : undefined,
    saveDraft: () => submit(env.useRemoteApi ? 'draft' : draftStatus),
  };
}

export type VocabEditorViewModel = ReturnType<typeof useVocabEditorViewModel>;

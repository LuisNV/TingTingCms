import { useEffect, useMemo, useState } from 'react';
import { useFieldArray, useForm, useWatch, type Path } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import type { HskLevel, PublishStatus } from '@/shared/domain/types';
import { useUnsavedChangesStore } from '@/shared/state/unsavedChangesStore';
import { fileSizeMb, readMediaDuration } from '@/shared/lib/media';
import { toSeconds, toTimecode } from '@/shared/lib/time';
import { MAX_VIDEO_SECONDS, type Lesson } from '../../domain/entities/Lesson';
import { exportSentencesJson } from '../../domain/services/sentenceExport';
import { importSentences, SentenceImportError } from '../../domain/services/sentenceImport';
import { nextBlankSentence, timingSummary, validateTimings } from '../../domain/services/sentenceTiming';
import { useSaveLessonMutation } from '../queries/lessonQueries';

export type LessonForm = Lesson;
export type BulkPanel = 'none' | 'paste' | 'json';

/**
 * ViewModel trang soạn bài nghe: form, danh sách câu, kiểm tra thời điểm,
 * nhập/xuất JSON, đọc thời lượng video và lưu qua use case.
 */
export function useLessonEditorViewModel(initial: Lesson, isNew: boolean) {
  const form = useForm<LessonForm>({ defaultValues: initial });
  const { control, getValues, setValue, setError, clearErrors, setFocus } = form;
  const sentences = useFieldArray({ control, name: 'sentences', keyName: 'key' });
  const save = useSaveLessonMutation();
  const navigate = useNavigate();

  const [message, setMessage] = useState(() =>
    isNew ? 'Bản nháp chưa lưu' : initial.status === 'live' ? 'Đang hiển thị trên app' : 'Bản nháp',
  );
  const [isError, setIsError] = useState(false);
  const [showTimingMsg, setShowTimingMsg] = useState(false);
  const [panel, setPanel] = useState<BulkPanel>('none');
  const [videoMeta, setVideoMeta] = useState<string | null>(null);

  const preview = useWatch({ control }) as LessonForm;
  const rows = preview.sentences ?? [];
  const durationSec = toSeconds(preview.duration);

  // Kiểm tra thời điểm chạy liên tục để tô đỏ ô sai; chữ báo lỗi chỉ hiện sau khi bấm đăng / nhập.
  const issues = useMemo(() => validateTimings(rows, durationSec), [rows, durationSec]);
  const badTime = (i: number, f: 'start' | 'end') => issues.some((x) => x.index === i && x.field === f);
  const timingMessage = showTimingMsg && issues.length ? timingSummary(issues) : null;
  const sentenceCount = rows.filter((s) => s.zh?.trim()).length;

  async function onVideoFile(f: File) {
    const mb = fileSizeMb(f);
    setValue('video', f.name);
    setVideoMeta(`${mb} MB · đang đọc thời lượng…`);
    const d = await readMediaDuration(f);
    if (d == null) {
      setVideoMeta(`${mb} MB · không đọc được thời lượng, hãy nhập tay`);
      return;
    }
    const tc = toTimecode(d);
    setValue('duration', tc);
    setVideoMeta(`${mb} MB · ${tc}${d > MAX_VIDEO_SECONDS ? ' · dài hơn 3 phút' : ''}`);
  }

  function addSentence() {
    const all = getValues('sentences');
    sentences.append(nextBlankSentence(all), { focusName: `sentences.${all.length}.zh` });
  }

  /** Trả về thông báo lỗi, hoặc null khi nhập thành công. */
  function importText(text: string): string | null {
    try {
      const rows = importSentences(text, toSeconds(getValues('duration')));
      sentences.replace(rows);
      setPanel('none');
      setShowTimingMsg(true);
      toast(`Đã nhập ${rows.length} câu`);
      return null;
    } catch (e) {
      if (e instanceof SentenceImportError) return e.message;
      throw e;
    }
  }

  async function copyJson(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast('Đã sao chép JSON');
      return true;
    } catch {
      toast('Đã chọn sẵn, bấm ⌘C hoặc Ctrl+C để sao chép');
      return false;
    }
  }

  async function submit(status: PublishStatus): Promise<boolean> {
    clearErrors();
    if (status === 'live') setShowTimingMsg(true);
    const res = await save.mutateAsync({ lesson: getValues(), status });
    if (!res.ok) {
      Object.entries(res.errors)
        .filter(([k]) => !k.startsWith('sentences.'))
        .forEach(([k, m]) => setError(k as Path<LessonForm>, { type: 'domain', message: m }));
      setMessage('Còn thiếu: ' + res.missing.join(', '));
      setIsError(true);
      if (res.errors.title) setFocus('title');
      else if (res.errors.cover) setFocus('cover');
      return false;
    }
    const l = res.value;
    form.reset(l);
    toast(status === 'live' ? `Đã đăng “${l.title}” lên app` : `Đã lưu nháp “${l.title}”`);
    if (status === 'live' || !isNew) navigate('/lessons');
    else navigate(`/lessons/${l.id}`, { replace: true });
    return true;
  }

  // Báo cho hộp xác nhận đăng xuất biết đang có thay đổi chưa lưu.
  const isDirty = form.formState.isDirty;
  const setUnsaved = useUnsavedChangesStore((s) => s.set);
  const draftStatus: PublishStatus = initial.status === 'live' ? 'live' : 'draft';
  const titleNow = preview.title?.trim();
  useEffect(() => {
    setUnsaved(isDirty ? { label: titleNow ? `bài “${titleNow}”` : 'bài nghe mới', saveDraft: () => submit(draftStatus) } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDirty, titleNow]);
  useEffect(() => () => setUnsaved(null), [setUnsaved]);

  return {
    form,
    title: isNew ? 'Thêm bài nghe' : `Sửa bài “${initial.title}”`,
    preview,
    sentences,
    sentenceCount,
    badTime,
    timingMessage,
    message,
    isError,
    isSaving: save.isPending,
    videoMeta: videoMeta ?? (preview.video ? 'Đã tải lên. Chọn tệp khác để thay.' : 'MP4 hoặc MOV, tối đa 3 phút'),
    panel,
    togglePanel: (p: Exclude<BulkPanel, 'none'>) => setPanel((cur) => (cur === p ? 'none' : p)),
    exportJson: (withExtra: boolean) => exportSentencesJson(rows, withExtra),
    setHsk: (h: HskLevel) => setValue('hsk', h),
    setGradient: (g: number) => setValue('gradient', g),
    onVideoFile,
    addSentence,
    removeSentence: (i: number) => sentences.remove(i),
    importText,
    copyJson,
    publish: form.handleSubmit(() => submit('live')),
    saveDraft: () => submit(draftStatus),
  };
}

export type LessonEditorViewModel = ReturnType<typeof useLessonEditorViewModel>;

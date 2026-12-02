import { useEffect, useMemo, useRef, useState } from 'react';
import { useFieldArray, useForm, useWatch, type Path } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import type { HskLevel, PublishStatus } from '@/shared/domain/types';
import { apiErrorMessage } from '@/shared/data/apiResponse';
import { useUnsavedChangesStore } from '@/shared/state/unsavedChangesStore';
import { fileSizeMb, isAudioFile, readMediaDuration } from '@/shared/lib/media';
import { toTimecode } from '@/shared/lib/time';
import { clipLength, MAX_VIDEO_SECONDS, type Lesson, type VideoSource } from '../../domain/entities/Lesson';
import { lessonDurationSec } from '../../domain/services/lessonValidation';
import { cuesToSentences, previewCues, type Cue } from '../../domain/services/transcriptImport';
import { exportSentencesJson } from '../../domain/services/sentenceExport';
import { importSentences, SentenceImportError } from '../../domain/services/sentenceImport';
import { nextBlankSentence, timingSummary, validateTimings } from '../../domain/services/sentenceTiming';
import { needsReview, TRANSCRIPT_SOURCE_LABEL, type GeneratedTranscript } from '../../domain/entities/Transcript';
import { useCanGenerateTranscript, useGenerateFileTranscriptMutation, useGenerateTranscriptMutation, useSaveLessonMutation, useStoredLessonMedia } from '../queries/lessonQueries';
import { checkTranscribableFile } from '../../domain/services/fileTranscript';
import { useFilePlaybackViewModel } from './useFilePlaybackViewModel';
import { useNewWordsViewModel } from './useNewWordsViewModel';
import { useYouTubeClipViewModel } from './useYouTubeClipViewModel';

export type LessonForm = Lesson;
export type BulkPanel = 'none' | 'paste' | 'json';
export type ImportTab = 'generated' | 'transcript' | 'subtitle' | 'json';
export type { Cue };

/**
 * ViewModel trang soạn bài nghe: form, danh sách câu, kiểm tra thời điểm,
 * nhập/xuất JSON, đọc thời lượng video và lưu qua use case.
 */
/** Phần chung của trình phát YouTube và trình phát tệp mà danh sách câu cần. */
function toPlayback(p: {
  playerReady: boolean;
  playingIndex: number | null;
  playSentence: (i: number) => void;
  playAt: (start: number, end: number | null) => void;
  markSentenceEnd: (i: number) => void;
  addSentenceAtNow: () => void;
}) {
  const { playerReady, playingIndex, playSentence, playAt, markSentenceEnd, addSentenceAtNow } = p;
  return { playerReady, playingIndex, playSentence, playAt, markSentenceEnd, addSentenceAtNow };
}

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
  const isYouTube = preview.source === 'youtube';
  const durationSec = lessonDurationSec(preview);
  const yt = useYouTubeClipViewModel(form, sentences, isYouTube);
  const newWords = useNewWordsViewModel(preview.hsk, isYouTube);

  // Tạo transcript (qua máy chủ): từ video YouTube, hoặc từ tệp vừa chọn.
  const canGenerate = useCanGenerateTranscript();
  const genMutation = useGenerateTranscriptMutation();
  const fileGenMutation = useGenerateFileTranscriptMutation();
  /** Tệp đã chọn (CMS chưa upload tệp, nên chỉ có trong lúc trang còn mở) và thời lượng đọc được */
  const selectedFile = useRef<File | null>(null);
  const [uploadFile, setUploadFile] = useState<{ file: File; durationSec: number | null } | null>(null);
  /** Kết quả gắn với nguồn: "yt:<videoId>" hoặc "file:<tên>:<cỡ>:<sửa lúc>" */
  const [generated, setGenerated] = useState<{ key: string; transcript: GeneratedTranscript } | null>(null);
  const storedMedia = useStoredLessonMedia(preview, !isYouTube && !uploadFile);
  const filePlayback = useFilePlaybackViewModel(form, sentences,
    isYouTube ? null : (uploadFile?.file ?? storedMedia.data ?? null));
  /** Nghe thử, lấy mốc: trình phát YouTube hoặc tệp đang chọn. available = false khi chưa có gì để phát. */
  const playback = isYouTube
    ? { ...toPlayback(yt), available: true, ytTime: yt.ytTime }
    : { ...toPlayback(filePlayback), available: !!filePlayback.url, ytTime: null };
  const [genError, setGenError] = useState<{ code: string; message: string } | null>(null);
  const [panelKey, setPanelKey] = useState(0);
  const [importTab, setImportTab] = useState<ImportTab | null>(null);
  const openImport = (tab: ImportTab | null) => {
    setImportTab(tab);
    setPanel('paste');
    setPanelKey((k) => k + 1);
  };
  const videoId = preview.youtube?.videoId ?? '';
  const fileKey = uploadFile ? `file:${uploadFile.file.name}:${uploadFile.file.size}:${uploadFile.file.lastModified}` : '';
  const sourceKey = isYouTube ? (videoId ? `yt:${videoId}` : '') : fileKey;
  const currentGenerated = sourceKey && generated?.key === sourceKey ? generated.transcript : null;
  // Đổi nguồn, video, đoạn hoặc tệp → bỏ lỗi cũ để tạo lại được.
  useEffect(() => setGenError(null), [sourceKey, preview.youtube?.start, preview.youtube?.end]);

  /** Lý do chưa tạo được transcript từ tệp (null = được). */
  const fileProblem: string | null = isYouTube
    ? null
    : uploadFile
      ? (checkTranscribableFile({ name: uploadFile.file.name, type: uploadFile.file.type, size: uploadFile.file.size }, uploadFile.durationSec)?.message ?? null)
      : preview.video
        ? 'Tệp đã chọn trước đây không còn trên trình duyệt. Chọn lại tệp để tạo transcript.'
        : 'Chọn tệp âm thanh hoặc video trước.';

  async function generateTranscript() {
    setGenError(null);
    if (!isYouTube) {
      if (!uploadFile || fileProblem) return;
      const key = fileKey;
      const res = await fileGenMutation.mutateAsync({
        file: uploadFile.file, fileName: uploadFile.file.name, type: uploadFile.file.type, durationSec: uploadFile.durationSec, translate: true,
      });
      if (!res.ok) return setGenError({ code: res.code, message: res.message });
      setGenerated({ key, transcript: res.transcript });
      toast(`Đã tạo ${res.transcript.cues.length} câu`);
      return;
    }
    const c = getValues('youtube');
    const res = await genMutation.mutateAsync({ videoId: c.videoId, language: 'zh', start: c.start, end: c.end, translate: true });
    if (!res.ok) {
      setGenError({ code: res.code, message: res.message });
      return;
    }
    setGenerated({ key: `yt:${c.videoId}`, transcript: res.transcript });
    toast(`Đã tạo ${res.transcript.cues.length} câu`);
  }

  // Nguồn YouTube: thời lượng bài = độ dài đoạn đã chọn.
  const clipLen = preview.youtube ? clipLength(preview.youtube) : null;
  useEffect(() => {
    if (isYouTube && clipLen != null) setValue('duration', toTimecode(clipLen));
  }, [isYouTube, clipLen, setValue]);

  // Kiểm tra thời điểm chạy liên tục để tô đỏ ô sai; chữ báo lỗi chỉ hiện sau khi bấm đăng / nhập.
  const issues = useMemo(() => validateTimings(rows, durationSec), [rows, durationSec]);
  const badTime = (i: number, f: 'start' | 'end') => issues.some((x) => x.index === i && x.field === f);
  const timingMessage = showTimingMsg && issues.length ? timingSummary(issues) : null;
  const sentenceCount = rows.filter((s) => s.zh?.trim()).length;

  async function onVideoFile(f: File) {
    selectedFile.current = f;
    const mb = `${fileSizeMb(f)} MB${isAudioFile(f) ? ' · âm thanh' : ''}`;
    setValue('video', f.name, { shouldDirty: true });
    setValue('fileDurationSec', null);
    setValue('duration', '');
    setUploadFile({ file: f, durationSec: null });
    setVideoMeta(`${mb} · đang đọc thời lượng…`);
    const d = await readMediaDuration(f);
    if (selectedFile.current !== f) return;
    setUploadFile((u) => (u?.file === f ? { file: f, durationSec: d } : u));
    if (d == null) {
      setVideoMeta(`${mb} · không đọc được thời lượng, hãy nhập tay`);
      return;
    }
    const tc = toTimecode(d);
    setValue('fileDurationSec', d);
    setValue('duration', tc);
    setVideoMeta(`${mb} · ${tc}${d > MAX_VIDEO_SECONDS ? ' · dài hơn 3 phút' : ''}`);
  }

  function addSentence() {
    const all = getValues('sentences');
    sentences.append(nextBlankSentence(all), { focusName: `sentences.${all.length}.zh` });
  }

  /** Trả về thông báo lỗi, hoặc null khi nhập thành công. */
  function importText(text: string): string | null {
    try {
      const rows = importSentences(text, lessonDurationSec(getValues()));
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

  /** Đưa các câu đã chọn từ transcript / phụ đề vào danh sách. */
  function importCues(cues: Cue[], replace: boolean) {
    const l = getValues();
    const segStart = l.source === 'youtube' ? (l.youtube.start ?? 0) : 0;
    const segEnd = l.source === 'youtube' ? l.youtube.end : null;
    const rows = cuesToSentences(cues, segStart, segEnd);
    if (replace) sentences.replace(rows);
    else sentences.append(rows);
    setPanel('none');
    setShowTimingMsg(true);
    toast(`Đã nhập ${rows.length} câu`);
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

  async function submit(status: PublishStatus, doneMessage?: string): Promise<boolean> {
    clearErrors();
    if (status === 'live') setShowTimingMsg(true);
    let res;
    try {
      const lesson = getValues();
      res = await save.mutateAsync({ lesson, status, file: lesson.source === 'file' ? uploadFile?.file : undefined });
    } catch (error) {
      setMessage(apiErrorMessage(error, 'Không lưu được bài nghe. Vui lòng thử lại.'));
      setIsError(true);
      return false;
    }
    if (!res.ok) {
      Object.entries(res.errors)
        .filter(([k]) => !k.startsWith('sentences.'))
        .forEach(([k, m]) => setError(k as Path<LessonForm>, { type: 'domain', message: m }));
      setMessage('Còn thiếu: ' + res.missing.join(', '));
      setIsError(true);
      if (res.errors.title) setFocus('title');
      else if (res.errors.cover) setFocus('cover');
      else if (res.errors['youtube.url']) setFocus('youtube.url');
      return false;
    }
    const l = res.value;
    form.reset(l);
    setMessage(status === 'live' ? 'Đang hiển thị trên app' : 'Đã lưu nháp');
    setIsError(false);
    toast(doneMessage ?? (status === 'live' ? `Đã đăng “${l.title}” lên app` : `Đã lưu nháp “${l.title}”`));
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
    isYouTube,
    yt,
    filePlayback,
    storedMediaLoading: storedMedia.isFetching,
    storedMediaError: storedMedia.isError,
    playback,
    newWords,
    transcript: {
      canGenerate,
      /** Nguồn tải tệp: lý do chưa tạo được (chưa chọn tệp, sai định dạng, quá lớn / dài) */
      fileProblem,
      isGenerating: genMutation.isPending || fileGenMutation.isPending,
      error: genError,
      result: currentGenerated,
      sourceLabel: currentGenerated ? TRANSCRIPT_SOURCE_LABEL[currentGenerated.source] : null,
      needsReview: currentGenerated ? needsReview(currentGenerated.source) : false,
      inRangeCount: currentGenerated
        ? previewCues(currentGenerated.cues, preview.youtube?.start ?? 0, preview.youtube?.end ?? null).filter((r) => r.inRange).length
        : 0,
      generate: generateTranscript,
      /** Mở bảng chọn câu của transcript vừa tạo */
      open: () => openImport('generated'),
      /** Không tạo được → dán transcript tay */
      pasteInstead: () => openImport('transcript'),
      /** Video quá dài → tới mục chọn đoạn */
      goToClip: () => {
        const el = document.getElementById('clip-start');
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.focus({ preventScroll: true });
      },
    },
    panelKey,
    importTab,
    closePanel: () => setPanel('none'),
    setSource: (s: VideoSource) => setValue('source', s, { shouldDirty: true }),
    /** Đoạn bài nghe dùng để lọc câu khi nhập transcript */
    segment: isYouTube ? { start: preview.youtube?.start ?? 0, end: preview.youtube?.end ?? null } : { start: 0, end: null },
    sentences,
    sentenceCount,
    badTime,
    timingMessage,
    message,
    isError,
    isSaving: save.isPending,
    videoMeta: videoMeta ?? (preview.video ? 'Đã tải lên. Chọn tệp khác để thay.' : 'Video MP4 hoặc âm thanh MP3, M4A · tối đa 3 phút'),
    panel,
    togglePanel: (p: Exclude<BulkPanel, 'none'>) => {
      setImportTab(null);
      setPanel((cur) => (cur === p ? 'none' : p));
    },
    exportJson: (withExtra: boolean) => exportSentencesJson(rows, withExtra),
    setHsk: (h: HskLevel) => setValue('hsk', h),
    setGradient: (g: number) => setValue('gradient', g),
    onVideoFile,
    addSentence,
    removeSentence: (i: number) => sentences.remove(i),
    importText,
    importCues,
    copyJson,
    publish: form.handleSubmit(() => submit('live')),
    saveDraft: () => submit(draftStatus),
    /** Gỡ khỏi app: lưu thành bản nháp (kèm các chỉnh sửa đang có). */
    unpublish: () => submit('draft', `Đã gỡ “${getValues('title')}” khỏi app, bài chuyển về bản nháp`),
    initial,
    isNew,
  };
}

export type LessonEditorViewModel = ReturnType<typeof useLessonEditorViewModel>;

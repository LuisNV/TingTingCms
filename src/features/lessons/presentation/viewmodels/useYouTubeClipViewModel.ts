import { useEffect, useMemo, useState } from 'react';
import { useWatch, type UseFieldArrayReturn, type UseFormReturn } from 'react-hook-form';
import { useYouTubePlayer } from '@/shared/media/useYouTubePlayer';
import { round1, toClock, toTimecode } from '@/shared/lib/time';
import { clipLength, MAX_VIDEO_SECONDS, newSentence, type Lesson } from '../../domain/entities/Lesson';
import { validateClip } from '../../domain/services/clipValidation';
import { isEmbedBlocked, parseYouTubeUrl, youtubeErrorMessage } from '../../domain/services/youtube';

export type LinkStatus =
  | { kind: 'empty' }
  | { kind: 'invalid'; message: string }
  | { kind: 'checking'; message: string }
  | { kind: 'ok'; message: string }
  | { kind: 'error'; message: string; embedBlocked: boolean };

type Sentences = UseFieldArrayReturn<Lesson, 'sentences', 'key'>;

/**
 * ViewModel con cho nguồn YouTube: kiểm tra link, trình phát nhúng, chọn đoạn,
 * lấy mốc từ trình phát và nghe thử từng câu.
 */
export function useYouTubeClipViewModel(form: UseFormReturn<Lesson>, sentences: Sentences, active: boolean) {
  const { control, getValues, setValue } = form;
  const url = useWatch({ control, name: 'youtube.url' }) ?? '';
  const clip = useWatch({ control, name: 'youtube' });
  const parsed = useMemo(() => parseYouTubeUrl(url), [url]);
  const player = useYouTubePlayer(active && parsed ? parsed.videoId : null);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);

  // Link đổi sang video khác → quên thông tin của video cũ.
  useEffect(() => {
    const id = parsed?.videoId ?? '';
    if (getValues('youtube.videoId') === id) return;
    setValue('youtube.videoId', id, { shouldDirty: true });
    setValue('youtube.title', '');
    setValue('youtube.videoDuration', null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parsed?.videoId]);

  // Trình phát sẵn sàng → lưu thời lượng, tiêu đề; mốc ?t= trong link thành điểm bắt đầu.
  useEffect(() => {
    if (player.status !== 'ready') return;
    setValue('youtube.videoDuration', player.duration);
    setValue('youtube.title', player.title);
    const start = getValues('youtube.start');
    if (start == null && parsed?.startAt != null) {
      setValue('youtube.start', parsed.startAt, { shouldDirty: true });
      player.seek(parsed.startAt);
    } else if (start != null) {
      player.seek(start);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.status]);

  useEffect(() => {
    if (!player.isPlaying) setPlayingIndex(null);
  }, [player.isPlaying]);

  const linkStatus: LinkStatus = !url.trim()
    ? { kind: 'empty' }
    : !parsed
      ? { kind: 'invalid', message: 'Chỉ nhận link dạng youtube.com/watch?v=… hoặc youtu.be/…' }
      : player.status === 'error'
        ? { kind: 'error', message: youtubeErrorMessage(player.error!), embedBlocked: isEmbedBlocked(player.error) }
        : player.status === 'ready'
          ? {
              kind: 'ok',
              message: ['Nhúng được', player.duration ? `video dài ${toClock(player.duration)}` : null, player.title || null]
                .filter(Boolean)
                .join(' · '),
            }
          : {
              kind: 'checking',
              message:
                'Đang kiểm tra video…' +
                (parsed.startAt != null && clip?.start == null ? ` Mốc trong link sẽ dùng làm điểm bắt đầu ${toClock(parsed.startAt)}.` : ''),
            };

  const segStart = clip?.start ?? 0;
  const len = clip ? clipLength(clip) : null;
  // Lỗi "chưa chọn mốc" chỉ báo khi lưu; lỗi sai mốc báo ngay.
  const liveIssues = clip ? validateClip(clip).filter((x) => !x.message.startsWith('Chọn')) : [];
  const clipError = (f: 'start' | 'end') => liveIssues.find((x) => x.field === f)?.message;

  const videoDuration = clip?.videoDuration ?? player.duration;
  const pct = (s: number | null | undefined) => (videoDuration && s != null ? Math.min(100, Math.max(0, (s / videoDuration) * 100)) : null);
  const now = () => round1(player.currentTime());

  return {
    url,
    linkStatus,
    playerRef: player.containerRef,
    playerReady: player.status === 'ready',
    nowText: `${toClock(player.time)}${videoDuration ? ' / ' + toClock(videoDuration) : ''}`,
    timeline: {
      segLeft: pct(clip?.start),
      segWidth: clip?.start != null && clip?.end != null && videoDuration ? Math.max(0, ((clip.end - clip.start) / videoDuration) * 100) : null,
      head: pct(player.time),
    },
    seekFraction: (f: number) => videoDuration && player.seek(round1(f * videoDuration)),
    lengthText: len != null ? toTimecode(len) : '--:--',
    lengthOk: len != null && len <= MAX_VIDEO_SECONDS,
    startText: clip?.start != null ? toClock(clip.start) : '',
    clipError,
    markStart: () => setValue('youtube.start', now(), { shouldDirty: true }),
    markEnd: () => setValue('youtube.end', now(), { shouldDirty: true }),
    previewClip: () => clip?.start != null && player.playRange(clip.start, clip.end),
    /** Mốc của câu trên video gốc */
    ytTime: (start: number | null | undefined) => (start == null ? '--:--' : toClock(segStart + start)),
    playingIndex: player.isPlaying ? playingIndex : null,
    /** Nghe một câu theo mốc trên video gốc (bảng xem trước transcript) */
    playAt: (start: number, end: number | null) => {
      setPlayingIndex(null);
      player.playRange(start, end ?? start + 3);
    },
    playSentence: (i: number) => {
      const s = getValues(`sentences.${i}`);
      if (!s || s.start == null) return;
      if (player.isPlaying && playingIndex === i) {
        player.pause();
        return;
      }
      setPlayingIndex(i);
      player.playRange(segStart + s.start, s.end != null ? segStart + s.end : null);
    },
    markSentenceEnd: (i: number) =>
      setValue(`sentences.${i}.end`, Math.max(0, round1(player.currentTime() - segStart)), { shouldDirty: true }),
    addSentenceAtNow: () => {
      const t = Math.max(0, round1(player.currentTime() - segStart));
      const n = getValues('sentences').length;
      sentences.append(newSentence(t, round1(t + 3)), { focusName: `sentences.${n}.zh` });
    },
  };
}

export type YouTubeClipViewModel = ReturnType<typeof useYouTubeClipViewModel>;

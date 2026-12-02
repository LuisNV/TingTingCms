import { useEffect, useState } from 'react';
import type { UseFieldArrayReturn, UseFormReturn } from 'react-hook-form';
import { isAudioFile } from '@/shared/lib/media';
import { round1 } from '@/shared/lib/time';
import { useFilePlayer } from '@/shared/media/useFilePlayer';
import { newSentence, type Lesson } from '../../domain/entities/Lesson';

type Sentences = UseFieldArrayReturn<Lesson, 'sentences', 'key'>;

/** Nghe thử từng câu với tệp tải lên (mốc câu tính từ đầu tệp). Cùng giao diện với phần YouTube. */
export function useFilePlaybackViewModel(form: UseFormReturn<Lesson>, sentences: Sentences, file: File | null) {
  const { getValues, setValue } = form;
  const player = useFilePlayer(file);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!player.isPlaying) setPlayingIndex(null);
  }, [player.isPlaying]);

  const now = () => round1(player.currentTime());

  return {
    mediaRef: player.mediaRef,
    url: player.url,
    isVideo: !!file && !isAudioFile(file),
    playerReady: player.ready,
    playingIndex: player.isPlaying ? playingIndex : null,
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
      player.playRange(s.start, s.end);
    },
    markSentenceEnd: (i: number) => setValue(`sentences.${i}.end`, now(), { shouldDirty: true }),
    addSentenceAtNow: () => {
      const t = now();
      const n = getValues('sentences').length;
      sentences.append(newSentence(t, round1(t + 3)), { focusName: `sentences.${n}.zh` });
    },
  };
}

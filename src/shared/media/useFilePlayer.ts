import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Phát tệp âm thanh / video đang có trên trình duyệt (chưa upload).
 * Gắn `mediaRef` vào thẻ <audio> hoặc <video controls>; playRange phát một đoạn rồi tự dừng.
 */
export function useFilePlayer(file: File | null) {
  const [url, setUrl] = useState<string | null>(null);
  const [el, setEl] = useState<HTMLMediaElement | null>(null);
  const [ready, setReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const stopAt = useRef<number | null>(null);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }
    const u = URL.createObjectURL(file);
    setUrl(u);
    setReady(false);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  useEffect(() => {
    if (!el) return;
    const onReady = () => setReady(true);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTime = () => setTime(el.currentTime);
    if (el.readyState >= 1) setReady(true);
    el.addEventListener('loadedmetadata', onReady);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('ended', onPause);
    el.addEventListener('timeupdate', onTime);
    return () => {
      el.removeEventListener('loadedmetadata', onReady);
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('ended', onPause);
      el.removeEventListener('timeupdate', onTime);
    };
  }, [el]);

  // timeupdate chỉ ~4 lần/giây: kiểm tra điểm dừng dày hơn khi đang phát một đoạn.
  useEffect(() => {
    if (!el || !isPlaying) return;
    const id = window.setInterval(() => {
      if (stopAt.current != null && el.currentTime >= stopAt.current) {
        stopAt.current = null;
        el.pause();
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [el, isPlaying]);

  const playRange = useCallback(
    (start: number, end: number | null) => {
      if (!el) return;
      el.currentTime = start;
      stopAt.current = end;
      void el.play().catch(() => undefined);
    },
    [el],
  );

  const pause = useCallback(() => {
    stopAt.current = null;
    el?.pause();
  }, [el]);

  return {
    mediaRef: setEl,
    url,
    ready: ready && !!url,
    isPlaying,
    time,
    playRange,
    pause,
    currentTime: () => el?.currentTime ?? 0,
  };
}

export type FilePlayer = ReturnType<typeof useFilePlayer>;

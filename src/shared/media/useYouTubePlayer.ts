import { useCallback, useEffect, useRef, useState } from 'react';
import { loadYouTubeApi, YT_PLAYING, type YTPlayer } from './youtubeIframeApi';

export type PlayerStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface YouTubePlayerState {
  status: PlayerStatus;
  /** Mã lỗi của YouTube (2, 5, 100, 101, 150, 153) hoặc 'timeout' */
  error: number | 'timeout' | null;
  duration: number | null;
  title: string;
  time: number;
  isPlaying: boolean;
}

const INITIAL: YouTubePlayerState = { status: 'idle', error: null, duration: null, title: '', time: 0, isPlaying: false };
const LOAD_TIMEOUT_MS = 15000;

/**
 * Trình phát YouTube nhúng, điều khiển được từ ViewModel.
 * Gắn `containerRef` vào một <div>; đổi `videoId` là trình phát tải video mới.
 */
export function useYouTubePlayer(videoId: string | null) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const stopAtRef = useRef<number | null>(null);
  const [state, setState] = useState<YouTubePlayerState>(INITIAL);

  useEffect(() => {
    const host = containerRef.current;
    if (!videoId || !host) {
      setState(INITIAL);
      return;
    }
    let cancelled = false;
    setState({ ...INITIAL, status: 'loading' });
    // YouTube thay thẻ đích bằng <iframe>, nên tạo thẻ con riêng để React không đụng vào.
    const target = document.createElement('div');
    host.replaceChildren(target);

    const timer = window.setTimeout(() => {
      if (!cancelled) setState((s) => (s.status === 'loading' ? { ...s, status: 'error', error: 'timeout' } : s));
    }, LOAD_TIMEOUT_MS);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player(target, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: { rel: 0, playsinline: 1, modestbranding: 1 },
          events: {
            onReady: (e) => {
              if (cancelled) return;
              window.clearTimeout(timer);
              const d = e.target.getDuration();
              setState((s) => ({
                ...s,
                status: 'ready',
                error: null,
                duration: d > 0 ? d : null,
                title: e.target.getVideoData?.().title ?? '',
              }));
            },
            onError: (e) => {
              if (cancelled) return;
              window.clearTimeout(timer);
              setState((s) => ({ ...s, status: 'error', error: e.data }));
            },
            onStateChange: (e) => {
              if (!cancelled) setState((s) => ({ ...s, isPlaying: e.data === YT_PLAYING }));
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setState({ ...INITIAL, status: 'error', error: 'timeout' });
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      stopAtRef.current = null;
      try {
        playerRef.current?.destroy();
      } catch {
        /* đã bị huỷ */
      }
      playerRef.current = null;
      host.replaceChildren();
    };
  }, [videoId]);

  // Theo dõi thời điểm phát; dừng khi tới điểm kết thúc của câu đang nghe thử.
  useEffect(() => {
    if (state.status !== 'ready') return;
    const id = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      const t = p.getCurrentTime();
      if (stopAtRef.current != null && t >= stopAtRef.current) {
        stopAtRef.current = null;
        p.pauseVideo();
      }
      setState((s) => (Math.abs(s.time - t) > 0.05 ? { ...s, time: t } : s));
    }, 200);
    return () => window.clearInterval(id);
  }, [state.status]);

  const seek = useCallback((seconds: number) => {
    stopAtRef.current = null;
    playerRef.current?.seekTo(seconds, true);
    setState((s) => ({ ...s, time: seconds }));
  }, []);

  /** Phát từ `start` và tự dừng ở `end` (giây trên video gốc). */
  const playRange = useCallback((start: number, end: number | null) => {
    const p = playerRef.current;
    if (!p) return;
    p.seekTo(start, true);
    stopAtRef.current = end;
    p.playVideo();
  }, []);

  const pause = useCallback(() => {
    stopAtRef.current = null;
    playerRef.current?.pauseVideo();
  }, []);

  const currentTime = useCallback(() => playerRef.current?.getCurrentTime() ?? state.time, [state.time]);

  return { containerRef, ...state, seek, playRange, pause, currentTime };
}

export type YouTubePlayerController = ReturnType<typeof useYouTubePlayer>;

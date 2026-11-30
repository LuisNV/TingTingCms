/** Đọc link YouTube: youtube.com/watch?v=, youtu.be/, /shorts/, /embed/, /live/, kèm mốc ?t= hoặc #t=. */
export interface ParsedYouTubeUrl {
  videoId: string;
  /** Mốc trong link (giây), ví dụ t=260 hoặc t=4m20s */
  startAt: number | null;
}

const ID_RE = /^[A-Za-z0-9_-]{11}$/;

/** "260", "260s", "4m20s", "1h2m3s" → giây */
export function parseTimeParam(v: string | null | undefined): number | null {
  if (!v) return null;
  if (/^\d+s?$/.test(v)) return parseInt(v, 10);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(v);
  if (!m || !(m[1] || m[2] || m[3])) return null;
  return (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + +(m[3] ?? 0);
}

export function parseYouTubeUrl(input: string): ParsedYouTubeUrl | null {
  const raw = input.trim();
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m|music)\./, '');
  let id: string | null = null;
  if (host === 'youtu.be') id = url.pathname.split('/')[1] ?? null;
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (url.pathname === '/watch') id = url.searchParams.get('v');
    else {
      const m = /^\/(?:shorts|embed|live|v)\/([^/?#]+)/.exec(url.pathname);
      id = m?.[1] ?? null;
    }
  }
  if (!id || !ID_RE.test(id)) return null;
  const hashT = /(?:^|&)t=([^&]+)/.exec(url.hash.replace(/^#/, ''))?.[1];
  const startAt = parseTimeParam(url.searchParams.get('t') ?? url.searchParams.get('start') ?? hashT);
  return { videoId: id, startAt };
}

/** Mã lỗi của YouTube IFrame Player → câu báo cho người biên tập. */
export function youtubeErrorMessage(code: number | 'timeout'): string {
  switch (code) {
    case 2:
      return 'Link không trỏ tới video hợp lệ. Kiểm tra lại mã video trong link.';
    case 100:
      return 'Không mở được video này (riêng tư, đã xoá hoặc bị giới hạn độ tuổi). Người học sẽ không xem được.';
    case 101:
    case 150:
    case 153:
      return 'Video này không cho phát trong ứng dụng khác, nên không dùng làm bài nghe được.';
    case 'timeout':
      return 'Không tải được trình phát YouTube. Kiểm tra kết nối mạng rồi thử lại.';
    default:
      return 'Trình phát không phát được video này.';
  }
}

/** Lỗi do chủ video tắt nhúng → gợi ý chuyển sang tải tệp lên. */
export const isEmbedBlocked = (code: number | 'timeout' | null) => code === 101 || code === 150 || code === 153;

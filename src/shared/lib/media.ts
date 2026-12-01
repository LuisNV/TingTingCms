const AUDIO_EXT = /\.(mp3|m4a|aac|wav|ogg|oga|flac)$/i;

/** Tệp âm thanh (theo kiểu MIME hoặc đuôi tên tệp). */
export const isAudioFile = (f: { name: string; type?: string }) =>
  (f.type ?? '').startsWith('audio/') || AUDIO_EXT.test(f.name);

/** Đọc thời lượng (giây) của tệp video hoặc âm thanh ngay trên trình duyệt. */
export function readMediaDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const el = document.createElement(isAudioFile(file) ? 'audio' : 'video');
    el.preload = 'metadata';
    el.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(el.duration) ? el.duration : null);
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    el.src = url;
  });
}

export const fileSizeMb = (file: File): string => (file.size / 1048576).toFixed(1).replace('.', ',');

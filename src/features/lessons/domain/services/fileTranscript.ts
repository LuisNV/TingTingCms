/** Giới hạn của API tạo transcript từ tệp (Workhub). */
export const FILE_TRANSCRIPT_MAX_BYTES = 24 * 1024 * 1024;
export const FILE_TRANSCRIPT_MAX_SECONDS = 300;

const OK_EXT = /\.(mp3|m4a|mp4)$/i;
const OK_MIME = /^(audio\/(mpeg|mp3|mp4|x-m4a|m4a|aac)|video\/mp4)$/i;

export interface FileInfo {
  name: string;
  type?: string;
  size: number;
}

export type FileTranscriptProblem = { code: 'invalid' | 'too_long'; message: string };

/** Tệp có gửi tạo transcript được không; null = được. durationSec: thời lượng đọc được trên trình duyệt (nếu có). */
export function checkTranscribableFile(f: FileInfo, durationSec: number | null): FileTranscriptProblem | null {
  if (!OK_EXT.test(f.name) && !OK_MIME.test(f.type ?? '')) {
    return { code: 'invalid', message: 'Tạo transcript từ tệp nhận M4A, MP3 hoặc MP4 có âm thanh.' };
  }
  if (f.size === 0) return { code: 'invalid', message: 'Tệp rỗng.' };
  if (f.size > FILE_TRANSCRIPT_MAX_BYTES) {
    return { code: 'too_long', message: 'Tệp lớn hơn 24 MB. Cắt ngắn hoặc nén lại rồi thử lại.' };
  }
  if (durationSec != null && durationSec > FILE_TRANSCRIPT_MAX_SECONDS) {
    return { code: 'too_long', message: 'Tệp dài hơn 5 phút. Cắt ngắn rồi thử lại.' };
  }
  return null;
}

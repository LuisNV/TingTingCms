import { toClock } from '@/shared/lib/time';
import { MAX_VIDEO_SECONDS, type YouTubeClip } from '../entities/Lesson';

export interface ClipIssue {
  field: 'start' | 'end';
  message: string;
}

/** Kiểm tra đoạn bài nghe: đủ mốc, kết thúc sau bắt đầu, không quá 3 phút, nằm trong video. */
export function validateClip(c: YouTubeClip): ClipIssue[] {
  const out: ClipIssue[] = [];
  if (c.start == null) out.push({ field: 'start', message: 'Chọn điểm bắt đầu của đoạn.' });
  if (c.end == null) out.push({ field: 'end', message: 'Chọn điểm kết thúc của đoạn.' });
  if (c.start == null || c.end == null) return out;
  if (c.end <= c.start) out.push({ field: 'end', message: 'Kết thúc phải sau điểm bắt đầu.' });
  else if (c.end - c.start > MAX_VIDEO_SECONDS) out.push({ field: 'end', message: 'Đoạn bài nghe dài quá 3 phút.' });
  if (c.videoDuration != null && c.end > c.videoDuration + 0.5) {
    out.push({ field: 'end', message: `Video chỉ dài ${toClock(c.videoDuration)}.` });
  }
  return out;
}

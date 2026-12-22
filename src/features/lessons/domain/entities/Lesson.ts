import type { HskLevel, PublishStatus } from '@/shared/domain/types';
import { uid } from '@/shared/lib/id';

export const LESSON_TOPICS = ['Hội thoại hằng ngày', 'Truyện ngắn', 'Du lịch', 'Mua sắm'] as const;
export type LessonTopic = (typeof LESSON_TOPICS)[number];

export const DICTATION_LEVELS = ['Dễ · gợi ý pinyin', 'Vừa · gợi ý số chữ', 'Khó · không gợi ý'] as const;
export type DictationLevel = (typeof DICTATION_LEVELS)[number];

/** Màu ảnh bìa (chọn theo chỉ số). */
export const COVER_GRADIENTS = [
  'linear-gradient(135deg,#34D399,#059669)',
  'linear-gradient(135deg,#60A5FA,#2563EB)',
  'linear-gradient(135deg,#FBBF24,#F97316)',
  'linear-gradient(135deg,#F472B6,#DB2777)',
  'linear-gradient(135deg,#A78BFA,#6D28D9)',
  'linear-gradient(135deg,#2DD4BF,#0F766E)',
  'linear-gradient(135deg,#FF8A4C,#F43F5E)',
] as const;

export const HSK_BADGE_COLOR: Record<HskLevel, string> = {
  1: '#1E9E55', 2: '#0A5BD3', 3: '#7C3AED', 4: '#C93400', 5: '#B4235A', 6: '#3C3C43',
};

export const MAX_COVER_LENGTH = 8;
export const MAX_VIDEO_SECONDS = 180;

/** Tệp được nhận khi tải lên: video hoặc âm thanh. */
export const UPLOAD_ACCEPT = 'video/mp4,audio/mpeg,audio/mp4,.mp3,.m4a,.mp4';

/** Một câu trong video, thời gian tính bằng giây. */
export interface Sentence {
  id: string;
  start: number | null;
  end: number | null;
  zh: string;
  py: string;
  vi: string;
}

export type VideoSource = 'file' | 'youtube';

/** Đoạn bài nghe cắt từ một video YouTube. Mốc tính bằng giây trên video gốc. */
export interface YouTubeClip {
  url: string;
  videoId: string;
  /** Tiêu đề và thời lượng video gốc, lấy từ trình phát khi kiểm tra link */
  title: string;
  videoDuration: number | null;
  start: number | null;
  end: number | null;
}

export const emptyYouTubeClip = (): YouTubeClip => ({ url: '', videoId: '', title: '', videoDuration: null, start: null, end: null });

/** Độ dài đoạn bài nghe (giây), null khi chưa chọn đủ mốc. */
export const clipLength = (c: YouTubeClip): number | null =>
  c.start != null && c.end != null && c.end > c.start ? c.end - c.start : null;

export interface Lesson {
  id: string;
  /** Phiên bản trên máy chủ, gửi kèm khi sửa để phát hiện ghi đè (409). Chưa có = bài chưa lưu lên máy chủ. */
  revision?: number;
  /** Số câu từ danh sách tóm tắt của máy chủ (danh sách không kèm câu). */
  sentenceCount?: number;
  title: string;
  /** Chữ Hán trên ảnh bìa, tối đa 8 ký tự */
  cover: string;
  topic: LessonTopic;
  hsk: HskLevel;
  gradient: number;
  /** "mm:ss" */
  duration: string;
  fileDurationSec?: number | null;
  listens: string;
  status: PublishStatus;
  /** Tên tệp video (nguồn "file") */
  video: string;
  source: VideoSource;
  youtube: YouTubeClip;
  level: DictationLevel;
  sentences: Sentence[];
}

export const newSentence = (start: number | null = null, end: number | null = null, zh = '', py = '', vi = ''): Sentence => ({
  id: uid(), start, end, zh, py, vi,
});

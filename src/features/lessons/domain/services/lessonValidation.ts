import { z } from 'zod';
import type { FieldErrors, PublishStatus } from '@/shared/domain/types';
import { toSeconds } from '@/shared/lib/time';
import { clipLength, type Lesson } from '../entities/Lesson';
import { validateClip } from './clipValidation';
import { parseYouTubeUrl } from './youtube';
import { validateTimings } from './sentenceTiming';

const draftSchema = z.object({ title: z.string().trim().min(1, 'Đặt tên cho bài.') });
const publishSchema = draftSchema.extend({ cover: z.string().trim().min(1, 'Nhập chữ Hán hiện trên ảnh bìa.') });

const LABEL: Record<string, string> = { title: 'tên bài', cover: 'chữ ảnh bìa' };

export function validateLesson(l: Lesson, status: PublishStatus): { errors: FieldErrors; missing: string[] } {
  const errors: FieldErrors = {};
  const missing: string[] = [];
  const res = (status === 'live' ? publishSchema : draftSchema).safeParse(l);
  if (!res.success) {
    for (const issue of res.error.issues) {
      const key = String(issue.path[0]);
      errors[key] = issue.message;
      missing.push(LABEL[key] ?? key);
    }
  }
  const isYt = l.source === 'youtube';
  if (isYt && l.youtube.url.trim() && !parseYouTubeUrl(l.youtube.url)) {
    errors['youtube.url'] = 'Chỉ nhận link dạng youtube.com/watch?v=… hoặc youtu.be/…';
    missing.push('link YouTube hợp lệ');
  }
  if (status === 'live') {
    if (isYt) {
      if (!l.youtube.videoId) {
        if (!errors['youtube.url']) {
          errors['youtube.url'] = 'Dán link video YouTube.';
          missing.push('video');
        }
      } else {
        const clipIssues = validateClip(l.youtube);
        clipIssues.forEach((x) => (errors[`youtube.${x.field}`] = x.message));
        if (clipIssues.length) missing.push('đoạn bài nghe');
      }
    } else if (!l.video) missing.push('video');
    if (!l.sentences.some((s) => s.zh.trim())) missing.push('ít nhất 1 câu');
    const issues = validateTimings(l.sentences, lessonDurationSec(l));
    if (issues.length) {
      issues.forEach((x) => (errors[`sentences.${x.index}.${x.field}`] = x.message));
      missing.push('thời điểm các câu');
    }
  }
  return { errors, missing };
}

/** Thời lượng bài người học nghe: độ dài đoạn (YouTube) hoặc thời lượng tệp. */
export function lessonDurationSec(l: Lesson): number | null {
  return l.source === 'youtube' ? clipLength(l.youtube) : (l.fileDurationSec ?? toSeconds(l.duration));
}

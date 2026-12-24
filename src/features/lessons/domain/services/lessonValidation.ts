import { z } from 'zod';
import type { FieldErrors, PublishStatus } from '@/shared/domain/types';
import { toSeconds } from '@/shared/lib/time';
import type { Lesson } from '../entities/Lesson';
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
  if (status === 'live') {
    if (!l.video) missing.push('video');
    if (!l.sentences.some((s) => s.zh.trim())) missing.push('ít nhất 1 câu');
    const issues = validateTimings(l.sentences, lessonDurationSec(l));
    if (issues.length) {
      issues.forEach((x) => (errors[`sentences.${x.index}.${x.field}`] = x.message));
      missing.push('thời điểm các câu');
    }
  }
  return { errors, missing };
}

/** Thời lượng bài người học nghe: thời lượng tệp đã đọc, không có thì lấy ô nhập tay. */
export function lessonDurationSec(l: Lesson): number | null {
  return l.fileDurationSec ?? toSeconds(l.duration);
}

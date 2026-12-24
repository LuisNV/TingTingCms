import { z } from 'zod';

export const SentenceDtoSchema = z.object({
  id: z.string(),
  start: z.number().nullable(),
  end: z.number().nullable(),
  text: z.string(),
  pinyin: z.string().default(''),
  vi: z.string().default(''),
});

export const LessonDtoSchema = z.object({
  id: z.string(),
  revision: z.number().int().nonnegative().optional(),
  sentence_count: z.number().int().nonnegative().optional(),
  title: z.string(),
  cover_text: z.string().default(''),
  topic: z.string(),
  hsk_level: z.number().int(),
  cover_gradient: z.number().int().default(0),
  duration: z.string().default(''),
  media_duration_seconds: z.number().nullable().optional(),
  listen_count: z.string().default('0'),
  status: z.enum(['live', 'draft']),
  video_url: z.string().default(''),
  /** CMS chỉ còn nguồn tải tệp lên; vẫn đọc được "youtube" của bài cũ trên máy chủ. */
  video_source: z.enum(['file', 'youtube']).default('file'),
  dictation_level: z.string().default('Vừa · gợi ý số chữ'),
  sentences: z.array(SentenceDtoSchema).default([]),
});

export type LessonDto = z.infer<typeof LessonDtoSchema>;

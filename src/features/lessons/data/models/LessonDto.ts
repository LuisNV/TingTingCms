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
  title: z.string(),
  cover_text: z.string().default(''),
  topic: z.string(),
  hsk_level: z.number().int().min(1).max(6),
  cover_gradient: z.number().int().default(0),
  duration: z.string().default(''),
  listen_count: z.string().default('0'),
  status: z.enum(['live', 'draft']),
  video_url: z.string().default(''),
  dictation_level: z.string(),
  sentences: z.array(SentenceDtoSchema).default([]),
});

export type LessonDto = z.infer<typeof LessonDtoSchema>;

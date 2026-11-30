import { z } from 'zod';
import { apiResponse } from '@/shared/data/apiResponse';

export const TranscriptDtoSchema = apiResponse(
  z.object({
    source: z.enum(['captions', 'auto_captions', 'speech']),
    language: z.string(),
    cues: z.array(
      z.object({
        start: z.number(),
        end: z.number().nullable().optional(),
        text: z.string(),
        pinyin: z.string().nullable().optional(),
        vi: z.string().nullable().optional(),
      }),
    ),
  }),
);

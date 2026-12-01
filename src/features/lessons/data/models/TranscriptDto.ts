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
        /** Đề xuất: máy chủ tách từ sẵn, kèm gợi ý để thêm từ mới vào kho. */
        words: z
          .array(
            z.object({
              text: z.string(),
              pinyin: z.string().nullable().optional(),
              meaning_vi: z.string().nullable().optional(),
              hsk_level: z.number().int().nullable().optional(),
              part_of_speech: z.string().nullable().optional(),
              characters: z
                .array(
                  z.object({
                    char: z.string(),
                    han_viet: z.string().default(''),
                    meaning: z.string().default(''),
                    components: z.array(z.object({ char: z.string(), name: z.string().default(''), meaning: z.string().default('') })).default([]),
                    mnemonic: z.string().default(''),
                  }),
                )
                .nullable()
                .optional(),
            }),
          )
          .nullable()
          .optional(),
      }),
    ),
  }),
);

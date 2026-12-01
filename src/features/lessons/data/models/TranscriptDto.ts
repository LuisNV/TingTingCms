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
        words: z
          .array(
            z.object({
              text: z.string(),
              pinyin: z.string().nullable().optional(),
              /** Thông tin trong dữ liệu HSK, null = từ chưa có */
              hsk: z.object({ level: z.number().nullable().optional() }).passthrough().nullable().optional(),
            }),
          )
          .nullable()
          .optional(),
      }),
    ),
    vocabulary: z
      .array(
        z.object({
          hanzi: z.string(),
          pinyin: z.string().nullable().optional(),
          count: z.number().nullable().optional(),
          meaningVi: z.string().nullable().optional(),
          hanViet: z.string().nullable().optional(),
          hskLevel: z.number().nullable().optional(),
          wordType: z.string().nullable().optional(),
          decomposition: z
            .array(
              z.object({
                character: z.string(),
                hanViet: z.string().nullable().optional(),
                layoutVi: z.string().nullable().optional(),
                components: z
                  .array(z.object({ character: z.string(), hanViet: z.string().nullable().optional(), meaningVi: z.string().nullable().optional() }))
                  .nullable()
                  .optional(),
                mnemonicVi: z.string().nullable().optional(),
              }),
            )
            .nullable()
            .optional(),
          examples: z
            .array(z.object({ sentenceZh: z.string(), pinyin: z.string().nullable().optional(), translationVi: z.string().nullable().optional() }))
            .nullable()
            .optional(),
        }),
      )
      .nullable()
      .optional(),
  }),
);

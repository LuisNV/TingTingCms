import { z } from 'zod';
import { apiResponse } from '@/shared/data/apiResponse';

const str = z.string().nullish();

export const WordSuggestDtoSchema = apiResponse(
  z.object({
    hanzi: z.string(),
    pinyin: str,
    meaningVi: str,
    hanViet: str,
    hskLevel: z.number().int().nullish(),
    wordType: str,
    decomposition: z
      .array(
        z.object({
          character: z.string(),
          hanViet: str,
          layoutVi: str,
          components: z.array(z.object({ character: z.string(), hanViet: str, meaningVi: str })).nullish(),
          mnemonicVi: str,
        }),
      )
      .nullish(),
    examples: z.array(z.object({ sentenceZh: z.string(), pinyin: str, translationVi: str })).nullish(),
  }),
);

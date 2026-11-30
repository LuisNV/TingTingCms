import { z } from 'zod';

/** Hình dạng dữ liệu của API (snake_case). Zod kiểm tra phản hồi trước khi map sang domain. */
export const CharPartDtoSchema = z.object({
  char: z.string(),
  name: z.string().default(''),
  meaning: z.string().default(''),
});

export const CharInfoDtoSchema = z.object({
  char: z.string(),
  han_viet: z.string().default(''),
  meaning: z.string().default(''),
  components: z.array(CharPartDtoSchema).default([]),
  mnemonic: z.string().default(''),
});

export const ExampleDtoSchema = z.object({
  hanzi: z.string(),
  pinyin: z.string().default(''),
  meaning_vi: z.string().default(''),
  note: z.string().default(''),
});

export const VocabDtoSchema = z.object({
  id: z.string(),
  revision: z.number().int().nonnegative().optional(),
  hanzi: z.string(),
  pinyin: z.string().default(''),
  meaning_vi: z.string().default(''),
  part_of_speech: z.string().default('Danh từ'),
  short_note: z.string().default(''),
  hsk_level: z.number().int().min(1).max(6),
  order_in_level: z.number().int().nullable().default(null),
  status: z.enum(['live', 'draft']),
  audio_url: z.string().default(''),
  han_viet_meaning: z.string().default(''),
  characters: z.array(CharInfoDtoSchema).default([]),
  examples: z.array(ExampleDtoSchema).default([]),
});

export type VocabDto = z.infer<typeof VocabDtoSchema>;

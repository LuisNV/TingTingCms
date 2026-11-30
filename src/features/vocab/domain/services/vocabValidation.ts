import { z } from 'zod';
import { hanChars } from '@/shared/lib/han';
import type { FieldErrors, PublishStatus } from '@/shared/domain/types';
import type { Vocab } from '../entities/Vocab';

/** Quy tắc tối thiểu cho bản nháp: chỉ cần chữ Hán. */
const draftSchema = z.object({
  hz: z
    .string()
    .trim()
    .min(1, 'Nhập chữ Hán của từ.')
    .refine((s) => hanChars(s).length > 0, 'Ô này chỉ nhận chữ Hán.'),
});

/** Đăng lên app: cần thêm pinyin có dấu và nghĩa tiếng Việt. */
const publishSchema = draftSchema.extend({
  py: z
    .string()
    .trim()
    .min(1, 'Nhập pinyin có dấu thanh.')
    .refine((s) => !/[1-5]/.test(s), 'Pinyin còn số thanh chưa đổi được.'),
  vi: z.string().trim().min(1, 'Nhập nghĩa tiếng Việt.'),
});

const LABEL: Record<string, string> = { hz: 'chữ Hán', py: 'pinyin', vi: 'nghĩa' };

export function validateVocab(
  v: Vocab,
  status: PublishStatus,
  existing: Vocab[],
): { errors: FieldErrors; missing: string[] } {
  const errors: FieldErrors = {};
  const missing: string[] = [];
  const res = (status === 'live' ? publishSchema : draftSchema).safeParse(v);
  if (!res.success) {
    for (const issue of res.error.issues) {
      const key = String(issue.path[0]);
      if (errors[key]) continue;
      errors[key] = issue.message;
      missing.push(LABEL[key] ?? key);
    }
  }
  const hz = v.hz.trim();
  if (!errors.hz && existing.some((x) => x.hz === hz && x.id !== v.id)) {
    errors.hz = `Từ ${hz} đã có trong kho.`;
    missing.unshift('từ bị trùng');
  }
  return { errors, missing };
}

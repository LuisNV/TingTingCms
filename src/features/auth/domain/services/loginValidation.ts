import { z } from 'zod';
import type { FieldErrors } from '@/shared/domain/types';
import type { Credentials } from '../entities/User';

export const MIN_PASSWORD_LENGTH = 8;

const schema = z.object({
  email: z.string().trim().min(1, 'Nhập email hoặc số điện thoại.').refine(
    (value) => !value || z.string().email().safeParse(value).success || /^\+?[\d ().-]{8,}$/.test(value),
    'Email hoặc số điện thoại chưa đúng định dạng.',
  ),
  password: z.string().min(1, 'Nhập mật khẩu.').min(MIN_PASSWORD_LENGTH, `Mật khẩu có ít nhất ${MIN_PASSWORD_LENGTH} ký tự.`),
});

export function validateCredentials(c: Credentials): FieldErrors {
  const res = schema.safeParse(c);
  const errors: FieldErrors = {};
  if (!res.success) for (const i of res.error.issues) errors[String(i.path[0])] ??= i.message;
  return errors;
}

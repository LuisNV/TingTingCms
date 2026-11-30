import { isAxiosError } from 'axios';
import { z } from 'zod';

export function apiResponse<T extends z.ZodTypeAny>(schema: T) {
  return z.object({ code: z.literal(0), data: schema });
}

export function apiErrorMessage(error: unknown, fallback: string) {
  if (!isAxiosError(error)) return fallback;
  if (error.response?.status === 403) return 'Tài khoản chưa có quyền quản trị nội dung.';
  const message: unknown = error.response?.data?.message;
  if (typeof message !== 'string' || !message) return fallback;
  if (error.response?.status === 409) {
    return message + ' Nếu nội dung đã được sửa ở nơi khác, hãy mở lại trang để lấy bản mới.';
  }
  return message;
}

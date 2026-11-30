import type { Lesson } from '../entities/Lesson';

export type DeletePermission = { allowed: true } | { allowed: false; reason: string };

/**
 * Bản nháp: ai có quyền CMS đều xóa được. Bài đã đăng: chỉ ADMIN.
 * Không biết vai trò (máy chủ chưa trả roles) → cho bấm, máy chủ tự kiểm tra và trả 403 nếu thiếu quyền.
 */
export function canDeleteLesson(l: Pick<Lesson, 'status'>, roles: string[] | undefined): DeletePermission {
  if (l.status !== 'live' || !roles) return { allowed: true };
  return roles.includes('ADMIN') ? { allowed: true } : { allowed: false, reason: 'Chỉ quản trị viên được xóa bài đã đăng' };
}

import { describe, expect, it } from 'vitest';
import { LessonDeleteError } from '../entities/LessonDeleteError';
import type { LessonRepository } from '../repositories/LessonRepository';
import { canDeleteLesson } from '../services/lessonPermissions';
import { DeleteLessonUseCase } from './DeleteLessonUseCase';

const repo = (del: LessonRepository['delete']) => ({ delete: del } as unknown as LessonRepository);

describe('canDeleteLesson', () => {
  it('bản nháp ai cũng xóa được; bài đã đăng chỉ ADMIN; chưa biết vai trò thì để máy chủ kiểm tra', () => {
    expect(canDeleteLesson({ status: 'draft' }, ['EDITOR']).allowed).toBe(true);
    expect(canDeleteLesson({ status: 'live' }, ['EDITOR']).allowed).toBe(false);
    expect(canDeleteLesson({ status: 'live' }, ['ADMIN']).allowed).toBe(true);
    expect(canDeleteLesson({ status: 'live' }, undefined).allowed).toBe(true);
  });
});

describe('DeleteLessonUseCase', () => {
  const run = (e: unknown) => new DeleteLessonUseCase(repo(async () => { throw e; })).execute({ id: 'a', revision: 2 });
  it('gửi kèm revision', async () => {
    let got: unknown[] = [];
    await new DeleteLessonUseCase(repo(async (...a) => { got = a; })).execute({ id: 'a', revision: 2 });
    expect(got).toEqual(['a', 2]);
  });
  it('đổi lỗi thành câu báo', async () => {
    const c = await run(new LessonDeleteError('conflict'));
    const f = await run(new LessonDeleteError('forbidden'));
    const n = await run(new Error('x'));
    expect(!c.ok && c.message).toContain('người khác sửa');
    expect(!f.ok && f.message).toContain('quản trị viên');
    expect(!n.ok && n.message).toContain('Kiểm tra kết nối');
  });
  it('bài đã không còn (404) coi như xóa xong', async () => {
    expect(await run(new LessonDeleteError('not_found'))).toEqual({ ok: true, canUndo: false });
  });
});

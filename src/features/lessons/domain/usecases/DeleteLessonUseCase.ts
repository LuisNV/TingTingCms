import type { Lesson } from '../entities/Lesson';
import { LessonDeleteError } from '../entities/LessonDeleteError';
import type { LessonRepository } from '../repositories/LessonRepository';

export type DeleteResult = { ok: true; canUndo: boolean } | { ok: false; message: string };

const message = (e: unknown): string => {
  if (e instanceof LessonDeleteError) {
    if (e.code === 'conflict') return 'Bài vừa được người khác sửa. Mở lại bài để xem bản mới rồi hãy xóa.';
    if (e.code === 'forbidden') return 'Chỉ quản trị viên được xóa bài đã đăng.';
    if (e.serverMessage) return e.serverMessage;
  }
  return 'Không xóa được bài lúc này. Kiểm tra kết nối rồi thử lại.';
};

export class DeleteLessonUseCase {
  constructor(private readonly repo: LessonRepository) {}

  async execute(l: Pick<Lesson, 'id' | 'revision'>): Promise<DeleteResult> {
    try {
      await this.repo.delete(l.id, l.revision);
      return { ok: true, canUndo: true };
    } catch (e) {
      // Bài đã không còn: coi như xóa xong.
      if (e instanceof LessonDeleteError && e.code === 'not_found') return { ok: true, canUndo: false };
      return { ok: false, message: message(e) };
    }
  }
}

export class RestoreLessonUseCase {
  constructor(private readonly repo: LessonRepository) {}
  execute(id: string, revision?: number) {
    return this.repo.restore(id, revision);
  }
}

/** Gỡ khỏi app: chuyển bài đã đăng về bản nháp, giữ nguyên nội dung. */
export class UnpublishLessonUseCase {
  constructor(private readonly repo: LessonRepository) {}
  async execute(id: string): Promise<Lesson> {
    const l = await this.repo.getById(id);
    if (!l) throw new Error('not_found');
    return this.repo.save({ ...l, status: 'draft' });
  }
}

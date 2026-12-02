import type { Lesson } from '../entities/Lesson';

export interface LessonRepository {
  getAll(): Promise<Lesson[]>;
  getById(id: string): Promise<Lesson | null>;
  save(lesson: Lesson, file?: File): Promise<Lesson>;
  /** Xóa (mềm) bài; revision để máy chủ phát hiện bài đã bị sửa (409). */
  delete(id: string, revision: number | undefined): Promise<void>;
  /** Khôi phục bài vừa xóa (hoàn tác). */
  restore(id: string, revision?: number): Promise<Lesson>;
}

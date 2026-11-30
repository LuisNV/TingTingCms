import type { Lesson } from '../entities/Lesson';

export interface LessonRepository {
  getAll(): Promise<Lesson[]>;
  getById(id: string): Promise<Lesson | null>;
  save(lesson: Lesson): Promise<Lesson>;
}

import type { Lesson } from '../../domain/entities/Lesson';
import type { LessonRepository } from '../../domain/repositories/LessonRepository';
import type { LessonDataSource } from '../datasources/LessonDataSource';
import { lessonMapper } from '../mappers/lessonMapper';

export class LessonRepositoryImpl implements LessonRepository {
  constructor(private readonly ds: LessonDataSource) {}

  async getAll(): Promise<Lesson[]> {
    return (await this.ds.list()).map(lessonMapper.toDomain);
  }

  async getById(id: string): Promise<Lesson | null> {
    const d = await this.ds.get(id);
    return d ? lessonMapper.toDomain(d) : null;
  }

  async save(lesson: Lesson, file?: File): Promise<Lesson> {
    return lessonMapper.toDomain(await this.ds.upsert(lessonMapper.toDto(lesson), file));
  }

  delete(id: string, revision: number | undefined) {
    return this.ds.remove(id, revision);
  }

  async restore(id: string, revision?: number): Promise<Lesson> {
    return lessonMapper.toDomain(await this.ds.restore(id, revision));
  }
}

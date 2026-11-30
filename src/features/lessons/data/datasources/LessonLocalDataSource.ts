import { LocalCollection } from '@/shared/data/localCollection';
import { lessonMapper } from '../mappers/lessonMapper';
import type { LessonDto } from '../models/LessonDto';
import type { LessonDataSource } from './LessonDataSource';
import { LESSON_SEED } from './lessonSeed';

export class LessonLocalDataSource implements LessonDataSource {
  private readonly store = new LocalCollection<LessonDto>('tingting.lessons.v1', () => LESSON_SEED().map(lessonMapper.toDto));

  list() {
    return this.store.list();
  }
  get(id: string) {
    return this.store.get(id);
  }
  upsert(dto: LessonDto) {
    return this.store.upsert(dto);
  }
}

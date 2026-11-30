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

  /** Bài vừa xóa giữ tạm trong bộ nhớ để hoàn tác (mất khi tải lại trang). */
  private readonly trash = new Map<string, { dto: LessonDto; index: number }>();

  async remove(id: string) {
    const all = await this.store.list();
    const index = all.findIndex((x) => x.id === id);
    if (index < 0) return;
    this.trash.set(id, { dto: all[index], index });
    await this.store.remove(id);
  }

  async restore(id: string) {
    const t = this.trash.get(id);
    if (!t) throw new Error('not_found');
    this.trash.delete(id);
    await this.store.insertAt(t.dto, t.index);
    return t.dto;
  }
}

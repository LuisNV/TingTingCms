import type { HskFilter } from '@/shared/domain/types';
import type { Lesson, LessonTopic } from '../entities/Lesson';

export function filterLessons(list: Lesson[], hsk: HskFilter, query: string): Lesson[] {
  const q = query.trim().toLowerCase();
  return list.filter(
    (l) =>
      (hsk === 'all' || l.hsk === hsk) &&
      (!q || (l.title + l.cover + l.sentences.map((s) => s.zh + s.vi).join('')).toLowerCase().includes(q)),
  );
}

/** Nhóm theo chủ đề, giữ thứ tự chủ đề xuất hiện trong toàn bộ danh sách. */
export function groupByTopic(all: Lesson[], visible: Lesson[]): { topic: LessonTopic; lessons: Lesson[] }[] {
  const topics = [...new Set(all.map((l) => l.topic))];
  return topics
    .map((topic) => ({ topic, lessons: visible.filter((l) => l.topic === topic) }))
    .filter((g) => g.lessons.length > 0);
}

import type { LessonDto } from '../models/LessonDto';

export interface LessonDataSource {
  list(): Promise<LessonDto[]>;
  get(id: string): Promise<LessonDto | null>;
  upsert(dto: LessonDto): Promise<LessonDto>;
}

import type { LessonDto } from '../models/LessonDto';

export interface LessonDataSource {
  list(): Promise<LessonDto[]>;
  get(id: string): Promise<LessonDto | null>;
  upsert(dto: LessonDto, file?: File): Promise<LessonDto>;
  remove(id: string, revision: number | undefined): Promise<void>;
  restore(id: string, revision?: number): Promise<LessonDto>;
}

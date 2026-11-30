import type { LessonDataSource } from '../data/datasources/LessonDataSource';
import { LessonLocalDataSource } from '../data/datasources/LessonLocalDataSource';
import { LessonRepositoryImpl } from '../data/repositories/LessonRepositoryImpl';
import { CreateLessonDraftUseCase } from '../domain/usecases/CreateLessonDraftUseCase';
import { GetLessonByIdUseCase } from '../domain/usecases/GetLessonByIdUseCase';
import { GetLessonListUseCase } from '../domain/usecases/GetLessonListUseCase';
import { SaveLessonUseCase } from '../domain/usecases/SaveLessonUseCase';

export function createLessonModule(ds: LessonDataSource = new LessonLocalDataSource()) {
  const repo = new LessonRepositoryImpl(ds);
  return {
    getLessonList: new GetLessonListUseCase(repo),
    getLessonById: new GetLessonByIdUseCase(repo),
    createLessonDraft: new CreateLessonDraftUseCase(),
    saveLesson: new SaveLessonUseCase(repo),
  };
}

export type LessonModule = ReturnType<typeof createLessonModule>;

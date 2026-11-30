import { env } from '@/shared/config/env';
import { httpClient } from '@/shared/data/httpClient';
import type { LessonDataSource } from '../data/datasources/LessonDataSource';
import { TranscriptRemoteDataSource, TranscriptUnavailableDataSource } from '../data/datasources/TranscriptRemoteDataSource';
import type { TranscriptRepository } from '../domain/repositories/TranscriptRepository';
import { GenerateTranscriptUseCase } from '../domain/usecases/GenerateTranscriptUseCase';
import { LessonLocalDataSource } from '../data/datasources/LessonLocalDataSource';
import { LessonRemoteDataSource } from '../data/datasources/LessonRemoteDataSource';
import { LessonRepositoryImpl } from '../data/repositories/LessonRepositoryImpl';
import { CreateLessonDraftUseCase } from '../domain/usecases/CreateLessonDraftUseCase';
import { GetLessonByIdUseCase } from '../domain/usecases/GetLessonByIdUseCase';
import { GetLessonListUseCase } from '../domain/usecases/GetLessonListUseCase';
import { SaveLessonUseCase } from '../domain/usecases/SaveLessonUseCase';
import { DeleteLessonUseCase, RestoreLessonUseCase, UnpublishLessonUseCase } from '../domain/usecases/DeleteLessonUseCase';

export function createLessonModule(
  ds: LessonDataSource = env.useRemoteApi ? new LessonRemoteDataSource(httpClient) : new LessonLocalDataSource(),
  transcripts: TranscriptRepository = env.useRemoteApi ? new TranscriptRemoteDataSource(httpClient) : new TranscriptUnavailableDataSource(),
) {
  const repo = new LessonRepositoryImpl(ds);
  return {
    getLessonList: new GetLessonListUseCase(repo),
    getLessonById: new GetLessonByIdUseCase(repo),
    createLessonDraft: new CreateLessonDraftUseCase(),
    saveLesson: new SaveLessonUseCase(repo),
    deleteLesson: new DeleteLessonUseCase(repo),
    restoreLesson: new RestoreLessonUseCase(repo),
    unpublishLesson: new UnpublishLessonUseCase(repo),
    generateTranscript: new GenerateTranscriptUseCase(transcripts),
    /** Tạo transcript cần máy chủ; chế độ cục bộ thì nút báo cần kết nối. */
    canGenerateTranscript: env.useRemoteApi,
  };
}

export type LessonModule = ReturnType<typeof createLessonModule>;

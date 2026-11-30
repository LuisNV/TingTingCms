import { env } from '@/shared/config/env';
import { httpClient } from '@/shared/data/httpClient';
import { VocabLocalDataSource } from '../data/datasources/VocabLocalDataSource';
import { VocabRemoteDataSource } from '../data/datasources/VocabRemoteDataSource';
import type { VocabDataSource } from '../data/datasources/VocabDataSource';
import { VocabRepositoryImpl } from '../data/repositories/VocabRepositoryImpl';
import { CreateVocabDraftUseCase } from '../domain/usecases/CreateVocabDraftUseCase';
import { GetVocabByIdUseCase } from '../domain/usecases/GetVocabByIdUseCase';
import { GetVocabListUseCase } from '../domain/usecases/GetVocabListUseCase';
import { SaveVocabUseCase } from '../domain/usecases/SaveVocabUseCase';

/** Composition root của feature: ghép data source → repository → use case. */
export function createVocabModule(ds: VocabDataSource = env.useRemoteApi ? new VocabRemoteDataSource(httpClient) : new VocabLocalDataSource()) {
  const repo = new VocabRepositoryImpl(ds);
  return {
    getVocabList: new GetVocabListUseCase(repo),
    getVocabById: new GetVocabByIdUseCase(repo),
    createVocabDraft: new CreateVocabDraftUseCase(repo),
    saveVocab: new SaveVocabUseCase(repo, !(ds instanceof VocabRemoteDataSource)),
  };
}

export type VocabModule = ReturnType<typeof createVocabModule>;

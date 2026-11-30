import type { VocabDto } from '../models/VocabDto';

export interface VocabDataSource {
  list(): Promise<VocabDto[]>;
  get(id: string): Promise<VocabDto | null>;
  upsert(dto: VocabDto): Promise<VocabDto>;
}

import type { Vocab } from '../../domain/entities/Vocab';
import type { VocabRepository } from '../../domain/repositories/VocabRepository';
import type { VocabDataSource } from '../datasources/VocabDataSource';
import { vocabMapper } from '../mappers/vocabMapper';

export class VocabRepositoryImpl implements VocabRepository {
  constructor(private readonly ds: VocabDataSource) {}

  async getAll(): Promise<Vocab[]> {
    return (await this.ds.list()).map(vocabMapper.toDomain);
  }

  async getById(id: string): Promise<Vocab | null> {
    const dto = await this.ds.get(id);
    return dto ? vocabMapper.toDomain(dto) : null;
  }

  async save(vocab: Vocab): Promise<Vocab> {
    return vocabMapper.toDomain(await this.ds.upsert(vocabMapper.toDto(vocab)));
  }
}

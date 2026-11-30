import { LocalCollection } from '@/shared/data/localCollection';
import type { VocabDto } from '../models/VocabDto';
import { vocabMapper } from '../mappers/vocabMapper';
import { VOCAB_SEED } from './vocabSeed';
import type { VocabDataSource } from './VocabDataSource';

/** Lưu trong localStorage, khởi tạo bằng dữ liệu mẫu. */
export class VocabLocalDataSource implements VocabDataSource {
  private readonly store = new LocalCollection<VocabDto>('tingting.vocab.v1', () =>
    VOCAB_SEED.map(vocabMapper.toDto),
  );

  list() {
    return this.store.list();
  }
  get(id: string) {
    return this.store.get(id);
  }
  upsert(dto: VocabDto) {
    return this.store.upsert(dto);
  }
}

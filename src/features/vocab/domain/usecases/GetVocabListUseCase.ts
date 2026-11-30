import type { VocabRepository } from '../repositories/VocabRepository';
import { sortVocab } from '../services/vocabFilter';

export class GetVocabListUseCase {
  constructor(private readonly repo: VocabRepository) {}

  async execute() {
    return sortVocab(await this.repo.getAll());
  }
}

import type { VocabRepository } from '../repositories/VocabRepository';

export class GetVocabByIdUseCase {
  constructor(private readonly repo: VocabRepository) {}

  execute(id: string) {
    return this.repo.getById(id);
  }
}

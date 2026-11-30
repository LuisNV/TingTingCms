import type { AuthRepository } from '../repositories/AuthRepository';

export class GetCurrentSessionUseCase {
  constructor(private readonly repo: AuthRepository) {}
  execute() {
    return this.repo.currentSession();
  }
}

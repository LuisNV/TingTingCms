import type { AuthRepository } from '../repositories/AuthRepository';

export class LogoutUseCase {
  constructor(private readonly repo: AuthRepository) {}
  execute() {
    return this.repo.logout();
  }
}

import type { LessonRepository } from '../repositories/LessonRepository';

export class GetLessonByIdUseCase {
  constructor(private readonly repo: LessonRepository) {}
  execute(id: string) {
    return this.repo.getById(id);
  }
}

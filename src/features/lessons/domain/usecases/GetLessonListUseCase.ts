import type { LessonRepository } from '../repositories/LessonRepository';

export class GetLessonListUseCase {
  constructor(private readonly repo: LessonRepository) {}
  execute() {
    return this.repo.getAll();
  }
}

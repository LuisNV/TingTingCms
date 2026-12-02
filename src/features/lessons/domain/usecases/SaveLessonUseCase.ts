import type { PublishStatus, SaveResult } from '@/shared/domain/types';
import type { Lesson } from '../entities/Lesson';
import type { LessonRepository } from '../repositories/LessonRepository';
import { validateLesson } from '../services/lessonValidation';

export class SaveLessonUseCase {
  constructor(private readonly repo: LessonRepository) {}

  async execute(input: Lesson, status: PublishStatus, file?: File): Promise<SaveResult<Lesson>> {
    const { errors, missing } = validateLesson(input, status);
    if (missing.length) return { ok: false, errors, missing };
    const clean: Lesson = {
      ...input,
      title: input.title.trim(),
      cover: input.cover.trim(),
      duration: input.duration.trim(),
      status,
      youtube: { ...input.youtube, url: input.youtube.url.trim() },
      sentences: input.sentences.filter((s) => s.zh.trim()),
    };
    return { ok: true, value: await this.repo.save(clean, file) };
  }
}

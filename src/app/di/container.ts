import { createLessonModule } from '@/features/lessons';
import { createVocabModule } from '@/features/vocab';

/** Composition root: mỗi feature tự ghép tầng data → domain của mình. */
export const container = {
  vocab: createVocabModule(),
  lessons: createLessonModule(),
};

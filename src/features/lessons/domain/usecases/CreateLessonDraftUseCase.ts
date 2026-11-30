import type { HskLevel } from '@/shared/domain/types';
import { uid } from '@/shared/lib/id';
import { emptyYouTubeClip, newSentence, type Lesson } from '../entities/Lesson';

/** Bài nghe mới: mặc định lấy từ YouTube, 2 câu trống sẵn khung thời gian. */
export class CreateLessonDraftUseCase {
  execute(hsk: HskLevel): Lesson {
    return {
      id: uid(), title: '', cover: '', topic: 'Hội thoại hằng ngày', hsk, gradient: 1, duration: '', listens: '0',
      status: 'draft', video: '', source: 'youtube', youtube: emptyYouTubeClip(), level: 'Vừa · gợi ý số chữ',
      sentences: [newSentence(0, 3), newSentence(3.5, 6.5)],
    };
  }
}

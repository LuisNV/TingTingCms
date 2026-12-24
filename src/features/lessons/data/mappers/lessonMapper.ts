import { isHskLevel } from '@/shared/domain/types';
import {
  COVER_GRADIENTS, DICTATION_LEVELS, LESSON_TOPICS,
  type DictationLevel, type Lesson, type LessonTopic,
} from '../../domain/entities/Lesson';
import type { LessonDto } from '../models/LessonDto';

const oneOf = <T extends string>(list: readonly T[], v: string, fallback: T): T =>
  (list as readonly string[]).includes(v) ? (v as T) : fallback;

export const lessonMapper = {
  toDomain(d: LessonDto): Lesson {
    return {
      id: d.id,
      revision: d.revision,
      sentenceCount: d.sentence_count,
      title: d.title,
      cover: d.cover_text,
      topic: oneOf<LessonTopic>(LESSON_TOPICS, d.topic, 'Hội thoại hằng ngày'),
      hsk: isHskLevel(d.hsk_level) ? d.hsk_level : 1,
      gradient: Math.min(Math.max(d.cover_gradient, 0), COVER_GRADIENTS.length - 1),
      duration: d.duration,
      fileDurationSec: d.media_duration_seconds,
      listens: d.listen_count,
      status: d.status,
      video: d.video_url,
      level: oneOf<DictationLevel>(DICTATION_LEVELS, d.dictation_level, 'Vừa · gợi ý số chữ'),
      sentences: d.sentences.map((s) => ({ id: s.id, start: s.start, end: s.end, zh: s.text, py: s.pinyin, vi: s.vi })),
    };
  },

  toDto(l: Lesson): LessonDto {
    return {
      id: l.id,
      revision: l.revision,
      title: l.title,
      cover_text: l.cover,
      topic: l.topic,
      hsk_level: l.hsk,
      cover_gradient: l.gradient,
      duration: l.duration,
      media_duration_seconds: l.fileDurationSec,
      listen_count: l.listens,
      status: l.status,
      video_url: l.video,
      video_source: 'file',
      dictation_level: l.level,
      sentences: l.sentences.map((s) => ({ id: s.id, start: s.start, end: s.end, text: s.zh, pinyin: s.py, vi: s.vi })),
    };
  },
};

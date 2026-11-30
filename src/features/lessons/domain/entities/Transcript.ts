import type { Cue } from '../services/transcriptImport';

/** Nguồn của transcript do máy chủ tạo. */
export type TranscriptSource = 'captions' | 'auto_captions' | 'speech';

export interface GeneratedTranscript {
  source: TranscriptSource;
  language: string;
  /** Mốc tính trên video gốc (giây) */
  cues: Cue[];
}

export type TranscriptErrorCode = 'not_configured' | 'unavailable' | 'too_long' | 'network';

export class TranscriptError extends Error {
  constructor(public readonly code: TranscriptErrorCode, message?: string) {
    super(message ?? code);
  }
}

/** Nhãn nguồn: phụ đề do người làm thì tin được; hai nguồn còn lại cần nghe lại. */
export const TRANSCRIPT_SOURCE_LABEL: Record<TranscriptSource, string> = {
  captions: 'Phụ đề của video',
  auto_captions: 'Phụ đề tự động · nên nghe lại để sửa',
  speech: 'Nhận dạng giọng nói · nên nghe lại để sửa',
};

export const needsReview = (s: TranscriptSource) => s !== 'captions';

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

export const TRANSCRIPT_SOURCE_LABEL: Record<TranscriptSource, string> = {
  captions: 'phụ đề tiếng Trung của video',
  auto_captions: 'phụ đề tự động của YouTube, nên nghe lại để sửa',
  speech: 'nhận dạng giọng nói, nên nghe lại để sửa',
};

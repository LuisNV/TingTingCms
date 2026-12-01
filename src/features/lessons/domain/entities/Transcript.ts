import type { Cue, SuggestedChar } from '../services/transcriptImport';

/** Nguồn của transcript do máy chủ tạo. */
export type TranscriptSource = 'captions' | 'auto_captions' | 'speech';

export interface GeneratedTranscript {
  source: TranscriptSource;
  language: string;
  /** Mốc tính trên video gốc (giây) */
  cues: Cue[];
  /** Gợi ý (AI) cho các từ chưa có trong dữ liệu HSK; rỗng khi không dịch */
  vocabulary: WordSuggestion[];
}

/** Gợi ý để thêm một từ mới vào kho. Trường nào AI không giải thích được thì để trống. */
export interface WordSuggestion {
  hz: string;
  pinyin: string;
  count: number;
  meaning: string;
  /** Âm Hán Việt cả từ, ví dụ "cát tường vật" */
  hanViet: string;
  /** Cấp HSK 3.0 do AI ước lượng (1–9), null nếu không thuộc HSK */
  hsk: number | null;
  pos: string;
  chars: SuggestedChar[];
  examples: { zh: string; py: string; vi: string }[];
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

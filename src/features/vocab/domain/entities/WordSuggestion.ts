import type { CharInfo, Example } from './Vocab';

/** Nội dung AI gợi ý cho một từ (nút "Điền bằng AI"). Trường AI không trả được thì để trống. */
export interface AiWordSuggestion {
  py: string;
  vi: string;
  /** Âm Hán Việt cả từ, ví dụ "quý" */
  hanViet: string;
  /** Cấp HSK 3.0 AI ước lượng (1–9), null nếu không thuộc HSK */
  hsk: number | null;
  pos: string;
  chars: CharInfo[];
  examples: Omit<Example, 'note'>[];
}

export interface AiWordSuggestRequest {
  hz: string;
  /** Câu trong bài nghe chứa từ — giúp AI chọn đúng nghĩa */
  context?: { zh: string; vi?: string };
}

export type AiSuggestErrorCode = 'rate_limited' | 'unavailable' | 'forbidden' | 'not_configured';

const MESSAGES: Record<AiSuggestErrorCode, string> = {
  rate_limited: 'Đã dùng hết lượt AI, thử lại sau.',
  unavailable: 'AI tạm thời không dùng được.',
  forbidden: 'Tài khoản chưa có quyền dùng AI.',
  not_configured: 'AI cần kết nối máy chủ Workhub.',
};

export class AiSuggestError extends Error {
  constructor(readonly code: AiSuggestErrorCode, message?: string) {
    super(message || MESSAGES[code]);
    this.name = 'AiSuggestError';
  }
}

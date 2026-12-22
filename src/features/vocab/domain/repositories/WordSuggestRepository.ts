import type { AiWordSuggestRequest, AiWordSuggestion } from '../entities/WordSuggestion';

export interface WordSuggestRepository {
  /** false: không có máy chủ AI (chế độ dữ liệu cục bộ) — ẩn nút. */
  readonly available: boolean;
  suggest(req: AiWordSuggestRequest, signal?: AbortSignal): Promise<AiWordSuggestion>;
}

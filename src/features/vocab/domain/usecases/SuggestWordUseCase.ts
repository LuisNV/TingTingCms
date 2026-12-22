import type { AiWordSuggestRequest } from '../entities/WordSuggestion';
import type { WordSuggestRepository } from '../repositories/WordSuggestRepository';

/** Nhờ AI gợi ý nội dung cho một từ; bỏ ngữ cảnh rỗng và cắt bớt cho vừa giới hạn API. */
export class SuggestWordUseCase {
  constructor(private readonly repo: WordSuggestRepository) {}

  get available() {
    return this.repo.available;
  }

  execute({ hz, context }: AiWordSuggestRequest, signal?: AbortSignal) {
    const zh = context?.zh.trim().slice(0, 300);
    const vi = context?.vi?.trim().slice(0, 500);
    return this.repo.suggest({ hz: hz.trim(), context: zh ? { zh, vi: vi || undefined } : undefined }, signal);
  }
}

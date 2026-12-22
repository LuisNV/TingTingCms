import { isAxiosError, type AxiosInstance } from 'axios';
import { AiSuggestError, type AiWordSuggestRequest, type AiWordSuggestion } from '../../domain/entities/WordSuggestion';
import type { WordSuggestRepository } from '../../domain/repositories/WordSuggestRepository';
import { WordSuggestDtoSchema } from '../models/WordSuggestDto';

/**
 * POST /admin/vocab/ai-suggest  {hanzi, context: {zh, vi}}
 * → {code: 0, data: {hanzi, pinyin, meaningVi, hanViet, hskLevel, wordType, decomposition, examples}}
 * 429 hết lượt · 503 AI không dùng được · 403 không có quyền
 */
export class WordSuggestRemoteDataSource implements WordSuggestRepository {
  readonly available = true;

  constructor(private readonly http: AxiosInstance) {}

  async suggest({ hz, context }: AiWordSuggestRequest, signal?: AbortSignal): Promise<AiWordSuggestion> {
    let data: unknown;
    try {
      ({ data } = await this.http.post('/admin/vocab/ai-suggest', { hanzi: hz, context }, { signal, timeout: 60_000 }));
    } catch (e) {
      if (!isAxiosError(e) || e.code === 'ERR_CANCELED') throw e;
      const status = e.response?.status;
      const msg = typeof e.response?.data?.message === 'string' ? e.response.data.message : undefined;
      if (status === 429) throw new AiSuggestError('rate_limited', msg);
      if (status === 403) throw new AiSuggestError('forbidden');
      throw new AiSuggestError('unavailable', status && status < 500 ? msg : undefined);
    }
    const d = WordSuggestDtoSchema.parse(data).data;
    return {
      py: d.pinyin ?? '',
      vi: d.meaningVi ?? '',
      hanViet: d.hanViet ?? '',
      hsk: d.hskLevel ?? null,
      pos: d.wordType ?? '',
      chars: (d.decomposition ?? []).map((ch) => ({
        char: ch.character,
        hv: ch.hanViet ?? '',
        mean: '',
        parts: (ch.components ?? []).map((p) => ({ c: p.character, name: p.hanViet ?? '', mean: p.meaningVi ?? '' })),
        memo: ch.mnemonicVi ?? '',
      })),
      examples: (d.examples ?? []).map((x) => ({ zh: x.sentenceZh, py: x.pinyin ?? '', vi: x.translationVi ?? '' })),
    };
  }
}

/** Chế độ dữ liệu cục bộ: không có AI. */
export class WordSuggestUnavailableDataSource implements WordSuggestRepository {
  readonly available = false;

  suggest(): Promise<AiWordSuggestion> {
    return Promise.reject(new AiSuggestError('not_configured'));
  }
}

import { isAxiosError, type AxiosInstance } from 'axios';
import { TranscriptError, type GeneratedTranscript } from '../../domain/entities/Transcript';
import type { TranscriptRepository, TranscriptRequest } from '../../domain/repositories/TranscriptRepository';
import { TranscriptDtoSchema } from '../models/TranscriptDto';

/**
 * POST /admin/youtube/transcripts  {videoId, language, start, end, translate}
 * → {code: 0, data: {source, language, cues: [{start, end, text, pinyin, vi, words}], vocabulary}}
 * 404: không có phụ đề và không nhận dạng được · 413: đoạn quá dài để nhận dạng giọng nói
 */
export class TranscriptRemoteDataSource implements TranscriptRepository {
  constructor(private readonly http: AxiosInstance) {}

  async generate(req: TranscriptRequest): Promise<GeneratedTranscript> {
    try {
      // Nhận dạng giọng nói có thể mất vài phút.
      const { data } = await this.http.post('/admin/youtube/transcripts', req, { timeout: 180_000 });
      const d = TranscriptDtoSchema.parse(data).data;
      return { source: d.source, language: d.language, cues: d.cues.map((c) => ({
          start: c.start,
          end: c.end ?? null,
          text: c.text,
          pinyin: c.pinyin ?? undefined,
          vi: c.vi || undefined,
          words: c.words?.map((w) => ({
            text: w.text,
            pinyin: w.pinyin ?? undefined,
            inHsk: w.hsk === undefined ? undefined : w.hsk !== null,
          })),
        })),
        vocabulary: (d.vocabulary ?? []).map((v) => ({
          hz: v.hanzi,
          pinyin: v.pinyin ?? '',
          count: v.count ?? 0,
          meaning: v.meaningVi ?? '',
          hanViet: v.hanViet ?? '',
          hsk: v.hskLevel ?? null,
          pos: v.wordType ?? '',
          chars: (v.decomposition ?? []).map((ch) => ({
            char: ch.character,
            hv: ch.hanViet ?? '',
            mean: '',
            parts: (ch.components ?? []).map((p) => ({ c: p.character, name: p.hanViet ?? '', mean: p.meaningVi ?? '' })),
            memo: ch.mnemonicVi ?? '',
          })),
          examples: (v.examples ?? []).map((x) => ({ zh: x.sentenceZh, py: x.pinyin ?? '', vi: x.translationVi ?? '' })),
        })),
      };
    } catch (e) {
      if (isAxiosError(e)) {
        const msg = typeof e.response?.data?.message === 'string' ? e.response.data.message : undefined;
        if (e.response?.status === 404) throw new TranscriptError('unavailable', msg);
        if (e.response?.status === 413) throw new TranscriptError('too_long', msg);
        if (e.response?.status === 403) throw new TranscriptError('network', 'Tài khoản chưa có quyền tạo transcript.');
        throw new TranscriptError('network', msg);
      }
      throw e;
    }
  }
}

/** Chế độ dữ liệu cục bộ: không có máy chủ để lấy phụ đề hay nhận dạng giọng nói. */
export class TranscriptUnavailableDataSource implements TranscriptRepository {
  async generate(): Promise<GeneratedTranscript> {
    throw new TranscriptError('not_configured');
  }
}

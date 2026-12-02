import { isAxiosError, type AxiosInstance } from 'axios';
import { TranscriptError, type GeneratedTranscript } from '../../domain/entities/Transcript';
import type { FileTranscriptRequest, TranscriptRepository, TranscriptRequest } from '../../domain/repositories/TranscriptRepository';
import { TranscriptDtoSchema } from '../models/TranscriptDto';

/** Đổi response transcript (dùng chung cho YouTube và tệp) sang domain. */
function toDomain(data: unknown): GeneratedTranscript {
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
}

/** Mã HTTP → TranscriptError, giữ câu báo của máy chủ. */
function toError(e: unknown): unknown {
  if (!isAxiosError(e)) return e;
  const msg = typeof e.response?.data?.message === 'string' ? e.response.data.message : undefined;
  const status = e.response?.status;
  if (status === 404) return new TranscriptError('unavailable', msg);
  if (status === 413) return new TranscriptError('too_long', msg);
  if (status === 403) return new TranscriptError('network', 'Tài khoản chưa có quyền tạo transcript.');
  return new TranscriptError('network', msg);
}

/**
 * POST /admin/youtube/transcripts  {videoId, language, start, end, translate}   (JSON)
 * POST /admin/audio/transcripts    multipart: file (M4A/MP3/MP4 ≤ 24 MB, ≤ 300 giây), translate
 * → {code: 0, data: {source, language, cues: [{start, end, text, pinyin, vi, words}], vocabulary}}
 * 400 tệp sai · 404 không nhận dạng được · 413 quá dài / quá lớn · 502/503 lỗi nhà cung cấp
 */
export class TranscriptRemoteDataSource implements TranscriptRepository {
  constructor(private readonly http: AxiosInstance) {}

  async generate(req: TranscriptRequest): Promise<GeneratedTranscript> {
    try {
      // Nhận dạng giọng nói có thể mất vài phút.
      const { data } = await this.http.post('/admin/youtube/transcripts', req, { timeout: 180_000 });
      return toDomain(data);
    } catch (e) {
      throw toError(e);
    }
  }

  async generateFromFile(req: FileTranscriptRequest): Promise<GeneratedTranscript> {
    const form = new FormData();
    form.append('file', req.file, req.fileName);
    form.append('translate', String(req.translate));
    try {
      const { data } = await this.http.post('/admin/audio/transcripts', form, { timeout: 180_000 });
      return toDomain(data);
    } catch (e) {
      throw toError(e);
    }
  }
}

/** Chế độ dữ liệu cục bộ: không có máy chủ để lấy phụ đề hay nhận dạng giọng nói. */
export class TranscriptUnavailableDataSource implements TranscriptRepository {
  async generate(): Promise<GeneratedTranscript> {
    throw new TranscriptError('not_configured');
  }
  async generateFromFile(): Promise<GeneratedTranscript> {
    throw new TranscriptError('not_configured');
  }
}

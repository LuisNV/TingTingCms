import { TranscriptError, type GeneratedTranscript, type TranscriptErrorCode } from '../entities/Transcript';
import type { FileTranscriptRequest, TranscriptRepository, TranscriptRequest } from '../repositories/TranscriptRepository';
import { checkTranscribableFile } from '../services/fileTranscript';

export type GenerateTranscriptResult =
  | { ok: true; transcript: GeneratedTranscript }
  | { ok: false; code: TranscriptErrorCode | 'invalid'; message: string };

const MESSAGES: Record<TranscriptError['code'], string> = {
  not_configured: 'Tạo transcript cần kết nối máy chủ Workhub (đặt VITE_API_URL). Trong lúc này hãy dán bản chép lời hoặc tệp phụ đề.',
  unavailable: 'Video này không có phụ đề tiếng Trung và không nhận dạng được giọng nói. Hãy dán transcript hoặc gõ câu và lấy mốc từ trình phát.',
  too_long: 'Video quá dài để nhận dạng giọng nói. Chọn đoạn bài nghe trước rồi tạo lại.',
  network: 'Không tạo được transcript lúc này. Kiểm tra kết nối rồi thử lại.',
};

/**
 * Máy chủ chỉ nhận start/end đi theo cặp và 0 ≤ start < end.
 * Đoạn chưa chọn xong (mới có điểm bắt đầu) hoặc sai → gửi cả hai null = lấy cả video.
 */
export function withValidRange(req: TranscriptRequest): TranscriptRequest {
  const ok = req.start != null && req.end != null && req.start >= 0 && req.start < req.end;
  return ok ? req : { ...req, start: null, end: null };
}

/** Câu báo riêng cho tệp tải lên (không có phụ đề, không có "đoạn" để chọn). */
const FILE_MESSAGES: Partial<Record<TranscriptError['code'], string>> = {
  unavailable: 'Không nhận dạng được lời thoại tiếng Trung trong tệp này. Hãy tải tệp phụ đề hoặc gõ câu.',
  too_long: 'Tệp vượt giới hạn 24 MB hoặc 5 phút. Cắt ngắn rồi thử lại.',
};

export class GenerateTranscriptUseCase {
  constructor(private readonly repo: TranscriptRepository) {}

  async execute(req: TranscriptRequest): Promise<GenerateTranscriptResult> {
    if (!req.videoId) return { ok: false, code: 'invalid', message: 'Dán link YouTube hợp lệ trước.' };
    return this.run(() => this.repo.generate(withValidRange(req)), MESSAGES);
  }

  /** Tạo transcript từ tệp tải lên; durationSec để chặn sớm tệp quá 5 phút. */
  async executeFile(req: FileTranscriptRequest & { type?: string; durationSec: number | null }): Promise<GenerateTranscriptResult> {
    const problem = checkTranscribableFile({ name: req.fileName, type: req.type, size: req.file.size }, req.durationSec);
    if (problem) return { ok: false, ...problem };
    return this.run(() => this.repo.generateFromFile(req), { ...MESSAGES, ...FILE_MESSAGES });
  }

  private async run(call: () => Promise<GeneratedTranscript>, messages: Record<TranscriptError['code'], string>): Promise<GenerateTranscriptResult> {
    try {
      const transcript = await call();
      const cues = transcript.cues.filter((c) => c.text.trim()).sort((a, b) => a.start - b.start);
      if (!cues.length) return { ok: false, code: 'unavailable', message: messages.unavailable };
      return { ok: true, transcript: { ...transcript, cues } };
    } catch (e) {
      if (e instanceof TranscriptError) return { ok: false, code: e.code, message: e.message !== e.code ? e.message : messages[e.code] };
      return { ok: false, code: 'network', message: messages.network };
    }
  }
}

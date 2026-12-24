import { TranscriptError, type GeneratedTranscript, type TranscriptErrorCode } from '../entities/Transcript';
import type { FileTranscriptRequest, TranscriptRepository } from '../repositories/TranscriptRepository';
import { checkTranscribableFile } from '../services/fileTranscript';

export type GenerateTranscriptResult =
  | { ok: true; transcript: GeneratedTranscript }
  | { ok: false; code: TranscriptErrorCode | 'invalid'; message: string };

const MESSAGES: Record<TranscriptError['code'], string> = {
  not_configured: 'Tạo transcript cần kết nối máy chủ Workhub (đặt VITE_API_URL). Trong lúc này hãy tải tệp phụ đề.',
  unavailable: 'Không nhận dạng được lời thoại tiếng Trung trong tệp này. Hãy tải tệp phụ đề hoặc gõ câu.',
  too_long: 'Tệp vượt giới hạn 24 MB hoặc 5 phút. Cắt ngắn rồi thử lại.',
  network: 'Không tạo được transcript lúc này. Kiểm tra kết nối rồi thử lại.',
};

export class GenerateTranscriptUseCase {
  constructor(private readonly repo: TranscriptRepository) {}

  /** Tạo transcript từ tệp tải lên; durationSec để chặn sớm tệp quá 5 phút. */
  async execute(req: FileTranscriptRequest & { type?: string; durationSec: number | null }): Promise<GenerateTranscriptResult> {
    const problem = checkTranscribableFile({ name: req.fileName, type: req.type, size: req.file.size }, req.durationSec);
    if (problem) return { ok: false, ...problem };
    try {
      const transcript = await this.repo.generateFromFile(req);
      const cues = transcript.cues.filter((c) => c.text.trim()).sort((a, b) => a.start - b.start);
      if (!cues.length) return { ok: false, code: 'unavailable', message: MESSAGES.unavailable };
      return { ok: true, transcript: { ...transcript, cues } };
    } catch (e) {
      if (e instanceof TranscriptError) return { ok: false, code: e.code, message: e.message !== e.code ? e.message : MESSAGES[e.code] };
      return { ok: false, code: 'network', message: MESSAGES.network };
    }
  }
}

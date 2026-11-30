import type { GeneratedTranscript } from '../entities/Transcript';

export interface TranscriptRequest {
  videoId: string;
  language: string;
  /** Đoạn cần lấy (giây trên video gốc); bỏ trống = cả video */
  start: number | null;
  end: number | null;
}

/** Tạo transcript cho video YouTube (máy chủ lấy phụ đề, không có thì nhận dạng giọng nói). */
export interface TranscriptRepository {
  /** Ném TranscriptError khi không tạo được. */
  generate(req: TranscriptRequest): Promise<GeneratedTranscript>;
}

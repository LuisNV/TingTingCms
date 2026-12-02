import type { GeneratedTranscript } from '../entities/Transcript';

export interface TranscriptRequest {
  videoId: string;
  language: string;
  /** Đoạn cần lấy (giây trên video gốc); bỏ trống = cả video */
  start: number | null;
  end: number | null;
  /** Yêu cầu dịch tiếng Việt theo ngữ cảnh */
  translate: boolean;
}

/** Tệp âm thanh / video gửi lên để nhận dạng giọng nói. */
export interface FileTranscriptRequest {
  file: Blob;
  fileName: string;
  translate: boolean;
}

/** Tạo transcript: từ video YouTube (phụ đề, không có thì nhận dạng) hoặc từ tệp tải lên (nhận dạng giọng nói). */
export interface TranscriptRepository {
  /** Ném TranscriptError khi không tạo được. */
  generate(req: TranscriptRequest): Promise<GeneratedTranscript>;
  /** Mốc trả về tính từ đầu tệp. Ném TranscriptError khi không tạo được. */
  generateFromFile(req: FileTranscriptRequest): Promise<GeneratedTranscript>;
}

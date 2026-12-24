import type { GeneratedTranscript } from '../entities/Transcript';

/** Tệp âm thanh / video gửi lên để nhận dạng giọng nói. */
export interface FileTranscriptRequest {
  file: Blob;
  fileName: string;
  translate: boolean;
}

/** Tạo transcript từ tệp tải lên (nhận dạng giọng nói). */
export interface TranscriptRepository {
  /** Mốc trả về tính từ đầu tệp. Ném TranscriptError khi không tạo được. */
  generateFromFile(req: FileTranscriptRequest): Promise<GeneratedTranscript>;
}

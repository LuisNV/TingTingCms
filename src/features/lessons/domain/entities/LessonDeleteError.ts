export type LessonDeleteErrorCode = 'conflict' | 'forbidden' | 'not_found' | 'network';

/** Lỗi khi xóa bài — tầng data ném ra từ mã HTTP, tầng domain đổi thành câu báo. */
export class LessonDeleteError extends Error {
  constructor(public readonly code: LessonDeleteErrorCode, public readonly serverMessage?: string) {
    super(code);
  }
}

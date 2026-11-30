/** Kiểu dùng chung giữa các feature (tầng domain, không phụ thuộc React). */
export const HSK_LEVELS = [1, 2, 3, 4, 5, 6] as const;
export type HskLevel = (typeof HSK_LEVELS)[number];

export type PublishStatus = 'live' | 'draft';

/** Lỗi theo đường dẫn field của form, ví dụ "hz" hay "sentences.2.end". */
export type FieldErrors = Record<string, string>;

/** Kết quả của một use case lưu dữ liệu. */
export type SaveResult<T> =
  | { ok: true; value: T }
  | { ok: false; errors: FieldErrors; missing: string[] };

export const isHskLevel = (n: unknown): n is HskLevel =>
  typeof n === 'number' && (HSK_LEVELS as readonly number[]).includes(n);

/** Bộ lọc danh sách theo cấp. */
export type HskFilter = 'all' | HskLevel;

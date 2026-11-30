export type AuthErrorCode = 'invalid_credentials' | 'locked' | 'forbidden' | 'network';

/** Lỗi nghiệp vụ khi đăng nhập — tầng data ném ra, tầng presentation hiển thị. */
export class AuthError extends Error {
  constructor(
    public readonly code: AuthErrorCode,
    public readonly attemptsLeft?: number,
    public readonly lockedMinutes?: number,
    detail?: string,
  ) {
    super(detail ?? code);
  }
}

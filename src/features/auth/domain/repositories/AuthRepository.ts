import type { Credentials, Session } from '../entities/User';

export interface AuthRepository {
  /** Ném AuthError khi sai thông tin hoặc bị khoá. */
  login(c: Credentials): Promise<Session>;
  logout(): Promise<void>;
  /** Phiên hiện tại (từ token đã lưu), null nếu chưa đăng nhập. */
  currentSession(): Promise<Session | null>;
}

import type { LoginResponseDto, UserDto } from '../models/AuthDto';

export interface AuthDataSource {
  /** Ném AuthError khi sai thông tin / bị khoá. */
  login(email: string, password: string): Promise<LoginResponseDto>;
  logout(token: string): Promise<void>;
  /** Người dùng của token, null khi token không còn hợp lệ. */
  me(token: string): Promise<UserDto | null>;
}

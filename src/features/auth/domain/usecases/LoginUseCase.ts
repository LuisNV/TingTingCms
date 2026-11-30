import type { FieldErrors } from '@/shared/domain/types';
import type { Credentials, Session } from '../entities/User';
import type { AuthRepository } from '../repositories/AuthRepository';
import { loginErrorMessage } from '../services/authMessages';
import { validateCredentials } from '../services/loginValidation';
import { AuthError } from '../entities/AuthError';

export type LoginResult =
  | { ok: true; session: Session }
  | { ok: false; errors: FieldErrors; message: string; wrongPassword: boolean };

export class LoginUseCase {
  constructor(private readonly repo: AuthRepository) {}

  async execute(c: Credentials): Promise<LoginResult> {
    const input = { ...c, email: c.email.trim().toLowerCase() };
    const errors = validateCredentials(input);
    if (Object.keys(errors).length) {
      return { ok: false, errors, message: 'Nhập email hoặc số điện thoại và mật khẩu để đăng nhập.', wrongPassword: false };
    }
    try {
      return { ok: true, session: await this.repo.login(input) };
    } catch (e) {
      const wrong = e instanceof AuthError && e.code === 'invalid_credentials';
      return {
        ok: false,
        errors: wrong ? { password: 'Mật khẩu không khớp với tài khoản này.' } : {},
        message: loginErrorMessage(e),
        wrongPassword: wrong,
      };
    }
  }
}

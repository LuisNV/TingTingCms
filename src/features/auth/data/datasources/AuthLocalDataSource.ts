import { delay } from '@/shared/lib/delay';
import { AuthError } from '../../domain/entities/AuthError';
import type { LoginResponseDto, UserDto } from '../models/AuthDto';
import type { AuthDataSource } from './AuthDataSource';

/** Tài khoản dùng thử khi chưa có backend. */
export const DEMO_ACCOUNT = { email: 'admin@tingting.vn', password: 'tingting123' };

const USERS: (UserDto & { password: string })[] = [
  { id: 'u-minhan', full_name: 'Minh An', email: DEMO_ACCOUNT.email, roles: ['ADMIN'], password: DEMO_ACCOUNT.password },
];

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const ATTEMPTS_KEY = 'tingting.auth.attempts';

type Attempts = Record<string, { fails: number; lockedUntil?: number }>;

function readAttempts(): Attempts {
  try {
    return JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || '{}') as Attempts;
  } catch {
    return {};
  }
}
function writeAttempts(a: Attempts) {
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(a));
  } catch {
    /* bỏ qua */
  }
}

/** Mô phỏng máy chủ đăng nhập: khoá 15 phút sau 5 lần sai. */
export class AuthLocalDataSource implements AuthDataSource {
  async login(email: string, password: string): Promise<LoginResponseDto> {
    await delay(400);
    const attempts = readAttempts();
    const rec = attempts[email] ?? { fails: 0 };
    if (rec.lockedUntil && rec.lockedUntil > Date.now()) {
      throw new AuthError('locked', 0, Math.ceil((rec.lockedUntil - Date.now()) / 60000));
    }
    const user = USERS.find((u) => u.email === email);
    if (!user || user.password !== password) {
      const fails = (rec.lockedUntil ? 0 : rec.fails) + 1;
      if (fails >= MAX_ATTEMPTS) {
        attempts[email] = { fails, lockedUntil: Date.now() + LOCK_MINUTES * 60000 };
        writeAttempts(attempts);
        throw new AuthError('locked', 0, LOCK_MINUTES);
      }
      attempts[email] = { fails };
      writeAttempts(attempts);
      throw new AuthError('invalid_credentials', MAX_ATTEMPTS - fails);
    }
    delete attempts[email];
    writeAttempts(attempts);
    const { password: _pw, ...dto } = user;
    void _pw;
    return { access_token: `local.${user.id}.${Date.now()}`, user: dto };
  }

  async logout() {
    await delay(150);
  }

  async me(token: string): Promise<UserDto | null> {
    const id = token.split('.')[1];
    const u = USERS.find((x) => x.id === id);
    if (!u) return null;
    const { password: _pw, ...dto } = u;
    void _pw;
    return dto;
  }
}

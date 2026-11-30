import { describe, expect, it } from 'vitest';
import { AuthError } from '../entities/AuthError';
import type { AuthRepository } from '../repositories/AuthRepository';
import { LoginUseCase } from './LoginUseCase';

const repo = (impl: AuthRepository['login']): AuthRepository => ({
  login: impl,
  logout: async () => {},
  currentSession: async () => null,
});

describe('LoginUseCase', () => {
  it('chặn khi thiếu email/mật khẩu, không gọi repository', async () => {
    let called = false;
    const res = await new LoginUseCase(repo(async () => { called = true; throw new Error(); })).execute({ email: '', password: '', remember: true });
    expect(res.ok).toBe(false);
    expect(called).toBe(false);
    if (!res.ok) expect(Object.keys(res.errors)).toEqual(['email', 'password']);
  });

  it('báo sai mật khẩu kèm số lần thử còn lại', async () => {
    const res = await new LoginUseCase(repo(async () => { throw new AuthError('invalid_credentials', 4); })).execute({ email: 'a@b.vn', password: '12345678', remember: false });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.message).toContain('Còn 4 lần thử');
      expect(res.errors.password).toBeTruthy();
    }
  });

  it('chuẩn hoá email trước khi gửi', async () => {
    let sent = '';
    const res = await new LoginUseCase(repo(async (c) => { sent = c.email; return { token: 't', user: { id: '1', name: 'A', email: c.email } }; })).execute({ email: ' Admin@TingTing.vn ', password: '12345678', remember: true });
    expect(res.ok).toBe(true);
    expect(sent).toBe('admin@tingting.vn');
  });
});

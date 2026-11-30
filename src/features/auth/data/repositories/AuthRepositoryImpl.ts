import { tokenStorage } from '@/shared/data/tokenStorage';
import type { Credentials, Session, User } from '../../domain/entities/User';
import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import type { AuthDataSource } from '../datasources/AuthDataSource';
import type { UserDto } from '../models/AuthDto';

const toUser = (d: UserDto): User => ({ id: d.id, name: d.full_name, email: d.email, roles: d.roles });

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private readonly ds: AuthDataSource) {}

  async login(c: Credentials): Promise<Session> {
    const res = await this.ds.login(c.email, c.password);
    tokenStorage.set(res.access_token, c.remember, res.refresh_token);
    return { token: res.access_token, user: toUser(res.user) };
  }

  async logout(): Promise<void> {
    const token = tokenStorage.getRefresh() ?? tokenStorage.get();
    tokenStorage.clear();
    if (token) await this.ds.logout(token);
  }

  async currentSession(): Promise<Session | null> {
    const token = tokenStorage.get();
    if (!token) return null;
    const user = await this.ds.me(token);
    if (!user) {
      tokenStorage.clear();
      return null;
    }
    return { token: tokenStorage.get() ?? token, user: toUser(user) };
  }
}

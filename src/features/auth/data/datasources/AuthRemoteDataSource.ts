import { isAxiosError, type AxiosInstance } from 'axios';
import { AuthError } from '../../domain/entities/AuthError';
import { LoginResponseDtoSchema, UserDtoSchema } from '../models/AuthDto';
import type { AuthDataSource } from './AuthDataSource';

/** REST API: POST /auth/login, POST /auth/logout, GET /auth/me */
export class AuthRemoteDataSource implements AuthDataSource {
  constructor(private readonly http: AxiosInstance) {}

  async login(email: string, password: string) {
    try {
      const { data } = await this.http.post('/auth/login', { email, password });
      return LoginResponseDtoSchema.parse(data);
    } catch (e) {
      if (isAxiosError(e)) {
        const body = e.response?.data as { attempts_left?: number; locked_minutes?: number } | undefined;
        if (e.response?.status === 401) throw new AuthError('invalid_credentials', body?.attempts_left);
        if (e.response?.status === 423) throw new AuthError('locked', 0, body?.locked_minutes);
        throw new AuthError('network');
      }
      throw e;
    }
  }

  async logout(token: string) {
    await this.http.post('/auth/logout', null, { headers: { Authorization: `Bearer ${token}` } }).catch(() => undefined);
  }

  async me(token: string) {
    try {
      const { data } = await this.http.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
      return UserDtoSchema.parse(data);
    } catch (e) {
      if (isAxiosError(e) && e.response?.status === 401) return null;
      throw e;
    }
  }
}

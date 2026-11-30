import { isAxiosError, type AxiosInstance } from 'axios';
import { z } from 'zod';
import { apiResponse } from '@/shared/data/apiResponse';
import { sessionTokens } from '@/shared/data/httpClient';
import { AuthError } from '../../domain/entities/AuthError';
import type { AuthDataSource } from './AuthDataSource';

const profileSchema = apiResponse(z.object({
  id: z.number().int(),
  fullName: z.string(),
  email: z.string().nullable(),
  roles: z.array(z.string()).optional(),
}));

export class AuthRemoteDataSource implements AuthDataSource {
  constructor(private readonly http: AxiosInstance) {}

  async login(identifier: string, password: string) {
    try {
      const { data } = await this.http.post('/auth/login', { identifier, password });
      const { accessToken, refreshToken } = sessionTokens.parse(data).data;
      return { access_token: accessToken, refresh_token: refreshToken, user: await this.profile(accessToken) };
    } catch (error) {
      if (isAxiosError(error)) {
        if (error.response?.status === 401) throw new AuthError('invalid_credentials');
        if (error.response?.status === 423) throw new AuthError('locked');
        if (error.response?.status === 403 && typeof error.response.data?.message === 'string') {
          throw new AuthError('forbidden', undefined, undefined, error.response.data.message);
        }
        throw new AuthError('network');
      }
      throw error;
    }
  }

  async logout(refreshToken: string) {
    await this.http.post('/auth/logout', { refreshToken }).catch(() => undefined);
  }

  async me(token: string) {
    try {
      return await this.profile(token);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) return null;
      throw error;
    }
  }

  private async profile(token: string) {
    const { data } = await this.http.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
    const profile = profileSchema.parse(data).data;
    return { id: String(profile.id), full_name: profile.fullName, email: profile.email ?? '', roles: profile.roles };
  }
}

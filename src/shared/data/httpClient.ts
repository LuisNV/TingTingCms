import axios, { type InternalAxiosRequestConfig } from 'axios';
import { z } from 'zod';
import { env } from '@/shared/config/env';
import { apiResponse } from './apiResponse';
import { tokenStorage } from './tokenStorage';

const config = { baseURL: env.apiUrl, timeout: 15000 };
const sessionClient = axios.create(config);
export const httpClient = axios.create(config);
export const sessionTokens = apiResponse(z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
}));

let pendingRefresh: { token: string; result: Promise<boolean> } | undefined;

function refresh(token: string) {
  if (pendingRefresh?.token === token) return pendingRefresh.result;
  const result = sessionClient.post('/auth/refresh', { refreshToken: token })
    .then(({ data }) => {
      const { accessToken, refreshToken } = sessionTokens.parse(data).data;
      return tokenStorage.rotate(token, accessToken, refreshToken);
    })
    .finally(() => {
      if (pendingRefresh?.result === result) pendingRefresh = undefined;
    });
  pendingRefresh = { token, result };
  return result;
}

httpClient.interceptors.request.use((request) => {
  const token = tokenStorage.get();
  if (token && !request.headers.has('Authorization') && request.url !== '/auth/login') {
    request.headers.set('Authorization', `Bearer ${token}`);
  }
  return request;
});

interface SessionRequest extends InternalAxiosRequestConfig {
  retried?: boolean;
}

httpClient.interceptors.response.use(undefined, async (error) => {
  const request: SessionRequest | undefined = error?.config;
  if (error?.response?.status !== 401 || !request || ['/auth/login', '/auth/logout'].includes(request.url ?? '')) {
    throw error;
  }
  const access = tokenStorage.get();
  const refreshToken = tokenStorage.getRefresh();
  if (!request.retried && access && refreshToken) {
    request.retried = true;
    if (request.headers.get('Authorization') !== `Bearer ${access}`) {
      request.headers.delete('Authorization');
      return httpClient(request);
    }
    try {
      if (await refresh(refreshToken)) {
        request.headers.delete('Authorization');
        return httpClient(request);
      }
    } catch (refreshError) {
      if (!axios.isAxiosError(refreshError) || refreshError.response?.status !== 401) throw refreshError;
    }
  }
  if (access === tokenStorage.get()) {
    tokenStorage.clear();
    if (window.location.pathname !== '/login') window.location.assign('/login');
  }
  throw error;
});

import axios from 'axios';
import { env } from '@/shared/config/env';
import { tokenStorage } from './tokenStorage';

/** Axios instance dùng chung cho các RemoteDataSource. */
export const httpClient = axios.create({
  baseURL: env.apiUrl,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Gắn token vào mọi request.
httpClient.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Phiên hết hạn: xoá token và quay về màn đăng nhập.
httpClient.interceptors.response.use(undefined, (error) => {
  const url: string = error?.config?.url ?? '';
  if (error?.response?.status === 401 && !url.startsWith('/auth/login')) {
    tokenStorage.clear();
    if (window.location.pathname !== '/login') window.location.assign('/login');
  }
  return Promise.reject(error);
});

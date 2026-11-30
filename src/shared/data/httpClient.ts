import axios from 'axios';
import { env } from '@/shared/config/env';

/** Axios instance dùng chung cho các RemoteDataSource. */
export const httpClient = axios.create({
  baseURL: env.apiUrl,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

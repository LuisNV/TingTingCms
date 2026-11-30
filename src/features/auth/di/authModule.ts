import { env } from '@/shared/config/env';
import { httpClient } from '@/shared/data/httpClient';
import type { AuthDataSource } from '../data/datasources/AuthDataSource';
import { AuthLocalDataSource, DEMO_ACCOUNT } from '../data/datasources/AuthLocalDataSource';
import { AuthRemoteDataSource } from '../data/datasources/AuthRemoteDataSource';
import { AuthRepositoryImpl } from '../data/repositories/AuthRepositoryImpl';
import { GetCurrentSessionUseCase } from '../domain/usecases/GetCurrentSessionUseCase';
import { LoginUseCase } from '../domain/usecases/LoginUseCase';
import { LogoutUseCase } from '../domain/usecases/LogoutUseCase';

export function createAuthModule(ds: AuthDataSource = env.useRemoteApi ? new AuthRemoteDataSource(httpClient) : new AuthLocalDataSource()) {
  const repo = new AuthRepositoryImpl(ds);
  return {
    login: new LoginUseCase(repo),
    logout: new LogoutUseCase(repo),
    getCurrentSession: new GetCurrentSessionUseCase(repo),
    /** Chỉ có khi chạy dữ liệu cục bộ, để màn đăng nhập gợi ý tài khoản dùng thử. */
    demoAccount: env.useRemoteApi ? null : DEMO_ACCOUNT,
  };
}

export type AuthModule = ReturnType<typeof createAuthModule>;

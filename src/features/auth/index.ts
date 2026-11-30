/** API công khai của feature Xác thực. */
export { createAuthModule, type AuthModule } from './di/authModule';
export { AuthModuleProvider } from './di/AuthModuleContext';
export { RequireAuth } from './presentation/components/RequireAuth';
export { AccountMenu } from './presentation/components/AccountMenu';
export { useCurrentUser } from './presentation/queries/authQueries';
export { authRoutes } from './routes';

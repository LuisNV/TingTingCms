import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import { RedirectIfAuthenticated } from './presentation/components/RequireAuth';

const LoginPage = lazy(() => import('./presentation/views/LoginPage'));

export const authRoutes: RouteObject[] = [
  {
    path: 'login',
    element: (
      <RedirectIfAuthenticated>
        <LoginPage />
      </RedirectIfAuthenticated>
    ),
  },
];

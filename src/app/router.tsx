import { Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { authRoutes, RequireAuth } from '@/features/auth';
import { lessonRoutes } from '@/features/lessons';
import { vocabRoutes } from '@/features/vocab';
import { AppLayout } from './layout/AppLayout';

const Lazy = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<div className="center-msg">Đang tải…</div>}>{children}</Suspense>
);

export const router = createBrowserRouter([
  // Trang công khai
  ...authRoutes.map((r) => ({ ...r, element: <Lazy>{r.element}</Lazy> })),
  // Mọi trang quản trị cần đăng nhập
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/vocab" replace /> },
      ...vocabRoutes,
      ...lessonRoutes,
      { path: '*', element: <div className="center-msg">Không tìm thấy trang.</div> },
    ],
  },
]);

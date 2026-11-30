import { createBrowserRouter, Navigate } from 'react-router';
import { lessonRoutes } from '@/features/lessons';
import { vocabRoutes } from '@/features/vocab';
import { AppLayout } from './layout/AppLayout';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/vocab" replace /> },
      ...vocabRoutes,
      ...lessonRoutes,
      { path: '*', element: <div className="center-msg">Không tìm thấy trang.</div> },
    ],
  },
]);

import { lazy } from 'react';
import type { RouteObject } from 'react-router';

const LessonListPage = lazy(() => import('./presentation/views/LessonListPage'));
const LessonEditorPage = lazy(() => import('./presentation/views/LessonEditorPage'));

export const lessonRoutes: RouteObject[] = [
  { path: 'lessons', element: <LessonListPage /> },
  { path: 'lessons/new', element: <LessonEditorPage /> },
  { path: 'lessons/:id', element: <LessonEditorPage /> },
];

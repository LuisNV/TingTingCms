import { lazy } from 'react';
import type { RouteObject } from 'react-router';

const VocabListPage = lazy(() => import('./presentation/views/VocabListPage'));
const VocabEditorPage = lazy(() => import('./presentation/views/VocabEditorPage'));

export const vocabRoutes: RouteObject[] = [
  { path: 'vocab', element: <VocabListPage /> },
  { path: 'vocab/new', element: <VocabEditorPage /> },
  { path: 'vocab/:id', element: <VocabEditorPage /> },
];

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import { AuthModuleProvider } from '@/features/auth';
import { LessonModuleProvider } from '@/features/lessons';
import { VocabModuleProvider } from '@/features/vocab';
import { container } from './di/container';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthModuleProvider module={container.auth}>
        <VocabModuleProvider module={container.vocab}>
          <LessonModuleProvider module={container.lessons}>{children}</LessonModuleProvider>
        </VocabModuleProvider>
      </AuthModuleProvider>
      <Toaster
        position="bottom-center"
        offset={96}
        toastOptions={{
          style: {
            background: '#1C1C1E', color: '#fff', border: 0, borderRadius: 22,
            fontWeight: 600, fontSize: 14, justifyContent: 'center', width: 'auto',
          },
        }}
      />
      {import.meta.env.DEV && <ReactQueryDevtools buttonPosition="bottom-right" />}
    </QueryClientProvider>
  );
}

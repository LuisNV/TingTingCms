import { createContext, useContext, type ReactNode } from 'react';
import type { AuthModule } from './authModule';

const Ctx = createContext<AuthModule | null>(null);

export function AuthModuleProvider({ module, children }: { module: AuthModule; children: ReactNode }) {
  return <Ctx.Provider value={module}>{children}</Ctx.Provider>;
}

export function useAuthModule(): AuthModule {
  const m = useContext(Ctx);
  if (!m) throw new Error('useAuthModule phải nằm trong <AuthModuleProvider>');
  return m;
}

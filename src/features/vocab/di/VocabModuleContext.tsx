import { createContext, useContext, type ReactNode } from 'react';
import type { VocabModule } from './vocabModule';

const Ctx = createContext<VocabModule | null>(null);

export function VocabModuleProvider({ module, children }: { module: VocabModule; children: ReactNode }) {
  return <Ctx.Provider value={module}>{children}</Ctx.Provider>;
}

export function useVocabModule(): VocabModule {
  const m = useContext(Ctx);
  if (!m) throw new Error('useVocabModule phải nằm trong <VocabModuleProvider>');
  return m;
}

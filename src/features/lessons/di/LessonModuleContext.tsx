import { createContext, useContext, type ReactNode } from 'react';
import type { LessonModule } from './lessonModule';

const Ctx = createContext<LessonModule | null>(null);

export function LessonModuleProvider({ module, children }: { module: LessonModule; children: ReactNode }) {
  return <Ctx.Provider value={module}>{children}</Ctx.Provider>;
}

export function useLessonModule(): LessonModule {
  const m = useContext(Ctx);
  if (!m) throw new Error('useLessonModule phải nằm trong <LessonModuleProvider>');
  return m;
}

/** API công khai của feature Từ vựng — phần còn lại là nội bộ. */
export { createVocabModule, type VocabModule } from './di/vocabModule';
export { VocabModuleProvider } from './di/VocabModuleContext';
export { useKnownVocabSet, useVocabCount } from './presentation/queries/vocabQueries';
export { QuickAddWordDialog } from './presentation/components/QuickAddWordDialog';
export type { QuickAddOutcome, QuickAddSeed } from './presentation/viewmodels/useQuickAddWordViewModel';
export { vocabRoutes } from './routes';

/** API công khai của feature Từ vựng — phần còn lại là nội bộ. */
export { createVocabModule, type VocabModule } from './di/vocabModule';
export { VocabModuleProvider } from './di/VocabModuleContext';
export { useVocabCount } from './presentation/queries/vocabQueries';
export { vocabRoutes } from './routes';

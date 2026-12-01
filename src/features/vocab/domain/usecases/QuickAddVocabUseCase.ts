import type { HskLevel, SaveResult } from '@/shared/domain/types';
import type { CharInfo, Example, Vocab } from '../entities/Vocab';
import type { CreateVocabDraftUseCase } from './CreateVocabDraftUseCase';
import type { SaveVocabUseCase } from './SaveVocabUseCase';

export interface QuickAddInput {
  hz: string;
  py: string;
  vi: string;
  pos: Vocab['pos'];
  hsk: HskLevel;
  chars: CharInfo[];
  example: Example | null;
}

/** Thêm từ vào kho ở dạng bản nháp (từ bài nghe): thứ tự = cuối cấp HSK đã chọn. */
export class QuickAddVocabUseCase {
  constructor(
    private readonly create: CreateVocabDraftUseCase,
    private readonly save: SaveVocabUseCase,
  ) {}

  async execute(input: QuickAddInput): Promise<SaveResult<Vocab>> {
    const draft = await this.create.execute(input.hsk);
    return this.save.execute(
      {
        ...draft,
        hz: input.hz,
        py: input.py.trim(),
        vi: input.vi.trim(),
        pos: input.pos,
        chars: input.chars,
        examples: input.example ? [input.example] : [],
      },
      'draft',
    );
  }
}

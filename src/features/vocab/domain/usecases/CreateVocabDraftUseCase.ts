import type { HskLevel } from '@/shared/domain/types';
import { uid } from '@/shared/lib/id';
import { emptyExample, type Vocab } from '../entities/Vocab';
import type { VocabRepository } from '../repositories/VocabRepository';

/** Tạo từ mới rỗng, thứ tự = cuối danh sách của cấp đang chọn. */
export class CreateVocabDraftUseCase {
  constructor(private readonly repo: VocabRepository) {}

  async execute(hsk: HskLevel): Promise<Vocab> {
    const all = await this.repo.getAll();
    const ord = all.filter((v) => v.hsk === hsk).reduce((m, v) => Math.max(m, v.ord ?? 0), 0) + 1;
    return {
      id: uid(), hz: '', py: '', vi: '', pos: 'Danh từ', note: '', hsk, ord,
      status: 'draft', audio: '', hvg: '', chars: [], examples: [emptyExample()],
    };
  }
}

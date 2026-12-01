import { describe, expect, it } from 'vitest';
import type { Vocab } from '../entities/Vocab';
import type { VocabRepository } from '../repositories/VocabRepository';
import { CreateVocabDraftUseCase } from './CreateVocabDraftUseCase';
import { QuickAddVocabUseCase } from './QuickAddVocabUseCase';
import { SaveVocabUseCase } from './SaveVocabUseCase';

function memRepo(items: Vocab[]): VocabRepository {
  return {
    getAll: async () => items,
    getById: async (id) => items.find((v) => v.id === id) ?? null,
    save: async (v) => { items.push(v); return v; },
  } as VocabRepository;
}

const existing = { id: 'x', hz: '钱', py: 'qián', vi: 'tiền', pos: 'Danh từ', note: '', hsk: 2, ord: 4, status: 'live', audio: '', hvg: '', chars: [], examples: [] } as Vocab;

describe('QuickAddVocabUseCase', () => {
  it('lưu bản nháp, xếp cuối cấp, kèm câu ví dụ và chiết tự', async () => {
    const repo = memRepo([existing]);
    const uc = new QuickAddVocabUseCase(new CreateVocabDraftUseCase(repo), new SaveVocabUseCase(repo));
    const r = await uc.execute({
      hz: '贵', py: ' guì ', vi: 'đắt', pos: 'Tính từ', hsk: 2,
      chars: [{ char: '贵', hv: 'Quý', mean: 'đắt', parts: [{ c: '贝', name: 'bối', mean: 'tiền' }], memo: '**Tiền** → đắt' }],
      examples: [{ zh: '太贵了。', py: 'tài guì le.', vi: 'Đắt quá.', note: '04:31 trên YouTube' }],
    });
    expect(r.ok && r.value).toMatchObject({ hz: '贵', py: 'guì', status: 'draft', hsk: 2, ord: 5, examples: [{ zh: '太贵了。' }], chars: [{ parts: [{ c: '贝' }] }] });
  });
  it('báo trùng khi từ đã có', async () => {
    const repo = memRepo([existing]);
    const r = await new QuickAddVocabUseCase(new CreateVocabDraftUseCase(repo), new SaveVocabUseCase(repo))
      .execute({ hz: '钱', py: 'qián', vi: 'tiền', pos: 'Danh từ', hsk: 1, chars: [], examples: [] });
    expect(!r.ok && r.errors.hz).toContain('đã có');
  });
});

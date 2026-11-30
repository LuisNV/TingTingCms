import type { PublishStatus, SaveResult } from '@/shared/domain/types';
import { hanChars } from '@/shared/lib/han';
import type { Vocab } from '../entities/Vocab';
import type { VocabRepository } from '../repositories/VocabRepository';
import { validateVocab } from '../services/vocabValidation';

/** Kiểm tra theo trạng thái (nháp / đăng), dọn dữ liệu thừa rồi lưu. */
export class SaveVocabUseCase {
  constructor(private readonly repo: VocabRepository, private readonly checkDuplicatesLocally = true) {}

  async execute(input: Vocab, status: PublishStatus): Promise<SaveResult<Vocab>> {
    const existing = this.checkDuplicatesLocally ? await this.repo.getAll() : [];
    const { errors, missing } = validateVocab(input, status, existing);
    if (missing.length) return { ok: false, errors, missing };

    const hz = input.hz.trim();
    const keep = new Set(hanChars(hz));
    const clean: Vocab = {
      ...input,
      hz,
      py: input.py.trim(),
      status,
      chars: input.chars.filter((c) => keep.has(c.char)),
      examples: input.examples.filter((x) => x.zh.trim()),
    };
    return { ok: true, value: await this.repo.save(clean) };
  }
}

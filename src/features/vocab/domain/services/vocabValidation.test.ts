import { describe, expect, it } from 'vitest';
import type { Vocab } from '../entities/Vocab';
import { validateVocab } from './vocabValidation';

const base: Vocab = {
  id: 'x', hz: '你好', py: 'nǐ hǎo', vi: 'xin chào', pos: 'Cụm từ', note: '', hsk: 1, ord: 1,
  status: 'draft', audio: '', hvg: '', chars: [], examples: [],
};

describe('validateVocab', () => {
  it('nháp chỉ cần chữ Hán', () => {
    expect(validateVocab({ ...base, py: '', vi: '' }, 'draft', []).missing).toEqual([]);
  });
  it('đăng cần pinyin không còn số và nghĩa', () => {
    const r = validateVocab({ ...base, py: 'ni3', vi: ' ' }, 'live', []);
    expect(r.missing).toEqual(['pinyin', 'nghĩa']);
  });
  it('báo trùng từ', () => {
    const r = validateVocab(base, 'draft', [{ ...base, id: 'y' }]);
    expect(r.errors.hz).toContain('đã có trong kho');
  });
});

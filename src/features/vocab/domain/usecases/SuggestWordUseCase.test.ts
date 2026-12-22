import { describe, expect, it, vi } from 'vitest';
import { SuggestWordUseCase } from './SuggestWordUseCase';

describe('SuggestWordUseCase', () => {
  it('cắt khoảng trắng và bỏ ngữ cảnh rỗng', async () => {
    const suggest = vi.fn().mockResolvedValue({});
    const uc = new SuggestWordUseCase({ available: true, suggest });
    await uc.execute({ hz: ' 贵 ', context: { zh: '  ', vi: 'x' } });
    expect(suggest).toHaveBeenLastCalledWith({ hz: '贵', context: undefined }, undefined);
    await uc.execute({ hz: '贵', context: { zh: '太贵了。', vi: ' ' } });
    expect(suggest).toHaveBeenLastCalledWith({ hz: '贵', context: { zh: '太贵了。', vi: undefined } }, undefined);
  });
});

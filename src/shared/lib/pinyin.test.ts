import { describe, expect, it } from 'vitest';
import { numToTone } from './pinyin';

describe('numToTone', () => {
  it('đổi số thanh sang dấu', () => {
    expect(numToTone('ni3 hao3')).toBe('nǐ hǎo');
    expect(numToTone('lv4')).toBe('lǜ');
    expect(numToTone('Zhong1guo2')).toBe('Zhōngguó');
    expect(numToTone('dou1')).toBe('dōu');
    expect(numToTone('gui4')).toBe('guì');
    expect(numToTone('ma5')).toBe('ma');
  });
});

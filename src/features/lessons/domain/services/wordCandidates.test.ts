import { describe, expect, it } from 'vitest';
import { findNewWords, tokenizeCue } from './wordCandidates';

const words = (text: string, known: string[] = []) =>
  tokenizeCue({ start: 0, end: null, text }, new Set(known)).filter((t) => t.isWord).map((t) => t.text);

describe('tokenizeCue', () => {
  it('tách theo từ điển + trợ từ + 儿化', () => {
    expect(words('太贵了，便宜一点儿吧。', ['便宜'])).toEqual(['太', '贵', '了', '便宜', '一点儿', '吧']);
    expect(words('你好，这个多少钱？', ['你好', '多少', '钱'])).toEqual(['你好', '这个', '多少', '钱']);
    expect(words('十二块，怎么样？')).toEqual(['十二', '块', '怎么样']);
  });

  it('ghép pinyin theo âm tiết khi khớp số chữ', () => {
    const t = tokenizeCue({ start: 0, end: null, text: '你好，这个多少钱？', pinyin: 'nǐ hǎo, zhè ge duō shǎo qián?' }, new Set(['你好', '多少', '钱']));
    expect(t.filter((x) => x.isWord).map((x) => x.pinyin)).toEqual(['nǐhǎo', 'zhège', 'duōshǎo', 'qián']);
  });

  it('dùng cách tách của máy chủ khi có', () => {
    const t = tokenizeCue({ start: 0, end: null, text: '太贵了。', words: [{ text: '太' }, { text: '贵', pinyin: 'guì' }, { text: '了' }] }, new Set());
    expect(t.map((x) => x.text)).toEqual(['太', '贵', '了', '。']);
    expect(t[1].pinyin).toBe('guì');
  });
});

describe('findNewWords', () => {
  it('bỏ từ đã có, số, trợ từ; gom vị trí câu', () => {
    const known = new Set(['你好', '多少', '钱', '便宜']);
    const cues = ['你好，这个多少钱？', '十五块。', '太贵了，便宜一点儿吧。', '十二块，怎么样？'].map((text) => ({ start: 0, end: null, text }));
    const r = findNewWords(cues, known);
    expect(r.map((w) => w.hz)).toEqual(['这个', '块', '太', '贵', '一点儿', '怎么样']);
    expect(r.find((w) => w.hz === '块')?.cueIndexes).toEqual([1, 3]);
  });
});

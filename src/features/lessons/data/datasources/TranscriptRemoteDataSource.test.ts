import type { AxiosInstance } from 'axios';
import { describe, expect, it } from 'vitest';
import { findNewWords, tokenizeCue } from '../../domain/services/wordCandidates';
import { TranscriptRemoteDataSource } from './TranscriptRemoteDataSource';

// Đúng mẫu response của Workhub (translate = true)
const SAMPLE = {
  code: 0, httpStatus: 200, message: 'Thành công', traceId: 't',
  data: {
    source: 'captions', language: 'zh-Hans',
    cues: [{
      start: 30.12, end: 33.5, text: '熊猫是这次比赛的吉祥物。', pinyin: 'xióng māo shì zhè cì bǐ sài de jí xiáng wù。',
      vi: 'Gấu trúc là linh vật của cuộc thi lần này.',
      words: [
        { text: '熊猫', pinyin: 'xióng māo', hsk: null },
        { text: '是', pinyin: 'shì', hsk: { level: 1, entryNumber: 210, hanzi: '是', pinyin: 'shì', meaningVi: 'là' } },
        { text: '这', pinyin: 'zhè', hsk: { level: 1, entryNumber: 281 } },
        { text: '次', pinyin: 'cì', hsk: { level: 2 } },
        { text: '比赛', pinyin: 'bǐ sài', hsk: { level: 3 } },
        { text: '的', pinyin: 'de', hsk: { level: 1 } },
        { text: '吉祥物', pinyin: 'jí xiáng wù', hsk: null },
      ],
    }],
    vocabulary: [
      {
        hanzi: '吉祥物', pinyin: 'jíxiángwù', count: 1, meaningVi: 'linh vật', hanViet: 'cát tường vật', hskLevel: null, wordType: 'Danh từ',
        decomposition: [{ character: '吉', hanViet: 'cát', layoutVi: 'Trên – dưới', components: [{ character: '士', hanViet: 'sĩ', meaningVi: 'kẻ sĩ' }, { character: '口', hanViet: 'khẩu', meaningVi: 'miệng' }], mnemonicVi: 'Lời của kẻ sĩ là điều lành' }],
        examples: [{ sentenceZh: '这是奥运会的吉祥物。', pinyin: 'Zhè shì Àoyùnhuì de jíxiángwù.', translationVi: 'Đây là linh vật của Thế vận hội.' }],
      },
      { hanzi: '熊猫', pinyin: 'xióngmāo', count: 1, meaningVi: null, hanViet: null, hskLevel: 7, wordType: null, decomposition: null, examples: null },
    ],
  },
};

const http = { post: async () => ({ data: SAMPLE }) } as unknown as AxiosInstance;
const req = { videoId: 'AbCdEfGhIjK', language: 'zh', start: 30, end: 90, translate: true };

describe('TranscriptRemoteDataSource — response mới (words.hsk + vocabulary)', () => {
  it('đọc words, vocabulary và chiết tự', async () => {
    const t = await new TranscriptRemoteDataSource(http).generate(req);
    expect(t.cues[0].words?.map((w) => [w.text, w.inHsk])).toEqual([
      ['熊猫', false], ['是', true], ['这', true], ['次', true], ['比赛', true], ['的', true], ['吉祥物', false],
    ]);
    expect(t.vocabulary[0]).toMatchObject({
      hz: '吉祥物', meaning: 'linh vật', hsk: null, pos: 'Danh từ',
      chars: [{ char: '吉', hv: 'cát', parts: [{ c: '士', name: 'sĩ', mean: 'kẻ sĩ' }, { c: '口', name: 'khẩu', mean: 'miệng' }], memo: 'Lời của kẻ sĩ là điều lành' }],
      examples: [{ zh: '这是奥运会的吉祥物。', vi: 'Đây là linh vật của Thế vận hội.' }],
    });
    expect(t.vocabulary[1]).toMatchObject({ hz: '熊猫', meaning: '', hsk: 7, chars: [], examples: [] });
  });

  it('từ mới = hsk null và chưa có trong kho; giữ dấu câu; pinyin ghép liền', async () => {
    const t = await new TranscriptRemoteDataSource(http).generate(req);
    const cue = t.cues[0];
    expect(tokenizeCue(cue, new Set()).map((x) => x.text).join('')).toBe(cue.text);
    expect(findNewWords([cue], new Set()).map((w) => [w.hz, w.pinyin])).toEqual([['熊猫', 'xióngmāo'], ['吉祥物', 'jíxiángwù']]);
    expect(findNewWords([cue], new Set(['熊猫'])).map((w) => w.hz)).toEqual(['吉祥物']);
  });
});

describe('generateFromFile', () => {
  it('gửi multipart file + translate tới /admin/audio/transcripts', async () => {
    let url = ''; let body: FormData | null = null;
    const h = { post: async (u: string, b: FormData) => { url = u; body = b; return { data: SAMPLE }; } } as unknown as AxiosInstance;
    const t = await new TranscriptRemoteDataSource(h).generateFromFile({ file: new Blob(['x'], { type: 'audio/mpeg' }), fileName: 'output.mp3', translate: true });
    expect(url).toBe('/admin/audio/transcripts');
    expect((body as unknown as FormData).get('translate')).toBe('true');
    expect(((body as unknown as FormData).get('file') as File).name).toBe('output.mp3');
    expect(t.cues.length).toBe(1);
  });
});

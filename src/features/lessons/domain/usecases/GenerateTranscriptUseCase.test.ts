import { describe, expect, it } from 'vitest';
import { TranscriptError } from '../entities/Transcript';
import type { TranscriptRepository } from '../repositories/TranscriptRepository';
import { GenerateTranscriptUseCase } from './GenerateTranscriptUseCase';

const file = (name: string, size = 1000, type = '') => ({ file: new Blob([new Uint8Array(size)], { type }), fileName: name, type, translate: true, durationSec: 81 });
const repo = (generateFromFile: TranscriptRepository['generateFromFile']): TranscriptRepository => ({ generateFromFile });

describe('GenerateTranscriptUseCase (tạo transcript từ tệp)', () => {
  it('nhận MP3/M4A/MP4, sắp xếp câu và bỏ câu rỗng', async () => {
    const uc = new GenerateTranscriptUseCase(repo(async () => ({
      source: 'speech', language: 'zh', vocabulary: [],
      cues: [{ start: 7, end: null, text: '十五块。' }, { start: 2, end: 5.6, text: '你好！' }, { start: 9, end: null, text: ' ' }],
    })));
    const r = await uc.execute(file('output.mp3', 1000, 'audio/mpeg'));
    expect(r.ok && r.transcript.cues.map((c) => c.start)).toEqual([2, 7]);
  });
  it('chặn sớm: sai định dạng, quá 24 MB, quá 5 phút — không gọi máy chủ', async () => {
    const uc = new GenerateTranscriptUseCase(repo(async () => { throw new Error('không được gọi'); }));
    const wav = await uc.execute(file('a.wav', 1000, 'audio/wav'));
    const big = await uc.execute(file('a.mp3', 25 * 1024 * 1024));
    const long = await uc.execute({ ...file('a.m4a'), durationSec: 301 });
    expect(!wav.ok && wav.message).toContain('M4A, MP3 hoặc MP4');
    expect(!big.ok && big.code).toBe('too_long');
    expect(!long.ok && long.message).toContain('5 phút');
  });
  it('báo rõ khi chưa có máy chủ hoặc không nhận dạng được', async () => {
    const fail = (code: TranscriptError['code']) =>
      new GenerateTranscriptUseCase(repo(async () => { throw new TranscriptError(code); })).execute(file('a.mp3'));
    const a = await fail('not_configured');
    const b = await fail('unavailable');
    expect(!a.ok && a.message).toContain('máy chủ Workhub');
    expect(!b.ok && b.message).toContain('trong tệp này');
  });
});

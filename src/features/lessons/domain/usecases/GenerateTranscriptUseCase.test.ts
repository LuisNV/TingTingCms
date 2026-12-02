import { describe, expect, it } from 'vitest';
import { TranscriptError } from '../entities/Transcript';
import type { TranscriptRepository } from '../repositories/TranscriptRepository';
import { GenerateTranscriptUseCase } from './GenerateTranscriptUseCase';

const req = { videoId: 'q8Tz3mLr0Vk', language: 'zh', start: 260, end: 335, translate: true };

describe('GenerateTranscriptUseCase', () => {
  it('sắp xếp câu và bỏ câu rỗng', async () => {
    const uc = new GenerateTranscriptUseCase(<TranscriptRepository><unknown>{
      generate: async () => ({ source: 'auto_captions', language: 'zh', vocabulary: [], cues: [{ start: 267, end: null, text: '十五块。' }, { start: 262, end: 266, text: '你好' }, { start: 270, end: null, text: ' ' }] }),
    });
    const r = await uc.execute(req);
    expect(r.ok && r.transcript.cues.map((c) => c.start)).toEqual([262, 267]);
  });
  it('báo rõ khi chưa có máy chủ hoặc video không có phụ đề', async () => {
    const fail = (code: TranscriptError['code']) => new GenerateTranscriptUseCase(<TranscriptRepository><unknown>{ generate: async () => { throw new TranscriptError(code); } }).execute(req);
    const a = await fail('not_configured');
    const b = await fail('unavailable');
    expect(!a.ok && a.message).toContain('máy chủ Workhub');
    expect(!b.ok && b.message).toContain('không có phụ đề');
  });
});

describe('withValidRange', () => {
  it('chỉ gửi đoạn khi đủ cặp và hợp lệ', async () => {
    const { withValidRange } = await import('./GenerateTranscriptUseCase');
    expect(withValidRange({ ...req, end: null })).toMatchObject({ start: null, end: null });
    expect(withValidRange({ ...req, start: 300, end: 300 })).toMatchObject({ start: null, end: null });
    expect(withValidRange(req)).toMatchObject({ start: 260, end: 335 });
  });
});

describe('executeFile (tạo transcript từ tệp)', () => {
  const okRepo = <TranscriptRepository><unknown>{
    generateFromFile: async () => ({ source: 'speech', language: 'zh', vocabulary: [], cues: [{ start: 2, end: 5.6, text: '你好！' }] }),
  };
  const file = (name: string, size = 1000, type = '') => ({ file: new Blob([new Uint8Array(size)], { type }), fileName: name, type, translate: true, durationSec: 81 });

  it('nhận MP3/M4A/MP4, trả câu', async () => {
    const r = await new GenerateTranscriptUseCase(okRepo).executeFile(file('output.mp3', 1000, 'audio/mpeg'));
    expect(r.ok && r.transcript.cues[0].text).toBe('你好！');
  });
  it('chặn sớm: sai định dạng, quá 24 MB, quá 5 phút — không gọi máy chủ', async () => {
    const never = <TranscriptRepository><unknown>{ generateFromFile: async () => { throw new Error('không được gọi'); } };
    const uc = new GenerateTranscriptUseCase(never);
    const wav = await uc.executeFile(file('a.wav', 1000, 'audio/wav'));
    const big = await uc.executeFile(file('a.mp3', 25 * 1024 * 1024));
    const long = await uc.executeFile({ ...file('a.m4a'), durationSec: 301 });
    expect(!wav.ok && wav.message).toContain('M4A, MP3 hoặc MP4');
    expect(!big.ok && big.code).toBe('too_long');
    expect(!long.ok && long.message).toContain('5 phút');
  });
  it('404 từ máy chủ → câu báo riêng cho tệp', async () => {
    const r = await new GenerateTranscriptUseCase(<TranscriptRepository><unknown>{ generateFromFile: async () => { throw new TranscriptError('unavailable'); } })
      .executeFile(file('a.mp3'));
    expect(!r.ok && r.message).toContain('trong tệp này');
  });
});

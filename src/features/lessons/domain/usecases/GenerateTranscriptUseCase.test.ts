import { describe, expect, it } from 'vitest';
import { TranscriptError } from '../entities/Transcript';
import { GenerateTranscriptUseCase } from './GenerateTranscriptUseCase';

const req = { videoId: 'q8Tz3mLr0Vk', language: 'zh', start: 260, end: 335, translate: true };

describe('GenerateTranscriptUseCase', () => {
  it('sắp xếp câu và bỏ câu rỗng', async () => {
    const uc = new GenerateTranscriptUseCase({
      generate: async () => ({ source: 'auto_captions', language: 'zh', vocabulary: [], cues: [{ start: 267, end: null, text: '十五块。' }, { start: 262, end: 266, text: '你好' }, { start: 270, end: null, text: ' ' }] }),
    });
    const r = await uc.execute(req);
    expect(r.ok && r.transcript.cues.map((c) => c.start)).toEqual([262, 267]);
  });
  it('báo rõ khi chưa có máy chủ hoặc video không có phụ đề', async () => {
    const fail = (code: TranscriptError['code']) => new GenerateTranscriptUseCase({ generate: async () => { throw new TranscriptError(code); } }).execute(req);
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

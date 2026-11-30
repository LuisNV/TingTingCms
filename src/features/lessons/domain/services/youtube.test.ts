import { describe, expect, it } from 'vitest';
import { emptyYouTubeClip } from '../entities/Lesson';
import { validateClip } from './clipValidation';
import { cuesToSentences, parseCues, previewCues } from './transcriptImport';
import { parseYouTubeUrl } from './youtube';

describe('parseYouTubeUrl', () => {
  it('nhận các dạng link phổ biến', () => {
    expect(parseYouTubeUrl('https://youtu.be/q8Tz3mLr0Vk')).toEqual({ videoId: 'q8Tz3mLr0Vk', startAt: null });
    expect(parseYouTubeUrl('https://www.youtube.com/watch?v=q8Tz3mLr0Vk&t=260s')?.startAt).toBe(260);
    expect(parseYouTubeUrl('youtube.com/watch?v=q8Tz3mLr0Vk&t=4m20s')?.startAt).toBe(260);
    expect(parseYouTubeUrl('https://m.youtube.com/shorts/q8Tz3mLr0Vk')?.videoId).toBe('q8Tz3mLr0Vk');
    expect(parseYouTubeUrl('https://youtu.be/q8Tz3mLr0Vk?si=abc&t=95')?.startAt).toBe(95);
  });
  it('từ chối link không phải YouTube hoặc sai mã video', () => {
    expect(parseYouTubeUrl('https://vimeo.com/123456')).toBeNull();
    expect(parseYouTubeUrl('https://youtu.be/abc')).toBeNull();
    expect(parseYouTubeUrl('không phải link')).toBeNull();
  });
});

describe('validateClip', () => {
  const clip = (start: number | null, end: number | null, videoDuration: number | null = 768) => ({ ...emptyYouTubeClip(), start, end, videoDuration });
  it('đoạn hợp lệ', () => expect(validateClip(clip(260, 335))).toEqual([]));
  it('quá 3 phút', () => expect(validateClip(clip(0, 200))[0].message).toContain('3 phút'));
  it('vượt video', () => expect(validateClip(clip(700, 800)).map((x) => x.message).join()).toContain('12:48'));
});

describe('transcript', () => {
  const yt = '4:12\n大家好。\n4:22\n你好，这个多少钱？\n4:27\n十五块。\n5:41\n下次见！';
  it('đọc bản chép lời YouTube và đổi mốc về đầu đoạn', () => {
    const p = previewCues(parseCues(yt), 260, 335);
    expect(p.map((x) => x.inRange)).toEqual([false, true, true, false]);
    expect(p[2].lessonStart).toBe(7);
    const s = cuesToSentences(p.filter((x) => x.inRange).map((x) => x.cue), 260, 335);
    expect(s.map((x) => [x.start, x.end, x.zh])).toEqual([[2, 6.6, '你好，这个多少钱？'], [7, 10, '十五块。']]);
  });
  it('đọc .srt và .vtt', () => {
    const srt = '1\n00:04:27,000 --> 00:04:29,600\n十五块。\n\n2\n00:04:31,000 --> 00:04:36,600\n<i>太贵了</i>';
    expect(parseCues(srt)).toEqual([{ start: 267, end: 269.6, text: '十五块。' }, { start: 271, end: 276.6, text: '太贵了' }]);
    const vtt = 'WEBVTT\n\n04:27.000 --> 04:29.600\n十五块。';
    expect(parseCues(vtt)[0]).toEqual({ start: 267, end: 269.6, text: '十五块。' });
  });
});

describe('isAnnotationCue', () => {
  it('nhận ra dòng chú thích', async () => {
    const { isAnnotationCue } = await import('./transcriptImport');
    expect(['[音乐]', '（掌声）', '【笑声】', ' [Music] '].map(isAnnotationCue)).toEqual([true, true, true, true]);
    expect(['你好', '[音乐] 你好', '他说（笑）好'].map(isAnnotationCue)).toEqual([false, false, false]);
  });
});

describe('pinyin từ máy chủ', () => {
  it('đưa pinyin vào câu', async () => {
    const { cuesToSentences } = await import('./transcriptImport');
    const s = cuesToSentences([{ start: 262, end: 266.5, text: '你好', pinyin: 'nǐ hǎo' }, { start: 267, end: null, text: '十五块' }], 260, 335);
    expect(s.map((x) => [x.start, x.end, x.zh, x.py])).toEqual([[2, 6.5, '你好', 'nǐ hǎo'], [7, 10, '十五块', '']]);
  });
});

describe('bản dịch từ máy chủ', () => {
  it('đưa vi vào câu', async () => {
    const { cuesToSentences } = await import('./transcriptImport');
    const [s] = cuesToSentences([{ start: 262, end: 266.5, text: '你好，这个多少钱？', pinyin: 'nǐ hǎo', vi: 'Chào bạn, cái này bao nhiêu tiền?' }], 260, 335);
    expect(s.vi).toBe('Chào bạn, cái này bao nhiêu tiền?');
  });
});

import type { AxiosInstance } from 'axios';
import { describe, expect, it } from 'vitest';
import { emptyYouTubeClip, newSentence, type Lesson } from '../../domain/entities/Lesson';
import { lessonMapper } from '../mappers/lessonMapper';
import { LessonRemoteDataSource } from './LessonRemoteDataSource';

const ok = (data: unknown) => ({ data: { code: 0, httpStatus: 200, message: 'Thành công', data, traceId: 't' } });
const full = {
  id: 'srv-1', revision: 1, title: 'Hỏi giá ở chợ', cover_text: '问价格', topic: 'Mua sắm', hsk_level: 1, cover_gradient: 0,
  duration: '01:15', listen_count: '0', status: 'draft', video_source: 'youtube', video_url: '',
  youtube: { url: 'https://www.youtube.com/watch?v=q8Tz3mLr0Vk', video_id: 'q8Tz3mLr0Vk', title: 'Hội thoại', video_duration: 510, clip_start: 260, clip_end: 335 },
  dictation_level: 'Dễ · gợi ý pinyin',
  sentences: [{ id: 'sentence-1', start: 2, end: 6.5, text: '你好，这个多少钱？', pinyin: 'nǐ hǎo', vi: 'Chào bạn' }],
};

function fakeHttp() {
  const calls: { method: string; url: string; body?: unknown; params?: unknown }[] = [];
  const http = {
    get: async (url: string, cfg?: { params?: unknown }) => {
      calls.push({ method: 'GET', url, params: cfg?.params });
      if (url === '/admin/lessons') {
        return ok({ items: [{ id: 'srv-1', revision: 2, title: 'Hỏi giá ở chợ', cover_text: '问价格', topic: 'Mua sắm', hsk_level: 1, cover_gradient: 0, duration: '01:15', listen_count: '0', status: 'live', video_source: 'youtube', sentence_count: 1 }], page: 0, size: 100, totalItems: 1, totalPages: 1 });
      }
      if (url === '/admin/lessons/missing') throw Object.assign(new Error('404'), { isAxiosError: true, response: { status: 404 } });
      return ok(full);
    },
    post: async (url: string, body: unknown, cfg?: { params?: unknown }) => { calls.push({ method: 'POST', url, body, params: cfg?.params }); return ok(url.endsWith('/restore') ? { ...full, revision: 3 } : full); },
    put: async (url: string, body: unknown) => { calls.push({ method: 'PUT', url, body }); return ok({ ...full, revision: 2, status: 'live' }); },
    delete: async (url: string, cfg?: { params?: unknown }) => {
      calls.push({ method: 'DELETE', url, params: cfg?.params });
      if (url.endsWith('/stale')) throw Object.assign(new Error('409'), { isAxiosError: true, response: { status: 409, data: { message: 'cũ' } } });
      return ok(null);
    },
  } as unknown as AxiosInstance;
  return { http, calls };
}

const draft = (): Lesson => ({
  id: 'local-abc', title: 'Hỏi giá ở chợ', cover: '问价格', topic: 'Mua sắm', hsk: 1, gradient: 0, duration: '01:15', listens: '0',
  status: 'draft', video: '', source: 'youtube', level: 'Dễ · gợi ý pinyin',
  youtube: { ...emptyYouTubeClip(), url: 'https://youtu.be/q8Tz3mLr0Vk', videoId: 'q8Tz3mLr0Vk', start: 260, end: 335, videoDuration: 510 },
  sentences: [newSentence(2, 6.5, '你好，这个多少钱？', 'nǐ hǎo', 'Chào bạn')],
});

describe('LessonRemoteDataSource (Workhub)', () => {
  it('danh sách: đọc tóm tắt, giữ số câu', async () => {
    const { http, calls } = fakeHttp();
    const [l] = (await new LessonRemoteDataSource(http).list()).map(lessonMapper.toDomain);
    expect(calls[0]).toMatchObject({ url: '/admin/lessons', params: { page: 0, size: 100 } });
    expect(l).toMatchObject({ id: 'srv-1', revision: 2, sentenceCount: 1, status: 'live', source: 'youtube' });
  });

  it('bài mới: POST không gửi id, thời lượng, lượt nghe; nhận id và revision từ server', async () => {
    const { http, calls } = fakeHttp();
    const saved = lessonMapper.toDomain(await new LessonRemoteDataSource(http).upsert(lessonMapper.toDto(draft())));
    const body = calls[0].body as Record<string, unknown>;
    expect(calls[0].method).toBe('POST');
    expect(Object.keys(body)).not.toEqual(expect.arrayContaining(['id']));
    expect(body).not.toHaveProperty('revision');
    expect(body).not.toHaveProperty('duration');
    expect(body).not.toHaveProperty('listen_count');
    expect(body).toMatchObject({ video_source: 'youtube', youtube: { video_id: 'q8Tz3mLr0Vk', clip_start: 260, clip_end: 335 } });
    expect(saved).toMatchObject({ id: 'srv-1', revision: 1 });
  });

  it('sửa: PUT kèm revision', async () => {
    const { http, calls } = fakeHttp();
    await new LessonRemoteDataSource(http).upsert(lessonMapper.toDto({ ...draft(), id: 'srv-1', revision: 1, status: 'live' }));
    expect(calls[0]).toMatchObject({ method: 'PUT', url: '/admin/lessons/srv-1', body: { revision: 1, status: 'live' } });
  });

  it('gửi byte tệp và JSON bài nghe trong multipart khi tạo và thay tệp', async () => {
    const { http, calls } = fakeHttp();
    const ds = new LessonRemoteDataSource(http);
    const file = new File(['audio'], 'lesson.m4a', { type: 'audio/mp4' });
    const dto = lessonMapper.toDto({ ...draft(), source: 'file', video: file.name });
    await ds.upsert(dto, file);
    await ds.upsert({ ...dto, id: 'srv-1', revision: 2 }, file);

    for (const call of calls) {
      const form = call.body as FormData;
      expect(form.get('file')).toBe(file);
      const part = form.get('lesson') as Blob;
      expect(part.type).toBe('application/json');
      const content = JSON.parse(await part.text());
      expect(content).toMatchObject({ video_source: 'file', youtube: null });
      expect(content.revision).toBe(call.method === 'PUT' ? 2 : undefined);
    }
  });

  it('chi tiết không có → null', async () => {
    const { http } = fakeHttp();
    expect(await new LessonRemoteDataSource(http).get('missing')).toBeNull();
  });

  it('xóa: DELETE kèm revision; 409 thành lỗi conflict; khôi phục: POST …/restore', async () => {
    const { http, calls } = fakeHttp();
    const ds = new LessonRemoteDataSource(http);
    await ds.remove('srv-1', 2);
    expect(calls[0]).toMatchObject({ method: 'DELETE', url: '/admin/lessons/srv-1', params: { revision: 2 } });
    await expect(ds.remove('stale', 1)).rejects.toMatchObject({ code: 'conflict' });
    const back = await ds.restore('srv-1', 3);
    expect(calls.at(-1)).toMatchObject({ method: 'POST', url: '/admin/lessons/srv-1/restore', params: { revision: 3 } });
    expect(back.revision).toBe(3);
  });
});

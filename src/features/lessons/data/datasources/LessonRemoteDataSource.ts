import { isAxiosError, type AxiosInstance } from 'axios';
import { z } from 'zod';
import { apiResponse } from '@/shared/data/apiResponse';
import { LessonDeleteError } from '../../domain/entities/LessonDeleteError';
import { LessonDtoSchema, type LessonDto } from '../models/LessonDto';
import type { LessonDataSource } from './LessonDataSource';

/**
 * Workhub: GET /admin/lessons (phân trang), GET /admin/lessons/:id,
 * POST /admin/lessons (tạo, server cấp id + revision 1), PUT /admin/lessons/:id (kèm revision, 409 khi cũ).
 * Xóa mềm: DELETE /admin/lessons/:id?revision=N (xóa mềm),
 * POST /admin/lessons/:id/restore (hoàn tác) → trả lại bài đầy đủ.
 */
const path = '/admin/lessons';
const lessonSchema = LessonDtoSchema.extend({ revision: z.number().int().nonnegative() });

/** Danh sách chỉ trả tóm tắt, không có câu và thông tin YouTube. */
const summarySchema = z.object({
  id: z.string(),
  revision: z.number().int().positive().optional(),
  title: z.string(),
  cover_text: z.string().default(''),
  topic: z.string(),
  hsk_level: z.number().int(),
  cover_gradient: z.number().int().default(0),
  duration: z.string().default(''),
  listen_count: z.string().default('0'),
  status: z.enum(['live', 'draft']),
  video_source: z.enum(['file', 'youtube']).default('youtube'),
  sentence_count: z.number().int().nonnegative().default(0),
});
const pageSchema = apiResponse(z.object({ items: z.array(summarySchema), totalPages: z.number().int().nonnegative() }));

const fromSummary = (s: z.infer<typeof summarySchema>): LessonDto => ({
  ...s,
  video_url: '',
  youtube: null,
  dictation_level: 'Vừa · gợi ý số chữ',
  sentences: [],
});

export class LessonRemoteDataSource implements LessonDataSource {
  constructor(private readonly http: AxiosInstance) {}

  async list() {
    const items: LessonDto[] = [];
    let page = 0;
    let totalPages: number;
    do {
      const { data } = await this.http.get(path, { params: { page, size: 100 } });
      const result = pageSchema.parse(data).data;
      items.push(...result.items.filter((l) => l.hsk_level >= 1 && l.hsk_level <= 6).map(fromSummary));
      totalPages = result.totalPages;
      page++;
    } while (page < totalPages);
    return items;
  }

  async get(id: string) {
    try {
      const { data } = await this.http.get(`${path}/${encodeURIComponent(id)}`);
      return apiResponse(lessonSchema).parse(data).data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) return null;
      throw error;
    }
  }

  async upsert(dto: LessonDto, file?: File) {
    // Server tự tính id (khi tạo), thời lượng, lượt nghe và số câu.
    const { id, revision, duration: _d, listen_count: _l, sentence_count: _c, media_duration_seconds: _m, ...content } = dto;
    void _d; void _l; void _c; void _m;
    const request = revision === undefined ? content : { ...content, revision };
    const body = file ? new FormData() : request;
    if (file && body instanceof FormData) {
      body.append('lesson', new Blob([JSON.stringify(request)], { type: 'application/json' }));
      body.append('file', file);
    }
    const options = file ? { timeout: 180_000 } : undefined;
    const { data } = revision === undefined
      ? await this.http.post(path, body, options)
      : await this.http.put(`${path}/${encodeURIComponent(id)}`, body, options);
    return apiResponse(lessonSchema).parse(data).data;
  }

  async remove(id: string, revision: number | undefined) {
    try {
      await this.http.delete(`${path}/${encodeURIComponent(id)}`, { params: revision === undefined ? {} : { revision } });
    } catch (e) {
      if (!isAxiosError(e)) throw e;
      const status = e.response?.status;
      const msg = typeof e.response?.data?.message === 'string' ? e.response.data.message : undefined;
      if (status === 409) throw new LessonDeleteError('conflict', msg);
      if (status === 403) throw new LessonDeleteError('forbidden', msg);
      if (status === 404) throw new LessonDeleteError('not_found', msg);
      throw new LessonDeleteError('network', msg);
    }
  }

  async restore(id: string, revision?: number) {
    const { data } = await this.http.post(`${path}/${encodeURIComponent(id)}/restore`, null, { params: { revision } });
    return apiResponse(lessonSchema).parse(data).data;
  }
}

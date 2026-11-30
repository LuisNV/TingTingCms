import type { AxiosInstance } from 'axios';
import { z } from 'zod';
import { LessonDtoSchema, type LessonDto } from '../models/LessonDto';
import type { LessonDataSource } from './LessonDataSource';

/** REST API: GET /lessons, GET /lessons/:id, PUT /lessons/:id */
export class LessonRemoteDataSource implements LessonDataSource {
  constructor(private readonly http: AxiosInstance) {}

  async list() {
    const { data } = await this.http.get('/lessons');
    return z.array(LessonDtoSchema).parse(data);
  }

  async get(id: string) {
    try {
      const { data } = await this.http.get(`/lessons/${encodeURIComponent(id)}`);
      return LessonDtoSchema.parse(data);
    } catch (e) {
      if ((e as { response?: { status?: number } }).response?.status === 404) return null;
      throw e;
    }
  }

  async upsert(dto: LessonDto) {
    const { data } = await this.http.put(`/lessons/${encodeURIComponent(dto.id)}`, dto);
    return LessonDtoSchema.parse(data);
  }
}

import { isAxiosError, type AxiosInstance } from 'axios';
import { z } from 'zod';
import { apiResponse } from '@/shared/data/apiResponse';
import { VocabDtoSchema, type VocabDto } from '../models/VocabDto';
import type { VocabDataSource } from './VocabDataSource';

const path = '/admin/vocab';
const wordSchema = VocabDtoSchema.extend({ revision: z.number().int().nonnegative() });
const pageSchema = apiResponse(z.object({
  items: z.array(wordSchema.extend({ hsk_level: z.number().int().min(1).max(9) })),
  totalPages: z.number().int().nonnegative(),
}));

export class VocabRemoteDataSource implements VocabDataSource {
  constructor(private readonly http: AxiosInstance) {}

  async list() {
    const items: VocabDto[] = [];
    let totalPages: number;
    let page = 0;
    do {
      const { data } = await this.http.get(path, { params: { page, size: 100 } });
      const result = pageSchema.parse(data).data;
      items.push(...result.items.filter((word) => word.hsk_level <= 6));
      totalPages = result.totalPages;
      page++;
    } while (page < totalPages);
    return items;
  }

  async get(id: string) {
    try {
      const { data } = await this.http.get(`${path}/${encodeURIComponent(id)}`);
      return apiResponse(wordSchema).parse(data).data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) return null;
      throw error;
    }
  }

  async upsert({ id, revision, ...content }: VocabDto) {
    const { data } = revision === undefined
      ? await this.http.post(path, content)
      : await this.http.put(`${path}/${encodeURIComponent(id)}`, { ...content, revision });
    return apiResponse(wordSchema).parse(data).data;
  }
}

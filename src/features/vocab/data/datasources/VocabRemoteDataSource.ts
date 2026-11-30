import type { AxiosInstance } from 'axios';
import { z } from 'zod';
import { VocabDtoSchema, type VocabDto } from '../models/VocabDto';
import type { VocabDataSource } from './VocabDataSource';

/** REST API: GET /vocab, GET /vocab/:id, PUT /vocab/:id */
export class VocabRemoteDataSource implements VocabDataSource {
  constructor(private readonly http: AxiosInstance) {}

  async list() {
    const { data } = await this.http.get('/vocab');
    return z.array(VocabDtoSchema).parse(data);
  }

  async get(id: string) {
    try {
      const { data } = await this.http.get(`/vocab/${encodeURIComponent(id)}`);
      return VocabDtoSchema.parse(data);
    } catch (e) {
      if ((e as { response?: { status?: number } }).response?.status === 404) return null;
      throw e;
    }
  }

  async upsert(dto: VocabDto) {
    const { data } = await this.http.put(`/vocab/${encodeURIComponent(dto.id)}`, dto);
    return VocabDtoSchema.parse(data);
  }
}

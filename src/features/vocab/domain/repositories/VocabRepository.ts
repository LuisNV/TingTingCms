import type { Vocab } from '../entities/Vocab';

/** Cổng (port) dữ liệu — tầng data cài đặt, tầng domain chỉ biết interface này. */
export interface VocabRepository {
  getAll(): Promise<Vocab[]>;
  getById(id: string): Promise<Vocab | null>;
  save(vocab: Vocab): Promise<Vocab>;
}

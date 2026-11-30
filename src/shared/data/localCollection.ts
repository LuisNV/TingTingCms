import { delay } from '@/shared/lib/delay';

/**
 * Bộ lưu tạm trong localStorage, mô phỏng một API bất đồng bộ.
 * Dùng khi chưa có backend; thay bằng RemoteDataSource khi có API.
 */
export class LocalCollection<T extends { id: string }> {
  private readonly key: string;
  private readonly seed: () => T[];
  private readonly latencyMs: number;

  constructor(key: string, seed: () => T[], latencyMs = 150) {
    this.key = key;
    this.seed = seed;
    this.latencyMs = latencyMs;
  }

  private read(): T[] {
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) return JSON.parse(raw) as T[];
    } catch {
      /* bộ nhớ bị chặn hoặc hỏng: dùng dữ liệu mẫu */
    }
    const data = this.seed();
    this.write(data);
    return data;
  }

  private write(items: T[]) {
    try {
      localStorage.setItem(this.key, JSON.stringify(items));
    } catch {
      /* bỏ qua khi không ghi được */
    }
  }

  async list(): Promise<T[]> {
    await delay(this.latencyMs);
    return this.read();
  }

  async get(id: string): Promise<T | null> {
    await delay(this.latencyMs);
    return this.read().find((x) => x.id === id) ?? null;
  }

  async upsert(item: T): Promise<T> {
    await delay(this.latencyMs);
    const items = this.read();
    const i = items.findIndex((x) => x.id === item.id);
    if (i >= 0) items[i] = item;
    else items.push(item);
    this.write(items);
    return item;
  }

  /** Chèn lại đúng vị trí cũ (dùng khi hoàn tác xóa). */
  async insertAt(item: T, index: number): Promise<T> {
    await delay(this.latencyMs);
    const items = this.read().filter((x) => x.id !== item.id);
    items.splice(Math.min(index, items.length), 0, item);
    this.write(items);
    return item;
  }

  async remove(id: string): Promise<void> {
    await delay(this.latencyMs);
    this.write(this.read().filter((x) => x.id !== id));
  }
}

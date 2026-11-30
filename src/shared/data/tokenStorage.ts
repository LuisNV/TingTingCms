/**
 * Lưu token phiên đăng nhập.
 * "Ghi nhớ đăng nhập" → localStorage (còn sau khi đóng trình duyệt), không thì sessionStorage.
 */
const KEY = 'tingting.auth.token';
const REFRESH_KEY = 'tingting.auth.refresh';

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

export const tokenStorage = {
  get(): string | null {
    return safe(() => localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY), null);
  },
  getRefresh(): string | null {
    return safe(() => localStorage.getItem(REFRESH_KEY) ?? sessionStorage.getItem(REFRESH_KEY), null);
  },
  rotate(previous: string, access: string, refresh: string) {
    if (this.getRefresh() !== previous) return false;
    this.set(access, safe(() => localStorage.getItem(REFRESH_KEY) === previous, false), refresh);
    return true;
  },
  set(token: string, remember: boolean, refresh?: string) {
    safe(() => {
      this.clear();
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem(KEY, token);
      if (refresh) storage.setItem(REFRESH_KEY, refresh);
    }, undefined);
  },
  clear() {
    safe(() => {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY);
      localStorage.removeItem(REFRESH_KEY);
      sessionStorage.removeItem(REFRESH_KEY);
    }, undefined);
  },
};

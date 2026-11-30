/**
 * Lưu token phiên đăng nhập.
 * "Ghi nhớ đăng nhập" → localStorage (còn sau khi đóng trình duyệt), không thì sessionStorage.
 */
const KEY = 'tingting.auth.token';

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
  set(token: string, remember: boolean) {
    safe(() => {
      this.clear();
      (remember ? localStorage : sessionStorage).setItem(KEY, token);
    }, undefined);
  },
  clear() {
    safe(() => {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY);
    }, undefined);
  },
};

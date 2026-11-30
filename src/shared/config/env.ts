/** Cấu hình môi trường. Không có VITE_API_URL → dùng nguồn dữ liệu cục bộ. */
export const env = {
  apiUrl: (import.meta.env.VITE_API_URL as string | undefined)?.trim() || '',
  get useRemoteApi() {
    return this.apiUrl.length > 0;
  },
};

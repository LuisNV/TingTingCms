import { create } from 'zustand';

/**
 * Trang soạn đang mở báo lên đây khi có thay đổi chưa lưu,
 * để hộp xác nhận đăng xuất cảnh báo và cho phép "Ở lại và lưu nháp".
 */
interface UnsavedChange {
  /** Ví dụ: "từ 老师", "bài “Hỏi giá”" */
  label: string;
  saveDraft: () => Promise<boolean>;
}

interface UnsavedChangesState {
  current: UnsavedChange | null;
  set: (c: UnsavedChange | null) => void;
}

export const useUnsavedChangesStore = create<UnsavedChangesState>()((set) => ({
  current: null,
  set: (current) => set({ current }),
}));

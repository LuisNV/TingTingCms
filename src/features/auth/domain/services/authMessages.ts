import { AuthError } from '../entities/AuthError';

/** Câu thông báo hiển thị cho người dùng từ một lỗi đăng nhập. */
export function loginErrorMessage(e: unknown): string {
  if (e instanceof AuthError) {
    if (e.code === 'forbidden') return e.message;
    if (e.code === 'locked') return `Tài khoản tạm khoá do nhập sai nhiều lần. Thử lại sau ${e.lockedMinutes ?? 15} phút.`;
    if (e.code === 'invalid_credentials') {
      return e.attemptsLeft != null
        ? `Email, số điện thoại hoặc mật khẩu chưa đúng. Còn ${e.attemptsLeft} lần thử trước khi tài khoản bị khoá 15 phút.`
        : 'Email, số điện thoại hoặc mật khẩu chưa đúng.';
    }
  }
  return 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
}

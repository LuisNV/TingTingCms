import clsx from 'clsx';
import { useLoginViewModel } from '../viewmodels/useLoginViewModel';
import '../auth.css';

const AlertIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="10" cy="10" r="8" />
    <path d="M10 6v5M10 14v.01" />
  </svg>
);

export default function LoginPage() {
  const vm = useLoginViewModel();
  const { register, formState: { errors } } = vm.form;

  return (
    <div className="login">
      <section className="login-brand">
        <div className="login-logo">
          <div className="mark" aria-hidden="true">听</div>
          <div>
            <b>TingTing CMS</b>
            <small>Quản lý nội dung app</small>
          </div>
        </div>
        <div className="login-pitch">
          <h2>Soạn từ vựng và bài nghe cho người học tiếng Trung.</h2>
          <p>Mọi thay đổi xem trước ngay trên khung app, đăng lên khi đã sẵn sàng.</p>
        </div>
        <div className="login-tags">
          <span>Từ vựng HSK 1–6</span>
          <span>Bài nghe chép</span>
        </div>
        <div className="login-watermark" aria-hidden="true">听</div>
      </section>

      <main className="login-main">
        <form className="login-form" noValidate onSubmit={vm.submit}>
          <div>
            <h1>Đăng nhập</h1>
            <p className="sub">Dùng tài khoản quản trị được cấp cho bạn.</p>
          </div>

          {vm.banner && (
            <div className="alert" role="alert">
              <AlertIcon />
              <span>{vm.banner}</span>
            </div>
          )}

          <div className="field">
            <label htmlFor="login-email">Email hoặc số điện thoại</label>
            <input
              id="login-email"
              type="text"
              autoComplete="username"
              placeholder="ban@tingting.vn"
              className={clsx('input', errors.email && 'err')}
              aria-invalid={!!errors.email}
              {...register('email')}
            />
            {errors.email && <span className="err-msg">{errors.email.message}</span>}
          </div>

          <div className="field">
            <label htmlFor="login-pw">Mật khẩu</label>
            <div className="pw-wrap">
              <input
                id="login-pw"
                type={vm.showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Ít nhất 8 ký tự"
                className={clsx('input', errors.password && 'err')}
                aria-invalid={!!errors.password}
                {...register('password')}
              />
              <button
                type="button"
                className="pw-toggle"
                aria-label={vm.showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                onClick={vm.togglePassword}
              >
                {vm.showPassword ? 'Ẩn' : 'Hiện'}
              </button>
            </div>
            {errors.password && <span className="err-msg">{errors.password.message}</span>}
          </div>

          <div className="login-row">
            <label className="check">
              <input type="checkbox" {...register('remember')} />
              Ghi nhớ đăng nhập
            </label>
            <button type="button" className="link-btn" onClick={vm.forgotPassword}>Quên mật khẩu?</button>
          </div>

          <button type="submit" className="btn primary lg" disabled={vm.isSubmitting}>
            {vm.isSubmitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>

          <p className="login-foot">Chưa có tài khoản? Liên hệ quản trị viên của nhóm.</p>

          {vm.demoAccount && (
            <p className="demo-hint">
              Bản chạy thử: <code>{vm.demoAccount.email}</code> / <code>{vm.demoAccount.password}</code>
            </p>
          )}
        </form>
      </main>
    </div>
  );
}

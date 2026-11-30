import { useState } from 'react';
import { useForm, type Path } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import type { Credentials } from '../../domain/entities/User';
import { useAuthModule } from '../../di/AuthModuleContext';
import { useLoginMutation } from '../queries/authQueries';

/** ViewModel màn đăng nhập: form, ẩn/hiện mật khẩu, thông báo lỗi, chuyển về trang đang mở dở. */
export function useLoginViewModel() {
  const form = useForm<Credentials>({ defaultValues: { email: '', password: '', remember: true } });
  const { setError, clearErrors, setFocus } = form;
  const login = useLoginMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const { demoAccount } = useAuthModule();

  const [showPassword, setShowPassword] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from ?? '/vocab';

  const submit = form.handleSubmit(async (values) => {
    clearErrors();
    setBanner(null);
    const res = await login.mutateAsync(values);
    if (!res.ok) {
      Object.entries(res.errors).forEach(([k, m]) => setError(k as Path<Credentials>, { type: 'domain', message: m }));
      setBanner(res.message);
      const first = Object.keys(res.errors)[0];
      if (first) setFocus(first as Path<Credentials>);
      return;
    }
    toast(`Xin chào, ${res.session.user.name}`);
    navigate(from, { replace: true });
  });

  return {
    form,
    banner,
    isSubmitting: login.isPending,
    showPassword,
    togglePassword: () => setShowPassword((s) => !s),
    submit,
    forgotPassword: () => toast('Liên hệ quản trị viên của nhóm để đặt lại mật khẩu.'),
    demoAccount,
  };
}

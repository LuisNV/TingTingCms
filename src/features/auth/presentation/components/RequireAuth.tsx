import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useSessionQuery } from '../queries/authQueries';

const Splash = () => <div className="center-msg">Đang kiểm tra phiên đăng nhập…</div>;

/** Chặn trang khi chưa đăng nhập; nhớ trang đang mở để quay lại sau khi đăng nhập. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { data, isPending } = useSessionQuery();
  const location = useLocation();
  if (isPending) return <Splash />;
  if (!data) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <>{children}</>;
}

/** Đã đăng nhập rồi thì không cần vào /login nữa: về trang đang mở dở (mặc định /vocab). */
export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { data, isPending } = useSessionQuery();
  const location = useLocation();
  if (isPending) return <Splash />;
  if (data) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/vocab'} replace />;
  return <>{children}</>;
}

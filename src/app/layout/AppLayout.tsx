import { Suspense, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { IconSprite } from '@/shared/ui';
import { Sidebar } from './Sidebar';

/** Hỗ trợ link kiểu bản mẫu cũ: #vocab, #vocab-new, #lesson-new, #lesson-<id>. */
function legacyHashToPath(hash: string): string | null {
  const h = hash.replace(/^#/, '');
  if (!h) return null;
  if (h === 'vocab' || h === 'lessons') return '/' + h;
  if (h === 'vocab-new') return '/vocab/new';
  if (h === 'lesson-new') return '/lessons/new';
  if (h.startsWith('vocab-')) return '/vocab/' + h.slice(6);
  if (h.startsWith('lesson-')) return '/lessons/' + h.slice(7);
  return null;
}

export function AppLayout() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const to = legacyHashToPath(hash);
    if (to) navigate(to, { replace: true });
  }, [hash, navigate]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      <IconSprite />
      <Sidebar />
      <main>
        <Suspense fallback={<div className="center-msg">Đang tải…</div>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}

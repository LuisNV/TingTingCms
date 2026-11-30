import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useUnsavedChangesStore } from '@/shared/state/unsavedChangesStore';
import { initialsOf } from '../../domain/entities/User';
import { useCurrentUser, useLogoutMutation } from '../queries/authQueries';

/** ViewModel khối tài khoản ở thanh bên: menu, hộp xác nhận, đăng xuất. */
export function useAccountMenuViewModel() {
  const user = useCurrentUser();
  const unsaved = useUnsavedChangesStore((s) => s.current);
  const logout = useLogoutMutation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return {
    user,
    initials: user ? initialsOf(user.name) : '',
    menuOpen,
    toggleMenu: () => setMenuOpen((o) => !o),
    closeMenu: () => setMenuOpen(false),
    confirmOpen,
    unsavedLabel: unsaved?.label ?? null,
    isLoggingOut: logout.isPending,
    askLogout: () => {
      setMenuOpen(false);
      setConfirmOpen(true);
    },
    cancelLogout: () => setConfirmOpen(false),
    confirmLogout: async () => {
      await logout.mutateAsync().catch(() => undefined);
      setConfirmOpen(false);
      useUnsavedChangesStore.getState().set(null);
      navigate('/login', { replace: true });
      toast('Đã đăng xuất');
    },
    stayAndSaveDraft: async () => {
      setConfirmOpen(false);
      await unsaved?.saveDraft();
    },
    comingSoon: (what: string) => {
      setMenuOpen(false);
      toast(`${what} đang được làm, sẽ có trong bản sau.`);
    },
  };
}

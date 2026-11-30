import { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { useAccountMenuViewModel } from '../viewmodels/useAccountMenuViewModel';
import { LogoutDialog, LogoutIcon } from './LogoutDialog';
import '../auth.css';

/** Khối tài khoản cuối thanh bên + menu (Hồ sơ, Đổi mật khẩu, Đăng xuất). */
export function AccountMenu() {
  const vm = useAccountMenuViewModel();
  const rootRef = useRef<HTMLDivElement>(null);

  // Đóng menu khi bấm ra ngoài hoặc nhấn Esc.
  useEffect(() => {
    if (!vm.menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) vm.closeMenu();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && vm.closeMenu();
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [vm.menuOpen, vm]);

  if (!vm.user) return null;

  return (
    <div className="account" ref={rootRef}>
      {vm.menuOpen && (
        <div className="account-menu" role="menu" aria-label="Tài khoản">
          <button type="button" role="menuitem" onClick={() => vm.comingSoon('Hồ sơ của tôi')}>Hồ sơ của tôi</button>
          <button type="button" role="menuitem" onClick={() => vm.comingSoon('Đổi mật khẩu')}>Đổi mật khẩu</button>
          <hr />
          <button type="button" role="menuitem" className="danger" onClick={vm.askLogout}>
            <LogoutIcon size={18} />Đăng xuất
          </button>
        </div>
      )}
      <button
        type="button"
        className={clsx('account-btn', vm.menuOpen && 'open')}
        aria-haspopup="menu"
        aria-expanded={vm.menuOpen}
        aria-label={`Tài khoản: ${vm.user.name}`}
        onClick={vm.toggleMenu}
      >
        <span className="avatar" aria-hidden="true">{vm.initials}</span>
        <span className="who">
          <b>{vm.user.name}</b>
          <small>{vm.user.email}</small>
        </span>
        <svg className="chev" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 10l4-4 4 4" />
        </svg>
      </button>
      <LogoutDialog
        open={vm.confirmOpen}
        unsavedLabel={vm.unsavedLabel}
        busy={vm.isLoggingOut}
        onConfirm={vm.confirmLogout}
        onCancel={vm.cancelLogout}
        onStayAndSave={vm.stayAndSaveDraft}
      />
    </div>
  );
}

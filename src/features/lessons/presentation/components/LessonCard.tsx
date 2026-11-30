import { useEffect, useRef, useState } from 'react';
import '../lessons.css';
import { Link, useNavigate } from 'react-router';
import { Icon, StatusTag } from '@/shared/ui';
import { COVER_GRADIENTS, HSK_BADGE_COLOR, type Lesson } from '../../domain/entities/Lesson';
import type { DeleteLessonViewModel } from '../viewmodels/useDeleteLessonViewModel';
import { TrashIcon } from './DeleteLessonDialog';

export function LessonCard({ lesson: l, del }: { lesson: Lesson; del: DeleteLessonViewModel }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const perm = del.permission(l);

  // Đóng menu khi bấm ra ngoài hoặc nhấn Esc.
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  return (
    <div className="vcard">
      <Link className="vcard-link" to={`/lessons/${l.id}`}>
        <span className="thumb" style={{ background: COVER_GRADIENTS[l.gradient] }}>
          <span className="zh" lang="zh-CN">{l.cover}</span>
          <span className="badge tl"><Icon name="head" />{l.status === 'live' ? l.listens : 'Chưa đăng'}</span>
          <span className="badge tr" style={{ color: HSK_BADGE_COLOR[l.hsk] }}>HSK {l.hsk}</span>
          <span className="badge br"><Icon name="clock" />{l.duration || '--:--'}</span>
        </span>
        <b>{l.title}</b>
      </Link>
      <div className="vcard-foot" ref={ref}>
        <span className="meta">
          <StatusTag status={l.status} />
          <span>· {l.sentenceCount ?? l.sentences.length} câu</span>
          {l.source === 'youtube' && <span>· YouTube</span>}
        </span>
        <button
          type="button"
          className="card-more"
          aria-label={`Thao tác với bài “${l.title}”`}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <circle cx="4" cy="10" r="1.8" /><circle cx="10" cy="10" r="1.8" /><circle cx="16" cy="10" r="1.8" />
          </svg>
        </button>
        {open && (
          <div className="card-menu" role="menu" aria-label="Thao tác">
            <button type="button" role="menuitem" onClick={() => navigate(`/lessons/${l.id}`)}>Sửa bài</button>
            {l.status === 'live' && (
              <button type="button" role="menuitem" onClick={() => { setOpen(false); del.unpublish(l); }}>Chuyển về bản nháp</button>
            )}
            <hr />
            {perm.allowed ? (
              <button type="button" role="menuitem" className="danger" onClick={() => { setOpen(false); del.open(l); }}>
                <TrashIcon />Xóa bài nghe…
              </button>
            ) : (
              <button type="button" role="menuitem" className="disabled" aria-disabled="true" disabled>
                <span>Xóa bài nghe</span>
                <small>{perm.reason}</small>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

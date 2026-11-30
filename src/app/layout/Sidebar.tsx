import { NavLink } from 'react-router';
import { useLessonCount } from '@/features/lessons';
import { useVocabCount } from '@/features/vocab';
import { Icon } from '@/shared/ui';

export function Sidebar() {
  const vocabCount = useVocabCount();
  const lessonCount = useLessonCount();
  return (
    <aside className="side">
      <div className="brand">
        <div className="mark" aria-hidden="true">听</div>
        <div>
          <b>TingTing CMS</b>
          <small>Quản lý nội dung app</small>
        </div>
      </div>
      <nav className="nav" aria-label="Mục quản lý">
        <div className="nav-label">Nội dung</div>
        <NavLink to="/vocab"><Icon name="book" />Từ vựng<span className="count">{vocabCount}</span></NavLink>
        <NavLink to="/lessons"><Icon name="video" />Bài nghe<span className="count">{lessonCount}</span></NavLink>
      </nav>
      <p className="side-foot">Dữ liệu lưu trong trình duyệt (localStorage). Đặt VITE_API_URL để dùng API thật.</p>
    </aside>
  );
}

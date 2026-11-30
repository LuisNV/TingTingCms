import { Link } from 'react-router';
import { ChipGroup, Icon, PageHeader, SearchBox } from '@/shared/ui';
import { DeleteLessonDialog } from '../components/DeleteLessonDialog';
import { LessonCard } from '../components/LessonCard';
import { useDeleteLessonViewModel } from '../viewmodels/useDeleteLessonViewModel';
import { useLessonListViewModel } from '../viewmodels/useLessonListViewModel';

export default function LessonListPage() {
  const vm = useLessonListViewModel();
  const del = useDeleteLessonViewModel();
  return (
    <section className="page">
      <PageHeader
        title="Bài nghe"
        subtitle="Video ngắn chia thành từng câu để người học nghe và chép lại."
        actions={<Link className="btn primary" to="/lessons/new"><Icon name="plus" />Thêm bài nghe</Link>}
      />
      <div className="toolbar">
        <SearchBox value={vm.query} onChange={vm.setQuery} placeholder="Tìm tên bài hoặc câu" />
        <ChipGroup ariaLabel="Lọc theo cấp" options={vm.filterOptions} value={vm.hsk} onChange={vm.setHsk} />
      </div>
      {vm.isLoading ? (
        <div className="box center-msg">Đang tải…</div>
      ) : vm.error ? (
        <div className="box center-msg">{vm.error}</div>
      ) : vm.groups.length ? (
        <div className="groups">
          {vm.groups.map((g) => (
            <div className="group" key={g.topic}>
              <div className="group-head"><h2>{g.topic}</h2><span>{g.lessons.length} video</span></div>
              <div className="cards">{g.lessons.map((l) => <LessonCard key={l.id} lesson={l} del={del} />)}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="box empty">Không có bài nghe nào khớp. <Link to="/lessons/new">Thêm bài nghe</Link></div>
      )}
      <DeleteLessonDialog vm={del} />
    </section>
  );
}

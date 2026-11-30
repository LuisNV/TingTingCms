import { Link } from 'react-router';
import { ChipGroup, Icon, PageHeader, SearchBox } from '@/shared/ui';
import { VocabTable } from '../components/VocabTable';
import { useVocabListViewModel } from '../viewmodels/useVocabListViewModel';

/** View: chỉ hiển thị, mọi logic nằm trong ViewModel. */
export default function VocabListPage() {
  const vm = useVocabListViewModel();
  return (
    <section className="page">
      <PageHeader
        title="Từ vựng"
        subtitle="Từ hiển thị trong mục Từ vựng HSK, thẻ ghi nhớ và bài kiểm tra."
        actions={
          <Link className="btn primary" to="/vocab/new">
            <Icon name="plus" />Thêm từ mới
          </Link>
        }
      />
      <div className="toolbar">
        <SearchBox value={vm.query} onChange={vm.setQuery} placeholder="Tìm chữ Hán, pinyin hoặc nghĩa" />
        <ChipGroup ariaLabel="Lọc theo cấp" options={vm.filterOptions} value={vm.hsk} onChange={vm.setHsk} />
      </div>
      {vm.isLoading ? (
        <div className="box center-msg">Đang tải…</div>
      ) : vm.error ? (
        <div className="box center-msg">{vm.error}</div>
      ) : (
        <VocabTable rows={vm.rows} onOpen={vm.openWord} />
      )}
    </section>
  );
}

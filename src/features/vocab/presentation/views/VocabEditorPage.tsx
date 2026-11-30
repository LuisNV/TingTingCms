import { apiErrorMessage } from '@/shared/data/apiResponse';
import { useParams } from 'react-router';
import { ActionBar, BackLink, PageHeader, PhonePreview } from '@/shared/ui';
import type { Vocab } from '../../domain/entities/Vocab';
import { ChietTuSection } from '../components/ChietTuSection';
import { ExamplesSection } from '../components/ExamplesSection';
import { HanVietSection } from '../components/HanVietSection';
import { VocabPhonePreview } from '../components/VocabPhonePreview';
import { WordInfoSection } from '../components/WordInfoSection';
import { useVocabSourceQuery } from '../queries/vocabQueries';
import { useVocabFilterStore } from '../store/vocabFilterStore';
import { useVocabEditorViewModel } from '../viewmodels/useVocabEditorViewModel';

function VocabEditor({ initial, isNew }: { initial: Vocab; isNew: boolean }) {
  const vm = useVocabEditorViewModel(initial, isNew);
  return (
    <>
      <PageHeader title={vm.title} subtitle="Điền đến đâu, khung bên phải hiện đúng như màn hình Chi tiết từ trong app." />
      <div className="editor">
        <form className="form" noValidate onSubmit={vm.publish}>
          <WordInfoSection vm={vm} />
          <HanVietSection vm={vm} />
          <ChietTuSection vm={vm} />
          <ExamplesSection vm={vm} />
          <ActionBar message={vm.message} isError={vm.isError} busy={vm.isSaving} onDraft={vm.saveDraft} draftLabel={vm.draftLabel} />
        </form>
        <PhonePreview note="Cuộn trong khung để xem hết màn hình.">
          <VocabPhonePreview v={vm.preview} />
        </PhonePreview>
      </div>
    </>
  );
}

/** Trang soạn: tải dữ liệu nguồn rồi mới dựng form (form luôn có giá trị ban đầu đầy đủ). */
export default function VocabEditorPage() {
  const { id } = useParams();
  const filterHsk = useVocabFilterStore((s) => s.hsk);
  const { data, isPending, error } = useVocabSourceQuery(id, filterHsk === 'all' ? 1 : filterHsk);

  return (
    <section className="page">
      <BackLink to="/vocab">Từ vựng</BackLink>
      {isPending ? (
        <div className="center-msg">Đang tải…</div>
      ) : error ? (
        <div className="center-msg">{apiErrorMessage(error, 'Không tải được dữ liệu.')}</div>
      ) : !data ? (
        <div className="center-msg">Không tìm thấy từ này.</div>
      ) : (
        <VocabEditor key={data.id} initial={data} isNew={!id} />
      )}
    </section>
  );
}

import { useNavigate, useParams } from 'react-router';
import { useUnsavedChangesStore } from '@/shared/state/unsavedChangesStore';
import { features } from '@/shared/config/features';
import { ActionBar, BackLink, PageHeader, PhonePreview } from '@/shared/ui';
import type { Lesson } from '../../domain/entities/Lesson';
import { ClipSection } from '../components/ClipSection';
import { DeleteLessonDialog } from '../components/DeleteLessonDialog';
import { LessonDangerZone } from '../components/LessonDangerZone';
import { useDeleteLessonViewModel } from '../viewmodels/useDeleteLessonViewModel';
import { LessonInfoSection } from '../components/LessonInfoSection';
import { LessonPhonePreview } from '../components/LessonPhonePreview';
import { SentencesSection } from '../components/SentencesSection';
import { VideoSection } from '../components/VideoSection';
import { useLessonSourceQuery } from '../queries/lessonQueries';
import { useLessonFilterStore } from '../store/lessonFilterStore';
import { useLessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';

function LessonEditor({ initial, isNew }: { initial: Lesson; isNew: boolean }) {
  const vm = useLessonEditorViewModel(initial, isNew);
  const navigate = useNavigate();
  const del = useDeleteLessonViewModel(() => {
    useUnsavedChangesStore.getState().set(null);
    navigate('/lessons');
  });
  return (
    <>
      <PageHeader title={vm.title} subtitle={`Dán link YouTube${features.lessonFileUpload ? ' hoặc tải video, âm thanh lên' : ''} → chọn đoạn → nhập câu → nghe thử → lưu nháp.`} />
      <div className="editor">
        <form className="form" noValidate onSubmit={vm.publish}>
          <LessonInfoSection vm={vm} />
          <VideoSection vm={vm} />
          {vm.isYouTube && <ClipSection vm={vm} />}
          <SentencesSection vm={vm} />
          {!isNew && <LessonDangerZone lesson={initial} del={del} onUnpublish={vm.unpublish} />}
          <ActionBar message={vm.message} isError={vm.isError} busy={vm.isSaving} onDraft={vm.saveDraft} />
        </form>
        <PhonePreview note="Màn hình Video & danh sách câu, như người học sẽ thấy.">
          <LessonPhonePreview l={vm.preview} />
        </PhonePreview>
        <DeleteLessonDialog vm={del} />
      </div>
    </>
  );
}

export default function LessonEditorPage() {
  const { id } = useParams();
  const filterHsk = useLessonFilterStore((s) => s.hsk);
  const { data, isPending, error } = useLessonSourceQuery(id, filterHsk === 'all' ? 1 : filterHsk);

  return (
    <section className="page">
      <BackLink to="/lessons">Bài nghe</BackLink>
      {isPending ? (
        <div className="center-msg">Đang tải…</div>
      ) : error ? (
        <div className="center-msg">Không tải được dữ liệu.</div>
      ) : !data ? (
        <div className="center-msg">Không tìm thấy bài nghe này.</div>
      ) : (
        <LessonEditor key={data.id} initial={data} isNew={!id} />
      )}
    </section>
  );
}

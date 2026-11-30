import { Field, Section, UploadBox } from '@/shared/ui';
import { DICTATION_LEVELS } from '../../domain/entities/Lesson';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';

export function VideoSection({ vm }: { vm: LessonEditorViewModel }) {
  const { register } = vm.form;
  return (
    <Section title="Video">
      <div className="card">
        <UploadBox icon="up" accept="video/*" fileName={vm.preview.video} placeholder="Chọn video bài nghe" meta={vm.videoMeta} onFile={vm.onVideoFile} />
        <div className="grid2">
          <Field label="Thời lượng" htmlFor="l-dur" hint="Tự điền khi chọn video.">
            <input id="l-dur" className="input tnum" placeholder="01:05" style={{ maxWidth: 140 }} {...register('duration')} />
          </Field>
          <Field label="Mức nghe chép mặc định" htmlFor="l-level">
            <select id="l-level" className="input" {...register('level')}>
              {DICTATION_LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </Field>
        </div>
      </div>
    </Section>
  );
}

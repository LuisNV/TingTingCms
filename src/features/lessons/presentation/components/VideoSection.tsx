import clsx from 'clsx';
import { Field, Section, UploadBox } from '@/shared/ui';
import { DICTATION_LEVELS, type VideoSource } from '../../domain/entities/Lesson';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';
import { YouTubeSource } from './YouTubeSource';
import '../lessons.css';

const TABS: { value: VideoSource; label: string }[] = [
  { value: 'file', label: 'Tải tệp lên' },
  { value: 'youtube', label: 'Dán link YouTube' },
];

export function VideoSection({ vm }: { vm: LessonEditorViewModel }) {
  const { register } = vm.form;
  return (
    <Section title="Video">
      <div className="card">
        <div className="seg-tabs" role="tablist" aria-label="Nguồn video">
          {TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={vm.preview.source === t.value}
              onClick={() => vm.setSource(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {vm.isYouTube ? (
          <YouTubeSource vm={vm} />
        ) : (
          <>
            <UploadBox icon="up" accept="video/*" fileName={vm.preview.video} placeholder="Chọn video bài nghe" meta={vm.videoMeta} onFile={vm.onVideoFile} />
            <Field label="Thời lượng" htmlFor="l-dur" hint="Tự điền khi chọn video.">
              <input id="l-dur" className={clsx('input tnum')} placeholder="01:05" style={{ maxWidth: 140 }} {...register('duration')} />
            </Field>
          </>
        )}

        <Field label="Mức nghe chép mặc định" htmlFor="l-level">
          <select id="l-level" className="input" style={{ maxWidth: 320 }} {...register('level')}>
            {DICTATION_LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </Field>
      </div>
    </Section>
  );
}

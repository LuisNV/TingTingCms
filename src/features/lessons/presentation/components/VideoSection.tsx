import clsx from 'clsx';
import { features } from '@/shared/config/features';
import { Field, Section, UploadBox } from '@/shared/ui';
import { isAudioFile } from '@/shared/lib/media';
import { DICTATION_LEVELS, UPLOAD_ACCEPT, type VideoSource } from '../../domain/entities/Lesson';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';
import { TranscriptBar } from './TranscriptBar';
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
          {TABS.map((t) => {
            const soon = t.value === 'file' && !features.lessonFileUpload;
            return (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={vm.preview.source === t.value}
                aria-disabled={soon}
                disabled={soon}
                title={soon ? 'Tải tệp lên đang được phát triển' : undefined}
                onClick={() => vm.setSource(t.value)}
              >
                {t.label}
                {soon && <span className="soon">Đang phát triển</span>}
              </button>
            );
          })}
        </div>

        {vm.isYouTube ? (
          <YouTubeSource vm={vm} />
        ) : !features.lessonFileUpload ? (
          // Bài cũ dùng tệp đã tải lên trước đây: giữ nguyên, chưa cho thay tệp.
          <>
            <p className="note">
              Bài này dùng video tải lên trước đây{vm.preview.video ? <> (<b>{vm.preview.video}</b>)</> : null}. Tải tệp lên đang được phát triển nên chưa thay được tệp.
              Muốn dùng video khác, chọn <b>Dán link YouTube</b>.
            </p>
            <Field label="Thời lượng" htmlFor="l-dur">
              <input id="l-dur" className="input tnum" placeholder="01:05" style={{ maxWidth: 140 }} {...register('duration')} />
            </Field>
          </>
        ) : (
          <>
            <UploadBox
              icon={vm.preview.video && isAudioFile({ name: vm.preview.video }) ? 'spk' : 'up'}
              accept={UPLOAD_ACCEPT}
              fileName={vm.preview.video.startsWith('/api/v1/lessons/') ? 'Tệp đã lưu' : vm.preview.video}
              placeholder="Chọn video hoặc tệp âm thanh"
              meta={vm.videoMeta}
              onFile={vm.onVideoFile}
            />
            {vm.filePlayback.url ? (
              vm.filePlayback.isVideo ? (
                <video ref={vm.filePlayback.mediaRef} className="file-player video" src={vm.filePlayback.url} controls preload="metadata" />
              ) : (
                <audio ref={vm.filePlayback.mediaRef} className="file-player" src={vm.filePlayback.url} controls preload="metadata" />
              )
            ) : (
              vm.preview.video && (
                <p className="note" style={{ margin: 0 }}>{vm.storedMediaLoading ? 'Đang tải tệp…'
                  : vm.storedMediaError ? 'Không tải được tệp đã lưu.'
                    : 'Chọn lại tệp để nghe thử hoặc tạo transcript.'}</p>
              )
            )}
            {(vm.preview.video || vm.transcript.result) && <TranscriptBar vm={vm} />}
            <Field label="Thời lượng" htmlFor="l-dur" hint="Tự điền khi chọn tệp.">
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

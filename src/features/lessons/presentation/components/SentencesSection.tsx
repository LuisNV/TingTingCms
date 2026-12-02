import clsx from 'clsx';
import { Controller } from 'react-hook-form';
import { Icon, PinyinInput, Section } from '@/shared/ui';
import type { LessonEditorViewModel } from '../viewmodels/useLessonEditorViewModel';
import { JsonPanel, PastePanel } from './SentenceBulkTools';
import { TimeInput } from './TimeInput';
import '../lessons.css';

export function SentencesSection({ vm }: { vm: LessonEditorViewModel }) {
  const { register, control } = vm.form;
  const { fields } = vm.sentences;
  // Có trình phát (YouTube, hoặc tệp vừa chọn) → hiện nút nghe thử, Lấy mốc.
  const pb = vm.playback.available ? vm.playback : null;

  return (
    <Section title="Các câu" extra={`${vm.sentenceCount} câu`}>
      <div className="card flush">
        {fields.length > 0 && (
          <div className={clsx('sent-head', pb && 'yt')} aria-hidden="true">
            <span /><span>Bắt đầu</span><span>Kết thúc</span><span>Câu · pinyin · nghĩa</span>{pb && <span />}<span />
          </div>
        )}
        <div className="sent-rows">
          {fields.length ? (
            fields.map((f, i) => {
              const playing = pb?.playingIndex === i;
              const row = vm.preview.sentences?.[i];
              return (
                <div className={clsx('sent', pb && 'yt', playing && 'playing')} key={f.key}>
                  <span className="idx">{i + 1}</span>
                  {(['start', 'end'] as const).map((k) => (
                    <div className="t-col" key={k}>
                      <Controller
                        control={control}
                        name={`sentences.${i}.${k}`}
                        render={({ field }) => (
                          <TimeInput
                            ref={field.ref}
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            invalid={vm.badTime(i, k)}
                            title={k === 'start' ? 'Bắt đầu' : 'Kết thúc'}
                            label={`${k === 'start' ? 'Bắt đầu' : 'Kết thúc'} câu ${i + 1}`}
                          />
                        )}
                      />
                      {pb?.ytTime && k === 'start' && <small>YouTube {pb.ytTime(row?.start)}</small>}
                      {pb && k === 'end' && (
                        <button type="button" className="mark-btn" disabled={!pb.playerReady} onClick={() => pb.markSentenceEnd(i)}>
                          Lấy mốc
                        </button>
                      )}
                    </div>
                  ))}
                  <div className="ex-f">
                    <input className="input hz-in" lang="zh-CN" placeholder="Câu bằng chữ Hán" aria-label={`Chữ Hán câu ${i + 1}`} {...register(`sentences.${i}.zh`)} />
                    <div className="grid2">
                      <Controller
                        control={control}
                        name={`sentences.${i}.py`}
                        render={({ field }) => <PinyinInput className="input py" placeholder="Pinyin" aria-label={`Pinyin câu ${i + 1}`} {...field} />}
                      />
                      <input className="input" placeholder="Nghĩa tiếng Việt" aria-label={`Nghĩa câu ${i + 1}`} {...register(`sentences.${i}.vi`)} />
                    </div>
                  </div>
                  {pb && (
                    <button
                      type="button"
                      className="play-btn"
                      aria-pressed={playing}
                      aria-label={playing ? `Dừng câu ${i + 1}` : `Nghe câu ${i + 1}`}
                      title={playing ? 'Dừng' : 'Nghe câu này'}
                      disabled={!pb.playerReady || row?.start == null}
                      onClick={() => pb.playSentence(i)}
                    >
                      <Icon name="spk" width={16} height={16} />
                    </button>
                  )}
                  <button type="button" className="icon-btn" aria-label={`Xoá câu ${i + 1}`} onClick={() => vm.removeSentence(i)}>
                    <Icon name="x" />
                  </button>
                </div>
              );
            })
          ) : (
            <div className="list-empty">Chưa có câu nào.</div>
          )}
        </div>
        <div className="add-row">
          {pb ? (
            <button className="btn text sm" type="button" onClick={pb.addSentenceAtNow} disabled={!pb.playerReady}>
              <Icon name="plus" />Thêm câu tại mốc hiện tại
            </button>
          ) : (
            <button className="btn text sm" type="button" onClick={vm.addSentence}><Icon name="plus" />Thêm câu</button>
          )}
          <button className="btn text sm" type="button" aria-expanded={vm.panel === 'paste'} onClick={() => vm.togglePanel('paste')}>
            {vm.isYouTube ? 'Dán transcript / tệp .srt .vtt' : 'Nhập tệp .srt .vtt / JSON'}
          </button>
          <button className="btn text sm" type="button" aria-expanded={vm.panel === 'json'} onClick={() => vm.togglePanel('json')}>Xem JSON</button>
        </div>
        {vm.panel === 'paste' && <PastePanel key={vm.panelKey} vm={vm} />}
        {vm.panel === 'json' && <JsonPanel vm={vm} />}
      </div>
      {vm.timingMessage && <span className="err-msg" style={{ paddingLeft: 4 }}>{vm.timingMessage}</span>}
      {pb && (
        <span className="hint" style={{ paddingLeft: 4 }}>
          {vm.isYouTube
            ? 'Bấm loa để nghe đúng câu đó: trình phát nhảy tới mốc trên YouTube và dừng ở điểm kết thúc.'
            : 'Bấm loa để nghe đúng câu đó trong tệp; tự dừng ở điểm kết thúc. Lấy mốc theo vị trí đang phát.'}
        </span>
      )}
    </Section>
  );
}

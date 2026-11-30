import { Fragment } from 'react';
import { hanChars } from '@/shared/lib/han';
import { BoldText, Icon } from '@/shared/ui';
import { LEVEL_TOTAL, type CharInfo, type Vocab } from '../../domain/entities/Vocab';

/** Tô đậm từ đang soạn trong câu ví dụ. */
function Highlight({ text, word }: { text: string; word: string }) {
  if (!word) return <>{text}</>;
  const parts = text.split(word);
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {i > 0 && <b style={{ color: 'var(--accent)', fontWeight: 700 }}>{word}</b>}
          {p}
        </Fragment>
      ))}
    </>
  );
}

/** Màn hình "Chi tiết từ" trong app, vẽ theo dữ liệu đang nhập. */
export function VocabPhonePreview({ v }: { v: Vocab }) {
  const hz = v.hz?.trim() ?? '';
  const byChar = new Map<string, CharInfo>((v.chars ?? []).map((c) => [c.char, c]));
  const cs = hanChars(hz).filter((c) => byChar.has(c));
  const hvRead = cs.map((c) => byChar.get(c)!.hv).filter(Boolean).join(' ').toUpperCase();
  const ctChars = cs.filter((c) => {
    const x = byChar.get(c)!;
    return (x.parts ?? []).some((p) => p.c) || x.memo;
  });
  const exs = (v.examples ?? []).filter((x) => x.zh?.trim());

  return (
    <>
      <div className="p-nav">
        <Icon name="back" width={12} height={20} />
        <span>HSK {v.hsk} · {v.ord || '?'}/{LEVEL_TOTAL[v.hsk]}</span>
        <Icon name="mark" width={18} height={20} style={{ color: 'var(--fg)' }} />
      </div>

      <div style={{ padding: '10px 20px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <span lang="zh-CN" className={`hz ${hz ? '' : 'ph'}`} style={{ marginTop: 12, fontSize: 76, lineHeight: '88px', fontWeight: 500 }}>
          {hz || '汉字'}
        </span>
        <div style={{ marginTop: 2, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className={v.py ? '' : 'ph'} style={{ fontSize: 24, fontWeight: 500, color: 'var(--accent)' }}>{v.py || 'pīnyīn'}</span>
          <span className="p-spk"><Icon name="spk" width={20} height={20} /></span>
        </div>
        <span className={v.vi ? '' : 'ph'} style={{ marginTop: 8, fontSize: 22, fontWeight: 700 }}>{v.vi || 'nghĩa tiếng Việt'}</span>
        <span style={{ marginTop: 2, fontSize: 15, color: 'var(--muted)' }}>{v.pos}{v.note ? ' · ' + v.note : ''}</span>
      </div>

      {cs.some((c) => byChar.get(c)!.hv) && (
        <div className="p-sec">
          <h3>Hán Việt</h3>
          <div className="p-box" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: '.4px', color: 'var(--accent)' }}>{hvRead}</span>
              {v.hvg && <span style={{ fontSize: 13, color: 'var(--muted)' }}>{v.hvg}</span>}
            </div>
            <div style={{ display: 'flex', gap: '6px 18px', flexWrap: 'wrap', fontSize: 15 }}>
              {cs.map((c) => (
                <span key={c} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span lang="zh-CN" className="hz" style={{ fontSize: 20 }}>{c}</span>
                  <b style={{ fontWeight: 600 }}>{byChar.get(c)!.hv}</b>
                  <span style={{ color: 'var(--muted)' }}>{byChar.get(c)!.mean}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {ctChars.length > 0 && (
        <div className="p-sec">
          <h3>Chiết tự</h3>
          <div className="p-box">
            {ctChars.map((c) => {
              const x = byChar.get(c)!;
              return (
                <div key={c} className="p-row" style={{ padding: '12px 14px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, flex: 'none' }}>
                    <span className="cbox" lang="zh-CN">{c}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}>{x.hv}</span>
                  </span>
                  <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
                    <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                      {x.parts.filter((p) => p.c).map((p, j) => (
                        <Fragment key={j}>
                          {j > 0 && <span style={{ color: 'var(--faint)', fontWeight: 600 }}>+</span>}
                          <span className="p-chip">
                            <span className="c" lang="zh-CN">{p.c}</span>
                            <b style={{ fontWeight: 600 }}>{p.name}</b>
                            <span style={{ color: 'var(--muted)' }}>{p.mean}</span>
                          </span>
                        </Fragment>
                      ))}
                    </span>
                    {x.memo && <span style={{ fontSize: 15, lineHeight: '20px' }}><BoldText text={x.memo} /></span>}
                  </span>
                </div>
              );
            })}
          </div>
          <p style={{ margin: 0, padding: '0 4px', fontSize: 13, lineHeight: '18px', color: 'var(--muted)' }}>
            Cách nhớ theo bộ thủ, không phải nguồn gốc chữ chính xác tuyệt đối.
          </p>
        </div>
      )}

      {exs.length > 0 && (
        <div className="p-sec">
          <h3>Ví dụ</h3>
          <div className="p-box">
            {exs.map((x, i) => (
              <div key={i} className="p-row" style={{ padding: '12px 10px 12px 14px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <span lang="zh-CN" className="hz" style={{ fontSize: 20, lineHeight: '26px' }}><Highlight text={x.zh} word={hz} /></span>
                  {x.py && <span style={{ fontSize: 13, color: 'var(--muted)' }}>{x.py}</span>}
                  {x.vi && <span style={{ fontSize: 15 }}>{x.vi}</span>}
                  {x.note && <span style={{ fontSize: 13, color: 'var(--muted)' }}>{x.note}</span>}
                </span>
                <span className="p-spk-sm"><Icon name="spk" width={16} height={16} /></span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ padding: '24px 16px 34px', display: 'grid', gridTemplateColumns: '52px 1fr 52px', gap: 10, alignItems: 'center' }}>
        <span className="p-round" style={{ color: '#C7C7CC' }}><Icon name="back" width={10} height={16} /></span>
        <span className="p-btn"><Icon name="check" width={18} height={18} />Đánh dấu đã thuộc</span>
        <span className="p-round"><Icon name="back" width={10} height={16} style={{ transform: 'scaleX(-1)' }} /></span>
      </div>
    </>
  );
}

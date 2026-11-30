import { Icon } from '@/shared/ui';
import { toTimecode } from '@/shared/lib/time';
import { COVER_GRADIENTS, type Lesson } from '../../domain/entities/Lesson';

/** Màn hình "Video & danh sách câu" trong app. */
export function LessonPhonePreview({ l }: { l: Lesson }) {
  const rows = (l.sentences ?? []).filter((s) => s.zh?.trim());
  return (
    <>
      <div className="p-nav" style={{ gridTemplateColumns: '44px 1fr' }}>
        <Icon name="back" width={12} height={20} />
      </div>

      <div style={{ margin: '0 16px', position: 'relative', height: 200, borderRadius: 20, overflow: 'hidden', background: COVER_GRADIENTS[l.gradient], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span lang="zh-CN" className="hz" style={{ fontSize: 44, fontWeight: 700, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,.2)', opacity: l.cover ? 1 : 0.5 }}>
          {l.cover || '标题'}
        </span>
        <span style={{ position: 'absolute', width: 60, height: 60, borderRadius: 30, background: 'rgba(255,255,255,.92)', color: '#2563EB', display: 'grid', placeItems: 'center', boxShadow: '0 6px 20px rgba(0,0,0,.2)' }}>
          <Icon name="play" width={20} height={22} />
        </span>
        <span className="p-pill" style={{ position: 'absolute', bottom: 10, right: 10, background: 'rgba(0,0,0,.55)', color: '#fff', fontSize: 11 }}>
          {l.duration || '--:--'}
        </span>
      </div>

      <div style={{ padding: '14px 20px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <span className="p-pill" style={{ background: `var(--h${l.hsk}-bg)`, color: `var(--h${l.hsk})` }}>HSK {l.hsk}</span>
          <span className="p-pill" style={{ border: '1px solid var(--line-strong)', color: '#3C3C43', fontWeight: 600 }}>{l.topic}</span>
        </div>
        <h1 className={l.title ? '' : 'ph'} style={{ margin: 0, fontSize: 24, lineHeight: '30px', fontWeight: 700 }}>{l.title || 'Tên bài nghe'}</h1>
        <span style={{ fontSize: 14, color: 'var(--muted)' }}>
          {rows.length} câu · {l.status === 'live' ? `${l.listens} lượt nghe` : 'chưa có lượt nghe'}
        </span>
      </div>

      <div style={{ padding: '14px 16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h3 style={{ margin: 0, paddingLeft: 4, fontSize: 13, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase' }}>Các câu</h3>
        <span style={{ fontSize: 13, color: 'var(--muted)' }}>Chạm câu để chép</span>
      </div>
      <div style={{ padding: '8px 16px 0' }}>
        <div className="p-box">
          {rows.length ? (
            rows.map((s, i) => (
              <div key={s.id ?? i} className="p-row" style={{ minHeight: 54, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="p-idx">{i + 1}</span>
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                  <span lang="zh-CN" className="hz" style={{ fontSize: 17, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.zh}</span>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{s.start != null ? toTimecode(s.start) : '--:--'}</span>
                </span>
              </div>
            ))
          ) : (
            <div style={{ padding: 22, textAlign: 'center', color: 'var(--faint)', fontSize: 14 }}>Các câu bạn nhập sẽ hiện ở đây</div>
          )}
        </div>
      </div>
      <div style={{ padding: '20px 16px 34px' }}>
        <span className="p-btn"><Icon name="pen" width={18} height={18} />Bắt đầu chép</span>
      </div>
    </>
  );
}

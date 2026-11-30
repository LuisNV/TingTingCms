import { Link } from 'react-router';
import { Icon, StatusTag } from '@/shared/ui';
import { COVER_GRADIENTS, HSK_BADGE_COLOR, type Lesson } from '../../domain/entities/Lesson';

export function LessonCard({ lesson: l }: { lesson: Lesson }) {
  return (
    <Link className="vcard" to={`/lessons/${l.id}`}>
      <span className="thumb" style={{ background: COVER_GRADIENTS[l.gradient] }}>
        <span className="zh" lang="zh-CN">{l.cover}</span>
        <span className="badge tl"><Icon name="head" />{l.status === 'live' ? l.listens : 'Chưa đăng'}</span>
        <span className="badge tr" style={{ color: HSK_BADGE_COLOR[l.hsk] }}>HSK {l.hsk}</span>
        <span className="badge br"><Icon name="clock" />{l.duration || '--:--'}</span>
      </span>
      <b>{l.title}</b>
      <span className="meta">
        <StatusTag status={l.status} />
        <span>· {l.sentenceCount ?? l.sentences.length} câu</span>
        {l.source === 'youtube' && <span>· YouTube</span>}
      </span>
    </Link>
  );
}

import type { HskLevel, PublishStatus } from '@/shared/domain/types';

export const HskTag = ({ level }: { level: HskLevel }) => <span className={`hsk l${level}`}>HSK {level}</span>;

export const StatusTag = ({ status }: { status: PublishStatus }) =>
  status === 'live' ? (
    <span className="status st-live"><i />Đã đăng</span>
  ) : (
    <span className="status st-draft"><i />Bản nháp</span>
  );

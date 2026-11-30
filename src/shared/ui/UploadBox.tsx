import clsx from 'clsx';
import { Icon, type IconName } from './Icon';

interface Props {
  icon: IconName;
  accept: string;
  fileName: string;
  placeholder: string;
  meta: string;
  onFile: (f: File) => void;
}

export function UploadBox({ icon, accept, fileName, placeholder, meta, onFile }: Props) {
  return (
    <label className={clsx('upload', fileName && 'has')}>
      <span className="ic"><Icon name={icon} /></span>
      <span className="txt">
        <b>{fileName || placeholder}</b>
        <small>{meta}</small>
      </span>
      <span className="btn sm">Chọn tệp</span>
      <input
        type="file"
        accept={accept}
        className="vh"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = '';
        }}
      />
    </label>
  );
}

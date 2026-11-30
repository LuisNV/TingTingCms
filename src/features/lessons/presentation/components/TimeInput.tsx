import { forwardRef, useEffect, useState } from 'react';
import clsx from 'clsx';
import { formatTime, round1, toClock, toSeconds } from '@/shared/lib/time';

interface Props {
  value: number | null;
  onChange: (v: number | null) => void;
  onBlur?: () => void;
  invalid?: boolean;
  label: string;
  title: string;
  id?: string;
  className?: string;
  /** Hiện dạng mốc video "04:20" thay vì "4:20.0" */
  clock?: boolean;
}

/** Ô thời điểm: gõ tự do ("2.5", "0:02.5", "1:05", "1:02:03"), chuẩn hoá khi rời ô. */
export const TimeInput = forwardRef<HTMLInputElement, Props>(function TimeInput(
  { value, onChange, onBlur, invalid, label, title, id, className = 'input t', clock },
  ref,
) {
  const fmt = (v: number | null) => (v == null ? '' : clock ? toClock(v) + (v % 1 ? (v % 1).toFixed(1).slice(1) : '') : formatTime(v));
  const [text, setText] = useState(fmt(value));
  const [badText, setBadText] = useState(false);

  useEffect(() => {
    setText(fmt(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <input
      ref={ref}
      id={id}
      className={clsx(className, (invalid || badText) && 'err')}
      value={text}
      placeholder={clock ? '00:00' : '0:00.0'}
      title={title}
      aria-label={label}
      inputMode="decimal"
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        const v = toSeconds(text);
        const next = v == null ? null : round1(v);
        setBadText(v == null && text.trim() !== '');
        setText(fmt(next));
        onChange(next);
        onBlur?.();
      }}
    />
  );
});

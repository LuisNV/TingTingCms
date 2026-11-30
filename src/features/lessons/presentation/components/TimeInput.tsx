import { forwardRef, useEffect, useState } from 'react';
import clsx from 'clsx';
import { formatTime, round1, toSeconds } from '@/shared/lib/time';

interface Props {
  value: number | null;
  onChange: (v: number | null) => void;
  onBlur?: () => void;
  invalid?: boolean;
  label: string;
  title: string;
}

/** Ô thời điểm: gõ tự do ("2.5", "0:02.5", "1:05"), chuẩn hoá khi rời ô. */
export const TimeInput = forwardRef<HTMLInputElement, Props>(function TimeInput({ value, onChange, onBlur, invalid, label, title }, ref) {
  const [text, setText] = useState(formatTime(value));
  const [badText, setBadText] = useState(false);

  useEffect(() => {
    setText(formatTime(value));
  }, [value]);

  return (
    <input
      ref={ref}
      className={clsx('input t', (invalid || badText) && 'err')}
      value={text}
      placeholder="0:00.0"
      title={title}
      aria-label={label}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        const v = toSeconds(text);
        const next = v == null ? null : round1(v);
        setBadText(v == null && text.trim() !== '');
        setText(formatTime(next));
        onChange(next);
        onBlur?.();
      }}
    />
  );
});

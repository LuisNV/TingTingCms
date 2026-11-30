import { forwardRef, type InputHTMLAttributes } from 'react';
import { hasToneNumber, numToTone } from '@/shared/lib/pinyin';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & {
  value: string;
  onChange: (v: string) => void;
};

/** Ô pinyin: gõ số thanh (ni3 hao3) tự đổi thành dấu thanh (nǐ hǎo). */
export const PinyinInput = forwardRef<HTMLInputElement, Props>(function PinyinInput({ value, onChange, ...rest }, ref) {
  return (
    <input
      ref={ref}
      {...rest}
      value={value ?? ''}
      autoComplete="off"
      onChange={(e) => {
        const v = e.target.value;
        onChange(hasToneNumber(v) ? numToTone(v) : v);
      }}
    />
  );
});

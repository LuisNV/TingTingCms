export interface ChipOption<V extends string | number> {
  value: V;
  label: string;
  count?: number;
}

interface Props<V extends string | number> {
  options: ChipOption<V>[];
  value: V;
  onChange: (v: V) => void;
  ariaLabel: string;
}

/** Nhóm chip chọn một (radiogroup). */
export function ChipGroup<V extends string | number>({ options, value, onChange, ariaLabel }: Props<V>) {
  return (
    <div className="chips" role="radiogroup" aria-label={ariaLabel}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          className="chip"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
          {o.count != null && <span className="n">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

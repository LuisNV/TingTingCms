import { useEffect, useRef, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { isHskLevel } from '@/shared/domain/types';
import { PARTS_OF_SPEECH, type CharInfo, type Example, type Vocab } from '../../domain/entities/Vocab';
import { AiSuggestError, type AiWordSuggestion } from '../../domain/entities/WordSuggestion';
import { useVocabModule } from '../../di/VocabModuleContext';

/** Các mục AI có thể điền. */
export type AiField = 'py' | 'vi' | 'pos' | 'hsk' | 'hanViet' | 'chars' | 'examples';
/** 'ai': đang là giá trị AI điền · 'edited': AI đã điền nhưng người dùng sửa lại. */
export type AiMark = 'ai' | 'edited' | null;

export const AI_FIELD_LABEL: Record<AiField, string> = {
  py: 'Pinyin', vi: 'Nghĩa tiếng Việt', pos: 'Từ loại', hsk: 'Cấp HSK', hanViet: 'Hán Việt', chars: 'Chiết tự', examples: 'Câu ví dụ',
};

type Phase =
  | { kind: 'idle' }
  | { kind: 'loading'; only?: AiField }
  | { kind: 'done'; filled: AiField[]; kept: AiField[] }
  | { kind: 'error'; message: string; hidden?: boolean };

type Snapshot = Partial<Record<AiField, string>>;

const charsKey = (chars: CharInfo[] = []) =>
  JSON.stringify(chars.map((c) => [c.char, c.hv, c.memo, (c.parts ?? []).filter((p) => p.c || p.name || p.mean).map((p) => [p.c, p.name, p.mean])]));

interface Options {
  form: UseFormReturn<Vocab>;
  hz: string;
  context?: { zh: string; vi?: string };
  hanViet: string;
  setHanViet: (s: string) => void;
  setHskNote: (s: string | undefined) => void;
  /** Câu ví dụ AI tạo; thay danh sách cũ do AI tạo, được chọn sẵn. */
  setAiExamples: (xs: Example[]) => void;
}

/**
 * ViewModel nút "Điền bằng AI" của hộp Thêm từ: gọi AI, điền vào form, đánh dấu ô do AI điền
 * và không ghi đè ô người dùng đã sửa tay (trừ khi bấm "Dùng bản AI").
 */
export function useAiFillViewModel({ form, hz, context, hanViet, setHanViet, setHskNote, setAiExamples }: Options) {
  const { suggestWord } = useVocabModule();
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });
  /** Giá trị AI điền gần nhất của từng mục, để biết ô nào đã bị sửa tay. */
  const [aiValues, setAiValues] = useState<Snapshot>({});
  const last = useRef<AiWordSuggestion | null>(null);
  const abort = useRef<AbortController | null>(null);
  /** Giá trị ban đầu (từ transcript) — ô còn nguyên giá trị này coi như chưa sửa. */
  const initial = useRef<Snapshot | null>(null);

  useEffect(() => () => abort.current?.abort(), []);

  function current(): Snapshot {
    const v = form.getValues();
    return { py: v.py, vi: v.vi, pos: v.pos, hsk: String(v.hsk), hanViet, chars: charsKey(v.chars) };
  }
  if (!initial.current) initial.current = current();

  /** Giá trị AI của một mục ở dạng so sánh được; undefined khi AI không trả mục đó. */
  function aiSnapshot(s: AiWordSuggestion, f: AiField): string | undefined {
    const v = form.getValues();
    switch (f) {
      case 'py': return s.py || undefined;
      case 'vi': return s.vi || undefined;
      case 'pos': return (PARTS_OF_SPEECH as readonly string[]).includes(s.pos) ? s.pos : undefined;
      case 'hsk': return s.hsk != null && isHskLevel(s.hsk) ? String(s.hsk) : undefined;
      case 'hanViet': return s.hanViet || undefined;
      case 'chars': return s.chars.length ? charsKey(mergeChars(v.chars, s.chars)) : undefined;
      case 'examples': return undefined;
    }
  }

  function apply(s: AiWordSuggestion, fields: AiField[]) {
    const v = form.getValues();
    for (const f of fields) {
      if (f === 'py') form.setValue('py', s.py, { shouldDirty: true });
      if (f === 'vi') form.setValue('vi', s.vi, { shouldDirty: true, shouldValidate: !!v.vi || !!form.formState.errors.vi });
      if (f === 'pos') form.setValue('pos', s.pos, { shouldDirty: true });
      if (f === 'hsk' && s.hsk != null && isHskLevel(s.hsk)) form.setValue('hsk', s.hsk, { shouldDirty: true });
      if (f === 'hanViet') setHanViet(s.hanViet);
      if (f === 'chars') form.setValue('chars', mergeChars(v.chars, s.chars), { shouldDirty: true });
      if (f === 'examples') setAiExamples(s.examples.map((x) => ({ ...x, note: '' })));
    }
  }

  async function run(only?: AiField) {
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setPhase({ kind: 'loading', only });
    let s: AiWordSuggestion;
    try {
      s = await suggestWord.execute({ hz, context }, ctrl.signal);
    } catch (e) {
      if (ctrl.signal.aborted) return;
      const err = e instanceof AiSuggestError ? e : new AiSuggestError('unavailable');
      setPhase({ kind: 'error', message: err.message, hidden: err.code === 'forbidden' });
      return;
    }
    if (ctrl.signal.aborted) return;
    last.current = s;

    // HSK 7–9 hoặc ngoài HSK: không đổi cấp, chỉ ghi chú.
    if (!only || only === 'hsk') {
      setHskNote(s.hsk == null ? 'AI: từ này không thuộc danh sách HSK.' : !isHskLevel(s.hsk) ? `AI ước lượng HSK ${s.hsk} (CMS chỉ có HSK 1–6)` : undefined);
    }

    const now = current();
    const candidates: AiField[] = only ? [only] : ['py', 'vi', 'pos', 'hsk', 'hanViet', 'chars', 'examples'];
    const filled: AiField[] = [];
    const kept: AiField[] = [];
    const next: Snapshot = { ...aiValues };
    for (const f of candidates) {
      if (f === 'examples') {
        if (s.examples.length) filled.push(f);
        continue;
      }
      const value = aiSnapshot(s, f);
      if (value === undefined) continue;
      // Pinyin đã lấy từ transcript thì giữ nguyên, chỉ điền khi trống.
      if (f === 'py' && now.py) continue;
      const untouched = !now[f] || now[f] === initial.current?.[f] || now[f] === aiValues[f];
      // Bấm "Tạo lại phần này" là yêu cầu rõ ràng cho mục đó: luôn ghi đè.
      if (untouched || only) {
        filled.push(f);
      } else if (now[f] !== value) {
        kept.push(f);
        continue;
      }
      next[f] = value;
    }
    apply(s, filled);
    // Mục được ghi đè: tính lại giá trị AI sau khi điền (chiết tự gộp với chữ hiện có).
    if (filled.includes('chars')) next.chars = charsKey(form.getValues('chars'));
    setAiValues(next);
    setPhase({ kind: 'done', filled, kept });
  }

  function mark(f: AiField): AiMark {
    const ai = aiValues[f];
    if (ai === undefined) return null;
    return current()[f] === ai ? 'ai' : 'edited';
  }

  return {
    available: suggestWord.available,
    phase,
    isLoading: phase.kind === 'loading',
    loadingField: phase.kind === 'loading' ? phase.only : undefined,
    hasRun: last.current !== null,
    mark,
    fill: () => run(),
    regenerate: (f: AiField) => run(f),
    cancel: () => {
      abort.current?.abort();
      setPhase(last.current ? { kind: 'done', filled: [], kept: [] } : { kind: 'idle' });
    },
    /** Ghi đè các ô đã sửa tay bằng bản AI vừa tạo. */
    useAiForKept: () => {
      if (phase.kind !== 'done' || !last.current) return;
      const s = last.current;
      apply(s, phase.kept);
      const next = { ...aiValues };
      for (const f of phase.kept) next[f] = f === 'chars' ? charsKey(form.getValues('chars')) : aiSnapshot(s, f);
      setAiValues(next);
      setPhase({ kind: 'done', filled: [...phase.filled, ...phase.kept], kept: [] });
    },
  };
}

/** Gộp chiết tự AI vào các chữ đang có (giữ đúng thứ tự chữ của từ); chữ AI không trả thì giữ nguyên. */
function mergeChars(currentChars: CharInfo[] = [], ai: CharInfo[]): CharInfo[] {
  return currentChars.map((c) => {
    const s = ai.find((x) => x.char === c.char);
    return s ? { ...c, hv: s.hv || c.hv, parts: s.parts.length ? s.parts : c.parts, memo: s.memo || c.memo } : c;
  });
}

export type AiFillViewModel = ReturnType<typeof useAiFillViewModel>;

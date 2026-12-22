import { useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { apiErrorMessage } from '@/shared/data/apiResponse';
import type { HskLevel } from '@/shared/domain/types';
import { PARTS_OF_SPEECH, type CharInfo, type Example, type PartOfSpeech, type Vocab } from '../../domain/entities/Vocab';
import { syncCharsWithWord } from '../../domain/services/charSync';
import { useQuickAddVocabMutation } from '../queries/vocabQueries';
import { useAiFillViewModel } from './useAiFillViewModel';

/** Dữ liệu điền sẵn khi thêm nhanh một từ (ví dụ từ transcript bài nghe). */
export interface QuickAddSeed {
  hz: string;
  py: string;
  /** Nghĩa gợi ý (từ máy chủ) — để trống nếu không có */
  vi: string;
  hsk: HskLevel;
  /** true: cấp HSK là gợi ý từ máy chủ */
  hskSuggested?: boolean;
  pos?: string;
  /** Gợi ý Hán Việt / chiết tự từ máy chủ */
  chars?: CharInfo[];
  /** Âm Hán Việt cả từ (gợi ý), ví dụ "cát tường vật" */
  hanViet?: string;
  /** Câu ví dụ lấy từ nguồn; note: ví dụ "04:31 trên YouTube" */
  example: Example | null;
  /** Câu ví dụ gợi ý thêm (AI), mặc định không chọn */
  extraExamples?: Example[];
  /** Ví dụ "AI ước lượng HSK 7 (CMS chỉ có HSK 1–6)" */
  hskNote?: string;
  /** Ví dụ "Từ bài nghe đang soạn · xuất hiện ở câu 3" */
  context: string;
}

export type QuickAddOutcome = { kind: 'added'; vocab: Vocab } | { kind: 'exists'; hz: string };

const toPos = (s?: string): PartOfSpeech =>
  s && (PARTS_OF_SPEECH as readonly string[]).includes(s) ? (s as PartOfSpeech) : 'Danh từ';

/** ViewModel hộp "Thêm từ vào kho": form rút gọn của trang Từ vựng, lưu thành bản nháp. */
export function useQuickAddWordViewModel(seed: QuickAddSeed, onDone: (o: QuickAddOutcome) => void) {
  // Hán Việt: gợi ý của máy chủ trước, không có thì tra từ điển chữ thông dụng.
  const dictChars = syncCharsWithWord(seed.hz, [], new Map());
  const chars = dictChars.map((c) => {
    const sug = seed.chars?.find((s) => s.char === c.char);
    return sug ? { ...sug, hv: sug.hv || c.hv, mean: sug.mean || c.mean } : c;
  });

  const form = useForm<Vocab>({
    defaultValues: {
      id: 'quick-add', hz: seed.hz, py: seed.py, vi: seed.vi, pos: toPos(seed.pos), note: '', hsk: seed.hsk, ord: null,
      status: 'draft', audio: '', hvg: '', chars, examples: seed.example ? [seed.example] : [],
    },
  });
  const charsArray = useFieldArray({ control: form.control, name: 'chars' });
  const values = useWatch({ control: form.control }) as Vocab;
  const save = useQuickAddVocabMutation();
  const [hanVietWord, setHanVietWord] = useState(seed.hanViet ?? '');
  const [hskNote, setHskNote] = useState(seed.hskNote);
  /** Câu ví dụ do nút "Điền bằng AI" tạo (thay mỗi lần tạo lại). */
  const [aiExamples, setAiExamples] = useState<Example[]>([]);
  /** Danh sách câu ví dụ có thể chọn: câu trong bài (chọn sẵn) + gợi ý của AI. */
  const exampleOptions = [
    ...(seed.example ? [seed.example] : []),
    ...(seed.extraExamples ?? []),
    ...aiExamples.filter((x) => x.zh !== seed.example?.zh).map((x) => ({ ...x, note: 'Ví dụ do AI gợi ý', ai: true })),
  ];
  // Chọn theo nội dung câu: danh sách đổi khi AI tạo câu mới.
  const [picked, setPicked] = useState<Set<string>>(() => new Set(seed.example ? [seed.example.zh] : []));
  const [error, setError] = useState<string | null>(null);

  const ai = useAiFillViewModel({
    form,
    hz: seed.hz,
    context: seed.example ? { zh: seed.example.zh, vi: seed.example.vi || undefined } : undefined,
    hanViet: hanVietWord,
    setHanViet: setHanVietWord,
    setHskNote,
    setAiExamples: (xs) => {
      setPicked((p) => {
        const n = new Set([...p].filter((zh) => !aiExamples.some((x) => x.zh === zh)));
        xs.forEach((x) => n.add(x.zh));
        return n;
      });
      setAiExamples(xs);
    },
  });

  const hanViet = (values.chars ?? []).filter((c) => c.hv).map((c) => ({ char: c.char, hv: c.hv, mean: c.mean }));

  async function persist(): Promise<Vocab | null> {
    setError(null);
    const v = form.getValues();
    let res;
    try {
      res = await save.mutateAsync({
        hz: v.hz, py: v.py, vi: v.vi, pos: v.pos, hsk: v.hsk, chars: v.chars,
        examples: exampleOptions.filter((x) => picked.has(x.zh)).map(({ zh, py, vi, note }) => ({ zh, py, vi, note })),
      });
    } catch (e) {
      setError(apiErrorMessage(e, `Không lưu được từ “${seed.hz}”. Kiểm tra kết nối rồi thử lại.`));
      return null;
    }
    if (!res.ok) {
      // Từ vừa được người khác thêm vào kho.
      if (res.errors.hz?.includes('đã có')) {
        onDone({ kind: 'exists', hz: seed.hz });
        toast(`“${seed.hz}” đã có trong kho Từ vựng`);
        return null;
      }
      setError('Còn thiếu: ' + res.missing.join(', '));
      return null;
    }
    toast(`Đã thêm “${res.value.hz}” vào kho Từ vựng (bản nháp)`);
    onDone({ kind: 'added', vocab: res.value });
    return res.value;
  }

  return {
    form,
    chars: charsArray,
    values,
    seed,
    hanViet,
    hanVietWord,
    hskNote,
    ai,
    exampleOptions,
    isPicked: (zh: string) => picked.has(zh),
    togglePick: (zh: string) => setPicked((s) => { const n = new Set(s); if (n.has(zh)) n.delete(zh); else n.add(zh); return n; }),
    error,
    isSaving: save.isPending,
    setHsk: (h: HskLevel) => form.setValue('hsk', h),
    /** Pinyin và nghĩa bắt buộc ở đây để người học tra được ngay khi đăng. */
    submit: form.handleSubmit(async () => {
      await persist();
    }),
    /** Lưu rồi mở trang từ đầy đủ ở tab mới (để thêm phát âm, ví dụ…). */
    saveAndOpen: form.handleSubmit(async () => {
      const tab = window.open('', '_blank');
      const v = await persist();
      if (v && tab) tab.location.href = `/vocab/${v.id}`;
      else tab?.close();
    }),
  };
}

export type QuickAddWordViewModel = ReturnType<typeof useQuickAddWordViewModel>;

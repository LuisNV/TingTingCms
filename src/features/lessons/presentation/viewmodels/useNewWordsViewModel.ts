import { useState } from 'react';
import { useKnownVocabSet, type QuickAddOutcome, type QuickAddSeed } from '@/features/vocab';
import { isHskLevel, type HskLevel } from '@/shared/domain/types';
import { toClock } from '@/shared/lib/time';
import type { WordSuggestion } from '../../domain/entities/Transcript';
import type { Cue } from '../../domain/services/transcriptImport';
import { findNewWords, isSkippableWord, tokenizeCue, type CueToken, type NewWordCandidate } from '../../domain/services/wordCandidates';

export type WordStatus = 'new' | 'added' | 'ignored' | 'exists';

/**
 * ViewModel "Từ chưa có trong kho" của bài nghe đang soạn:
 * so câu với kho Từ vựng, giữ trạng thái Bỏ qua / Đã thêm trong phiên soạn, mở hộp thêm nhanh.
 */
export function useNewWordsViewModel(lessonHsk: HskLevel, isYouTube: boolean) {
  const known = useKnownVocabSet();
  const [ignored, setIgnored] = useState<Set<string>>(new Set());
  const [added, setAdded] = useState<Map<string, string>>(new Map());
  const [exists, setExists] = useState<Set<string>>(new Set());
  const [seed, setSeed] = useState<QuickAddSeed | null>(null);

  /** Kho để so: bỏ các từ vừa thêm trong phiên này, để chúng vẫn hiện "Đã thêm". */
  const knownForCompare = (): Set<string> | undefined => {
    if (!known) return undefined;
    const s = new Set(known);
    added.forEach((_, hz) => s.delete(hz));
    exists.forEach((hz) => s.delete(hz));
    return s;
  };

  function analyze(cues: Cue[], suggestions: WordSuggestion[] = []) {
    const k = knownForCompare();
    if (!k) return null;
    const bySug = new Map(suggestions.map((s) => [s.hz, s]));
    const candidates = findNewWords(cues, k).map((c) => ({ ...c, suggestion: bySug.get(c.hz) }));
    const status = (hz: string): WordStatus =>
      added.has(hz) ? 'added' : exists.has(hz) ? 'exists' : ignored.has(hz) ? 'ignored' : 'new';
    const tokens = cues.map((c) => tokenizeCue(c, k));
    const knownInText = [...new Set(tokens.flat().filter((t) => t.isWord && (k.has(t.text) || t.inHsk === true) && !isSkippableWord(t.text)).map((t) => t.text))];
    return {
      candidates,
      tokens,
      knownInText,
      status,
      pending: candidates.filter((c) => status(c.hz) === 'new').length,
      tokenStatus: (t: CueToken): WordStatus | null =>
        t.isWord && candidates.some((c) => c.hz === t.text) ? status(t.text) : null,
    };
  }

  function open(c: NewWordCandidate & { suggestion?: WordSuggestion }, cues: Cue[]) {
    const cue = cues[c.cueIndexes[0]];
    const s = c.suggestion;
    const sugHsk = s?.hsk ?? null;
    setSeed({
      hz: c.hz,
      py: s?.pinyin || c.pinyin || '',
      vi: s?.meaning ?? '',
      hsk: sugHsk != null && isHskLevel(sugHsk) ? sugHsk : lessonHsk,
      hskSuggested: sugHsk != null && isHskLevel(sugHsk),
      hskNote: sugHsk != null && !isHskLevel(sugHsk) ? `AI ước lượng HSK ${sugHsk} (CMS chỉ có HSK 1–6)` : undefined,
      pos: s?.pos || undefined,
      chars: s?.chars.length ? s.chars : undefined,
      hanViet: s?.hanViet || undefined,
      extraExamples: s?.examples.map((x) => ({ ...x, note: 'Ví dụ do AI gợi ý' })),
      example: cue
        ? { zh: cue.text, py: cue.pinyin ?? '', vi: cue.vi ?? '', note: isYouTube ? `${toClock(cue.start)} trên YouTube` : '' }
        : null,
      context: `Từ bài nghe đang soạn · xuất hiện ở câu ${c.cueIndexes.map((i) => i + 1).join(', ')}`,
    });
  }

  return {
    ready: !!known,
    analyze,
    seed,
    open,
    close: () => setSeed(null),
    onDone: (o: QuickAddOutcome) => {
      if (o.kind === 'added') setAdded((m) => new Map(m).set(o.vocab.hz, o.vocab.id));
      else setExists((s) => new Set(s).add(o.hz));
      setSeed(null);
    },
    addedId: (hz: string) => added.get(hz),
    ignore: (hz: string) => setIgnored((s) => new Set(s).add(hz)),
    unignore: (hz: string) => setIgnored((s) => { const n = new Set(s); n.delete(hz); return n; }),
    ignoreAll: (hzs: string[]) => setIgnored((s) => new Set([...s, ...hzs])),
  };
}

export type NewWordsViewModel = ReturnType<typeof useNewWordsViewModel>;

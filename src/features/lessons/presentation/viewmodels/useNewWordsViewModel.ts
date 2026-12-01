import { useState } from 'react';
import { useKnownVocabSet, type QuickAddOutcome, type QuickAddSeed } from '@/features/vocab';
import { isHskLevel, type HskLevel } from '@/shared/domain/types';
import { toClock } from '@/shared/lib/time';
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

  function analyze(cues: Cue[]) {
    const k = knownForCompare();
    if (!k) return null;
    const candidates = findNewWords(cues, k);
    const status = (hz: string): WordStatus =>
      added.has(hz) ? 'added' : exists.has(hz) ? 'exists' : ignored.has(hz) ? 'ignored' : 'new';
    const tokens = cues.map((c) => tokenizeCue(c, k));
    const knownInText = [...new Set(tokens.flat().filter((t) => t.isWord && k.has(t.text) && !isSkippableWord(t.text)).map((t) => t.text))];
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

  function open(c: NewWordCandidate, cues: Cue[]) {
    const cue = cues[c.cueIndexes[0]];
    const hint = c.hint;
    setSeed({
      hz: c.hz,
      py: c.pinyin || hint?.pinyin || '',
      vi: hint?.meaning ?? '',
      hsk: hint?.hsk && isHskLevel(hint.hsk) ? hint.hsk : lessonHsk,
      hskSuggested: !!(hint?.hsk && isHskLevel(hint.hsk)),
      pos: hint?.pos,
      chars: hint?.characters,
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

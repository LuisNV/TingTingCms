import { isHskLevel } from '@/shared/domain/types';
import { PARTS_OF_SPEECH, type PartOfSpeech, type Vocab } from '../../domain/entities/Vocab';
import type { VocabDto } from '../models/VocabDto';

const toPos = (s: string): PartOfSpeech =>
  (PARTS_OF_SPEECH as readonly string[]).includes(s) ? (s as PartOfSpeech) : 'Danh từ';

export const vocabMapper = {
  toDomain(d: VocabDto): Vocab {
    return {
      id: d.id,
      hz: d.hanzi,
      py: d.pinyin,
      vi: d.meaning_vi,
      pos: toPos(d.part_of_speech),
      note: d.short_note,
      hsk: isHskLevel(d.hsk_level) ? d.hsk_level : 1,
      ord: d.order_in_level,
      status: d.status,
      audio: d.audio_url,
      hvg: d.han_viet_meaning,
      chars: d.characters.map((c) => ({
        char: c.char,
        hv: c.han_viet,
        mean: c.meaning,
        parts: c.components.map((p) => ({ c: p.char, name: p.name, mean: p.meaning })),
        memo: c.mnemonic,
      })),
      examples: d.examples.map((x) => ({ zh: x.hanzi, py: x.pinyin, vi: x.meaning_vi, note: x.note })),
    };
  },

  toDto(v: Vocab): VocabDto {
    return {
      id: v.id,
      hanzi: v.hz,
      pinyin: v.py,
      meaning_vi: v.vi,
      part_of_speech: v.pos,
      short_note: v.note,
      hsk_level: v.hsk,
      order_in_level: v.ord,
      status: v.status,
      audio_url: v.audio,
      han_viet_meaning: v.hvg,
      characters: v.chars.map((c) => ({
        char: c.char,
        han_viet: c.hv,
        meaning: c.mean,
        components: c.parts.map((p) => ({ char: p.c, name: p.name, meaning: p.mean })),
        mnemonic: c.memo,
      })),
      examples: v.examples.map((x) => ({ hanzi: x.zh, pinyin: x.py, meaning_vi: x.vi, note: x.note })),
    };
  },
};

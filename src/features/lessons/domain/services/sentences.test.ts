import { describe, expect, it } from 'vitest';
import { newSentence } from '../entities/Lesson';
import { exportSentencesJson } from './sentenceExport';
import { importSentences, SentenceImportError } from './sentenceImport';
import { validateTimings } from './sentenceTiming';

describe('importSentences', () => {
  it('đọc JSON và tự điền end', () => {
    const rows = importSentences('[{"start": 2, "text": "你好"}, {"start": 6, "end": 8.1, "text": "十五块。", "pinyin": "shi2wu3 kuai4"}]', null);
    expect(rows.map((r) => [r.start, r.end, r.zh])).toEqual([[2, 5.6, '你好'], [6, 8.1, '十五块。']]);
    expect(rows[1].py).toBe('shíwǔ kuài');
  });

  it('đọc từng dòng có khoảng thời gian', () => {
    const rows = importSentences('0:02-0:05.5 | 你好 | nǐ hǎo | xin chào\n十五块。', null);
    expect(rows[0]).toMatchObject({ start: 2, end: 5.5, zh: '你好', vi: 'xin chào' });
    expect(rows[1].start).toBe(5.9);
  });

  it('báo lỗi JSON hỏng', () => {
    expect(() => importSentences('[{', null)).toThrow(SentenceImportError);
  });
});

describe('validateTimings', () => {
  it('phát hiện chồng câu và vượt thời lượng', () => {
    const issues = validateTimings([newSentence(0, 3, 'a'), newSentence(2, 4, 'b'), newSentence(5, 70, 'c')], 65);
    expect(issues.map((i) => i.message)).toEqual(['câu 2 chồng lên câu trên', 'câu 3 vượt quá thời lượng video']);
  });
});

describe('exportSentencesJson', () => {
  it('luôn có phần thập phân cho giây', () => {
    expect(exportSentencesJson([newSentence(2, 5.6, '你好')], false)).toContain('"start": 2.0');
  });
});

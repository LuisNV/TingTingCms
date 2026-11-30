import { round1 } from '@/shared/lib/time';
import { newSentence, type Sentence } from '../entities/Lesson';

/** Câu thiếu thời điểm kết thúc: lấy trước câu sau 0,4s, hoặc +3s cho câu cuối. */
export function fillMissingEnds(arr: Sentence[], duration: number | null): Sentence[] {
  return arr.map((s, i) => {
    if (s.end != null || s.start == null) return s;
    const next = arr[i + 1]?.start;
    const end = next != null ? Math.max(s.start + 0.5, next - 0.4) : Math.min(s.start + 3, duration ?? Infinity);
    return { ...s, end: round1(end) };
  });
}

/** Câu trống mới đặt ngay sau câu cuối có thời gian. */
export function nextBlankSentence(arr: Sentence[]): Sentence {
  const last = [...arr].reverse().find((s) => s.end != null);
  const st = last ? round1(last.end! + 0.4) : 0;
  return newSentence(st, round1(st + 3));
}

export interface TimingIssue {
  index: number;
  field: 'start' | 'end';
  message: string;
}

/** Kiểm tra thời điểm các câu có chữ: đủ, theo thứ tự, không chồng, không vượt video. */
export function validateTimings(arr: Sentence[], duration: number | null): TimingIssue[] {
  const out: TimingIssue[] = [];
  let prevEnd = -1;
  arr.forEach((s, i) => {
    if (!s.zh.trim()) return;
    const n = i + 1;
    if (s.start == null) return void out.push({ index: i, field: 'start', message: `câu ${n} chưa có thời điểm bắt đầu` });
    if (s.end == null) return void out.push({ index: i, field: 'end', message: `câu ${n} chưa có thời điểm kết thúc` });
    if (s.end <= s.start) out.push({ index: i, field: 'end', message: `câu ${n} kết thúc trước khi bắt đầu` });
    if (s.start < prevEnd) out.push({ index: i, field: 'start', message: `câu ${n} chồng lên câu trên` });
    if (duration != null && s.end > duration) out.push({ index: i, field: 'end', message: `câu ${n} vượt quá thời lượng video` });
    prevEnd = s.end;
  });
  return out;
}

export const timingSummary = (issues: TimingIssue[]) =>
  'Kiểm tra lại: ' + issues.slice(0, 3).map((x) => x.message).join('; ') + (issues.length > 3 ? '…' : '');

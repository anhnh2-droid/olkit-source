import {
  NOTICE_REMINDER,
  NOTICE_REMINDER_STUDENTS,
  type DeadlineExtension,
  type ExtensionNotice,
  type ReminderNotice,
  type ReportAssignment,
} from '../models/assignment-report.types';
import { dateTimeComma } from './assignment-report-format';

const pad = (n: number) => String(n).padStart(2, '0');

/** Giờ phút của một mốc theo giờ máy: "07:05". */
export function timeOf(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Ghép ngày của `date` với giờ "HH:mm"; giờ sai định dạng thì lấy 00:00. */
export function withTime(date: Date, hhmm: string): Date {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  const h = m ? Math.min(23, Number(m[1])) : 0;
  const min = m ? Math.min(59, Number(m[2])) : 0;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, min, 0, 0);
}

/**
 * Lỗi của hạn mới, hoặc `null` nếu hợp lệ.
 * - Phải sau thời điểm hiện tại (gia hạn để học sinh còn làm được).
 * - Không sớm hơn hạn đang có: đây là GIA hạn, rút ngắn hạn sẽ cắt ngang em đang làm.
 *   Giữ nguyên hạn vẫn hợp lệ — chỉ đổi Xem kết quả / Làm lại.
 */
export function extensionError(due: Date, a: ReportAssignment, now: Date): string | null {
  if (Number.isNaN(due.getTime())) return 'Chọn ngày kết thúc.';
  const current = new Date(a.dueAt);
  if (due.getTime() === current.getTime()) return null;
  if (due.getTime() <= now.getTime()) return 'Hạn mới phải sau thời điểm hiện tại.';
  if (due.getTime() < current.getTime()) {
    return `Hạn mới không được sớm hơn hạn hiện tại (${dateTimeComma(a.dueAt)}).`;
  }
  return null;
}

/** Áp các lần gia hạn lên danh sách bài; bài không gia hạn giữ nguyên đối tượng. */
export function applyExtensions(
  list: readonly ReportAssignment[],
  ext: Readonly<Record<string, DeadlineExtension>>,
): ReportAssignment[] {
  return list.map((a) => {
    const e = ext[a.id];
    return e
      ? {
          ...a,
          dueAt: e.dueAt,
          resultVisibility: e.resultVisibility,
          retakeAllowed: e.retakeAllowed,
        }
      : a;
  });
}

/** Thời hạn trong tin nhắn — đúng dạng Figma `217:3328`: "22:57:00 27/11/2026". */
export function noticeDueText(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Hạn nộp mới trong tin nhắn gia hạn riêng — Figma `259:1032`: "17:00 03/11/2026". */
export function noticeDueShort(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/**
 * Câu mở đầu. Toàn lớp — Figma `217:3326`: "… lớp (12-CP - NGỮ VĂN) chú ý, thầy/cô vừa gia hạn
 * một bài tập (…) trên app.onluyen.vn:". Riêng — `259:1015`: "… lớp 12-CP chú ý, thầy/cô vừa gia
 * hạn bài tập môn Toán cho các bạn dưới đây trên app.onluyen.vn:".
 */
export function noticeIntro(n: ExtensionNotice): string {
  if (n.students) {
    return `Quý phụ huynh và các bạn học sinh lớp ${n.className} chú ý, thầy/cô vừa gia hạn bài tập môn ${n.subjectName} cho các bạn dưới đây trên app.onluyen.vn:`;
  }
  return `Quý phụ huynh và các bạn học sinh lớp (${n.className} - ${n.subjectName.toLocaleUpperCase('vi')}) chú ý, thầy/cô vừa gia hạn một bài tập (${n.title}) trên app.onluyen.vn:`;
}

/** Toàn bộ tin nhắn dạng chữ thường để dán vào Zalo/Messenger ("Sao chép tin nhắn"). */
export function noticeText(n: ExtensionNotice): string {
  if (n.students) {
    return [
      noticeIntro(n),
      `Tên bài: ${n.title}`,
      `Lớp – Môn: ${n.className} – ${n.subjectName}`,
      `Hạn nộp mới: ${noticeDueShort(n.dueAt)}`,
      `Link làm bài: ${n.link}`,
      `Học sinh được gia hạn (${n.students.length}):`,
      ...n.students.map((name, i) => `${i + 1}. ${name}`),
      NOTICE_REMINDER_STUDENTS,
    ].join('\n');
  }
  return [
    noticeIntro(n),
    `Tên: ${n.title}`,
    `Thời hạn: ${noticeDueText(n.dueAt)}`,
    `Link: ${n.link}`,
    NOTICE_REMINDER,
  ].join('\n');
}

/**
 * Lỗi của popup "Gia hạn cho học sinh quá hạn", hoặc `null`: phải chọn ít nhất một em và hạn
 * mới phải sau thời điểm hiện tại (các em đã quá hạn nên không so với hạn cũ).
 */
export function studentExtensionError(due: Date, selected: number, now: Date): string | null {
  if (!selected) return 'Chọn ít nhất một học sinh.';
  if (Number.isNaN(due.getTime())) return 'Chọn hạn mới.';
  if (due.getTime() <= now.getTime()) return 'Hạn mới phải sau thời điểm hiện tại.';
  return null;
}

/** Câu mở đầu tin nhắn nhắc làm bài — Figma `233:2618`. */
export function reminderIntro(n: ReminderNotice): string {
  return `Quý phụ huynh và các bạn học sinh lớp ${n.className} chú ý, bài tập môn ${n.subjectName} đã bắt đầu, vẫn còn một số bạn chưa hoàn thành:`;
}

/** Toàn bộ tin nhắn nhắc làm bài dạng chữ thường ("Sao chép tin nhắn", Figma `196:1819`). */
export function reminderText(n: ReminderNotice): string {
  return [
    reminderIntro(n),
    `Tên bài: ${n.title}`,
    `Lớp – Môn: ${n.className} – ${n.subjectName}`,
    `Ngày giao: ${noticeDueShort(n.assignedAt)}`,
    `Hạn nộp: ${noticeDueShort(n.dueAt)}`,
    `Thời gian làm bài: ${n.duration}`,
    `Link làm bài: ${n.link}`,
    `Học sinh chưa hoàn thành (${n.students.length}):`,
    ...n.students.map((name, i) => `${i + 1}. ${name}`),
    NOTICE_REMINDER,
  ].join('\n');
}

/**
 * Định dạng chữ cho màn Kiểm tra, đánh giá — hàm thuần.
 */

const pad = (n: number) => String(n).padStart(2, '0');

/** `16/09/2026, 16:55` — giờ địa phương, như thẻ bài trong Figma. */
export function formatAssessmentTime(date: Date): string {
  return (
    `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}, ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/** `1/5` — số đã nộp (đã chấm) trên sĩ số. */
export function formatRatio(done: number, total: number): string {
  return `${done}/${total}`;
}

/** Badge "Hình thức": `Kiểm tra 15 phút` · `Không giới hạn`. */
export function formatDuration(minutes: number | null): string {
  return minutes === null ? 'Không giới hạn' : `Kiểm tra ${minutes} phút`;
}

/** Hạn trong tin nhắn Zalo: `00:00:00 14/10/2026` (Figma `755:10184`). */
export function formatShareDeadline(date: Date): string {
  return (
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())} ` +
    `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
  );
}

/** Đường dẫn làm bài gửi phụ huynh. */
export function assessmentLink(taskId: string): string {
  return `https://app.onluyen.vn/school/test/${taskId}`;
}

/** Nội dung popup "Giao bài thành công" — vừa để hiện, vừa để sao chép. */
export interface ShareMessage {
  intro: string;
  name: string;
  deadline: string;
  link: string;
  outro: string;
}

export function shareMessage(
  klass: { name: string; subject: string },
  task: { id: string; title: string; dueAt: Date },
): ShareMessage {
  return {
    intro:
      `Quý phụ huynh và các bạn học sinh lớp (${klass.name} - ${klass.subject.toUpperCase()}) ` +
      `chú ý, thầy/cô vừa giao một bài tập (${task.title}) trên app.onluyen.vn:`,
    name: task.title,
    deadline: formatShareDeadline(task.dueAt),
    link: assessmentLink(task.id),
    outro: 'Các bạn sắp xếp thời gian hoàn thành bài tập đúng hạn nhé!',
  };
}

/** Chuỗi dán vào Zalo — đúng thứ tự dòng của popup. */
export function shareMessageText(m: ShareMessage): string {
  return [m.intro, `Tên: ${m.name}`, `Thời hạn: ${m.deadline}`, `Link: ${m.link}`, m.outro].join(
    '\n',
  );
}

/** `HH:mm` cho `ol-timepicker`. */
export function formatClockTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Ghép ngày của `day` với giờ `HH:mm`; giờ sai dạng → giữ 00:00. */
export function withClockTime(day: Date, time: string): Date {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  const d = new Date(day);
  d.setHours(m ? Number(m[1]) : 0, m ? Number(m[2]) : 0, 0, 0);
  return d;
}

/** Điểm kiểu Việt: dấu phẩy thập phân, bỏ ",0" — `5,5` · `8`. */
export function formatScore(score: number): string {
  return Number.isInteger(score) ? String(score) : String(score).replace('.', ',');
}

/** Ô "Thời gian làm bài": `15 phút` · `Không giới hạn`. */
export function formatDurationShort(minutes: number | null): string {
  return minutes === null ? 'Không giới hạn' : `${minutes} phút`;
}

/** Giờ trước, ngày sau: `09:43 · 08/10/2026` (Figma `801:13426`). */
export function formatTimeFirst(date: Date): string {
  return (
    `${pad(date.getHours())}:${pad(date.getMinutes())} · ` +
    `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
  );
}

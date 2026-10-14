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

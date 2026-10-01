/**
 * Đổi độ lệch thời gian trong JSON mẫu ra ngày thật.
 *
 * JSON KHÔNG ghim ngày: ghim `2026-09-18` thì tháng sau mọi bài tập đều quá
 * hạn và ô "hôm nay" không bao giờ sáng. Ghi độ lệch (`minutesAgo`,
 * `dueInDays`, `daysAgo`) rồi đổi lúc đọc.
 */

/** Epoch GIÂY của thời điểm `minutes` phút trước (âm = trong tương lai). */
export function epochMinutesAgo(minutes: number, nowMs = Date.now()): number {
  return Math.floor(nowMs / 1000) - minutes * 60;
}

/** Epoch GIÂY của `days` ngày nữa (âm = đã qua). */
export function epochInDays(days: number, nowMs = Date.now()): number {
  return Math.floor(nowMs / 1000) + days * 86400;
}

/**
 * `YYYY-MM-DD` theo giờ ĐỊA PHƯƠNG của `days` ngày trước.
 *
 * `sv-SE` cho đúng dạng đó; `toISOString()` cắt theo UTC nên lệch một ngày ở
 * Việt Nam.
 */
export function dateKeyDaysAgo(days: number, now = new Date()): string {
  const d = new Date(now);
  d.setDate(d.getDate() - days);
  return d.toLocaleDateString('sv-SE');
}

/**
 * Đếm ngược của màn làm bài — hàm thuần, không giữ trạng thái.
 *
 * Giờ lấy từ MÁY CHỦ: lúc nhận câu hỏi, API trả `serverTime` và
 * `endTimeByTest`. Lưu độ lệch `serverTime − giờ máy` một lần, rồi mỗi giây
 * tính "giờ máy chủ bây giờ" = giờ máy + độ lệch. Đồng hồ máy học sinh chạy
 * sai (hay bị chỉnh tay) thì vẫn đếm đúng.
 *
 * Mọi mốc là epoch GIÂY.
 */

/** Độ lệch giờ máy chủ so với giờ máy, giây. */
export function clockOffset(serverTime: number, localMs: number): number {
  return serverTime - localMs / 1000;
}

/** Giờ máy chủ tại thời điểm `localMs`, giây. */
export function serverNow(offset: number, localMs: number): number {
  return localMs / 1000 + offset;
}

/** Số giây còn lại, không âm, làm tròn lên — còn 0,4 giây vẫn hiện 00:00:01. */
export function remainingSeconds(endTime: number, now: number): number {
  return Math.max(0, Math.ceil(endTime - now));
}

/** `5397` → `01:29:57`. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

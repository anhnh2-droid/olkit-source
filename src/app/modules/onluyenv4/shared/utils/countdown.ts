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

/**
 * Số giây nữa mới được nộp — luật "chỉ nộp khi đã qua 2/3 thời gian".
 *
 * API tự học chưa có luật này (chỉ Cuộc thi có `canSubmitAnytime`); người dùng
 * chốt áp ở giao diện ngày 2026-09-30. `0` là nộp được.
 */
export function secondsUntilSubmit(
  startTime: number,
  durationMinutes: number,
  now: number,
): number {
  const unlockAt = startTime + (durationMinutes * 60 * 2) / 3;
  return Math.max(0, Math.ceil(unlockAt - now));
}

/** `125` → `2 phút 5 giây` — cho tooltip nút Nộp. */
export function formatWait(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  if (m === 0) return `${s} giây`;
  return s === 0 ? `${m} phút` : `${m} phút ${s} giây`;
}

/** `125` → `02:05` — cho toast nộp sớm ("Bạn có thể nộp bài sau 21:01 nữa."). */
export function formatMinutesSeconds(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

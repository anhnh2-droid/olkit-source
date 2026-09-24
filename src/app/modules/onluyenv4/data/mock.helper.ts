import { Observable, delay, of } from 'rxjs';
import { ApiEnvelope } from './api.types';

/**
 * Độ trễ giả, mili giây.
 *
 * 600ms chứ không 0: mạng thật luôn có độ trễ, và mọi trạng thái tải
 * (skeleton, thanh tiến trình ở đỉnh trang) chỉ lộ ra khi có khoảng chờ. Đặt 0
 * thì dữ liệu về ngay trong cùng vòng lặp, skeleton không kịp vẽ, và lỗi
 * "quên xử lý trạng thái đang tải" sẽ không ai thấy cho tới khi nối API thật.
 *
 * 600ms cũng đủ ngắn để không cản trở người đang dựng giao diện.
 */
const MOCK_DELAY_MS = 600;

/**
 * Trả dữ liệu giả như một lời gọi mạng.
 *
 * Dùng cho endpoint trả **dữ liệu trần** — mảng hoặc object không có vỏ bọc.
 *
 * ```ts
 * getSubjects(): Observable<Subject[]> {
 *   return mockApi(SUBJECTS);
 * }
 * ```
 *
 * Khi nối API thật, thay thân hàm bằng `this.http.get<T>(url)` — chữ ký không
 * đổi nên không phải sửa component nào.
 */
export function mockApi<T>(data: T): Observable<T> {
  return of(data).pipe(delay(MOCK_DELAY_MS));
}

/**
 * Trả dữ liệu giả kèm **vỏ bọc chuẩn** của backend.
 *
 * Dùng cho endpoint trả `{ success, data, ... }`. Các trường phụ của vỏ bọc
 * được dựng ngay lúc gọi để `timeServer` luôn là giờ hiện tại — giao diện so
 * hạn bài tập với giờ máy chủ chứ không giờ máy người dùng, nên giá trị này
 * phải sống chứ không đóng băng trong file JSON.
 */
export function mockEnvelope<T>(data: T, totalRecords = 0): Observable<ApiEnvelope<T>> {
  const now = Math.floor(Date.now() / 1000);

  return mockApi<ApiEnvelope<T>>({
    success: true,
    data,
    totalRecords,
    elapsed: 0.13,
    timeServer: now,
    timeResp: formatServerTime(now),
    message: 'Thành công',
    percent: 0,
    status: 1,
  });
}

/**
 * Định dạng `dd/MM/yyyy HH:mm` — đúng dạng backend trả ở trường `timeResp`.
 *
 * Tự viết thay vì dùng `DatePipe` vì đây là tầng dữ liệu, không phải giao diện:
 * kéo `DatePipe` vào đây là buộc tầng dữ liệu phụ thuộc vào `@angular/common`
 * chỉ để dựng một chuỗi mà chính giao diện cũng không đọc.
 */
function formatServerTime(epochSeconds: number): string {
  const d = new Date(epochSeconds * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}

/**
 * Mốc thời gian tương đối so với **bây giờ**, tính bằng epoch giây.
 *
 * Dữ liệu giả không được ghim ngày cố định: file viết hôm nay thì tháng sau mở
 * lên mọi bài tập đều quá hạn, trang chủ chỉ còn một màu "Quá hạn" và không ai
 * thấy được các trạng thái khác. Dùng hàm này thì dữ liệu luôn tươi.
 *
 * ```ts
 * timeEnd: fromNow({ days: 2 })      // hạn sau 2 ngày
 * timeEnd: fromNow({ days: -1 })     // đã quá hạn 1 ngày
 * ```
 */
export function fromNow(offset: { days?: number; hours?: number; minutes?: number }): number {
  const seconds =
    (offset.days ?? 0) * 86400 + (offset.hours ?? 0) * 3600 + (offset.minutes ?? 0) * 60;

  return Math.floor(Date.now() / 1000) + seconds;
}

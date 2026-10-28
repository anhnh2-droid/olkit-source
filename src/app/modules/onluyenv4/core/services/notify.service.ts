import { Injectable, inject } from '@angular/core';
import { OlToastService } from '@edmicro/olkit/toast';

/**
 * Thông báo nổi — bọc `OlToastService` của thư viện.
 *
 * ## Vì sao bọc lại thay vì dùng thẳng
 *
 * Không phải để đổi tên hàm cho khác. Ba việc thật:
 *
 * 1. **Vị trí và thời lượng thống nhất.** Mặc định của thư viện là góc dưới,
 *    5 giây. Nếu mỗi màn tự truyền `position` thì thông báo sẽ nhảy lung tung
 *    giữa các màn. Ở đây chốt một chỗ.
 * 2. **Thông báo lỗi không tự tắt.** Người dùng cần đọc kịp lỗi rồi mới đóng;
 *    lỗi trôi mất sau 5 giây là mất thông tin. Thành công thì ngược lại —
 *    trôi đi là đúng, người ta không cần xác nhận rằng việc đã xong.
 * 3. **Chỗ duy nhất để đổi về sau.** Muốn ghi log lỗi ra máy chủ, hay đổi vị
 *    trí trên di động, sửa ở đây chứ không đi sửa từng màn.
 *
 * ```ts
 * const notify = inject(NotifyService);
 *
 * notify.success('Đã lưu lớp học');
 * notify.error('Không tải được danh sách. Kiểm tra kết nối mạng.');
 * ```
 */
@Injectable({ providedIn: 'root' })
export class NotifyService {
  private readonly toast = inject(OlToastService);

  /**
   * Việc đã xong.
   *
   * Tự tắt sau 4 giây: người dùng vừa tự tay làm việc đó nên không cần đọc kỹ,
   * và một thông báo thành công nằm mãi trên màn hình sẽ che nội dung.
   */
  success(message: string): void {
    this.toast.success(message, { position: 'top-right', duration: 4000 });
  }

  /**
   * Có lỗi.
   *
   * `duration: 0` — **không tự tắt**. Người dùng phải đọc được lỗi rồi tự
   * đóng. Lỗi trôi mất sau vài giây là kiểu mất thông tin khó chịu nhất: người
   * ta biết vừa có gì đó hỏng nhưng không kịp đọc là hỏng gì.
   */
  error(message: string): void {
    this.toast.error(message, { position: 'top-right', duration: 0 });
  }

  /** Cảnh báo — việc chạy được nhưng có điều cần biết. Tắt sau 6 giây. */
  warning(message: string): void {
    this.toast.warning(message, { position: 'top-right', duration: 6000 });
  }

  /** Thông tin thuần. Tắt sau 4 giây. */
  info(message: string): void {
    this.toast.info(message, { position: 'top-right', duration: 4000 });
  }
}

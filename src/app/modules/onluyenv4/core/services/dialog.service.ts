import { Injectable, signal } from '@angular/core';
import type { AlertDialogTone } from '@edmicro/olkit/alert-dialog';

/**
 * Sắc thái hộp xác nhận — quyết định màu và icon.
 *
 * Dùng lại kiểu của thư viện thay vì tự khai: tự khai thì hai danh sách sẽ
 * trôi khỏi nhau (bản đầu ở đây viết `info`, nhưng thư viện dùng `brand`), và
 * TypeScript chỉ bắt được lúc truyền vào template chứ không lúc gọi hàm.
 */
export type ConfirmTone = AlertDialogTone;

/** Nội dung một hộp xác nhận. */
export interface ConfirmOptions {
  heading: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  /** Mặc định `danger`: phần lớn hộp xác nhận là để chặn thao tác phá huỷ. */
  tone?: ConfirmTone;
}

/** Hộp đang mở, kèm hàm trả lời để `confirm()` biết người dùng chọn gì. */
interface PendingConfirm extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

/**
 * Mở hộp xác nhận bằng mã, không cần khai `[(isOpen)]` ở từng component.
 *
 * ## Vì sao cần service này
 *
 * Thư viện olkit **không có dialog service**: `ol-modal` và `ol-alert-dialog`
 * mở bằng hai chiều `[(isOpen)]` ở component cha. Nghĩa là mỗi màn muốn hỏi
 * "bạn chắc chứ?" đều phải tự khai một signal, tự đặt `<ol-alert-dialog>` vào
 * template, tự nối hai nhánh `confirm`/`cancel`. Mười màn là mười bản sao của
 * cùng một đoạn.
 *
 * Service này giữ **một** hộp ở tầng khung ứng dụng. Màn nghiệp vụ chỉ gọi một
 * hàm và chờ kết quả.
 *
 * ```ts
 * const dialog = inject(DialogService);
 *
 * async remove(item: Item) {
 *   const ok = await dialog.confirm({
 *     heading: 'Xoá lớp học?',
 *     description: `Lớp "${item.name}" sẽ bị xoá vĩnh viễn.`,
 *   });
 *   if (!ok) return;
 *   // ... xoá thật
 * }
 * ```
 *
 * ## Vì sao trả `Promise` chứ không `Observable`
 *
 * Hộp xác nhận phát **đúng một** giá trị rồi đóng — không có luồng nào để huỷ
 * đăng ký hay nối tiếp. `await` đọc thẳng thành mạch trên dưới, còn
 * `subscribe` buộc phải lồng phần xử lý vào trong.
 *
 * ## Chỉ một hộp tại một thời điểm
 *
 * Gọi `confirm()` khi đang có hộp mở sẽ **trả lời `false` cho hộp cũ** rồi mở
 * hộp mới. Không xếp hàng: hai hộp xác nhận chồng nhau là dấu hiệu luồng thao
 * tác sai, và xếp hàng chỉ giấu lỗi đó đi. Trả `false` cho hộp cũ giữ cho lời
 * gọi đang chờ không treo mãi.
 */
@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly pending = signal<PendingConfirm | null>(null);

  /** Hộp đang mở, hoặc `null`. Khung ứng dụng đọc để vẽ. */
  readonly current = this.pending.asReadonly();

  /** Mở hộp xác nhận, chờ người dùng chọn. */
  confirm(options: ConfirmOptions): Promise<boolean> {
    // Hộp cũ chưa trả lời mà đã mở hộp mới — trả `false` để lời gọi kia thoát.
    this.pending()?.resolve(false);

    return new Promise<boolean>((resolve) => {
      this.pending.set({ tone: 'danger', ...options, resolve });
    });
  }

  /** Người dùng bấm nút xác nhận. Khung ứng dụng gọi. */
  accept(): void {
    const current = this.pending();
    if (!current) return;

    this.pending.set(null);
    current.resolve(true);
  }

  /** Người dùng huỷ, bấm ra ngoài, hoặc nhấn Esc. Khung ứng dụng gọi. */
  dismiss(): void {
    const current = this.pending();
    if (!current) return;

    this.pending.set(null);
    current.resolve(false);
  }
}

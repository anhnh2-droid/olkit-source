import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { OlButton, type ButtonColor } from '@edmicro/olkit/button';
import { OlIconShape, type IconShapeColor } from '@edmicro/olkit-icons';
import { OlModal } from '@edmicro/olkit/modal';
import { OlOverlayContainer } from '@edmicro/olkit/core';

/** Mức độ nặng nhẹ của việc sắp làm — quyết định màu icon và màu nút xác nhận. */
export type AlertDialogTone = 'danger' | 'warning' | 'brand';

/**
 * Hộp thoại bắt buộc trả lời: xoá, huỷ, rời trang khi chưa lưu.
 *
 * Chưa có node Figma — dựng từ `ol-modal` đang có chứ không viết lại lớp phủ,
 * bẫy focus hay phím Esc. Khác `ol-modal` ở ba điểm, và đó là lý do nó đáng
 * tồn tại riêng thay vì chỉ là một `ol-modal` cấu hình sẵn:
 *
 *   1. `role="alertdialog"` — bộ đọc màn hình đọc luôn phần mô tả, không cho
 *      lướt qua như hộp thoại thường.
 *   2. Không đóng được bằng bấm ra ngoài (`backdrop="static"`) và không có nút
 *      X. Người dùng buộc phải chọn một trong hai.
 *   3. Bố cục cố định: icon, tiêu đề, mô tả, hai nút. Không có slot nội dung
 *      tự do — nếu cần tự do thì dùng thẳng `ol-modal`.
 *
 * Nút huỷ đứng trước nút xác nhận để thao tác an toàn nằm gần tay hơn, và tô
 * màu trung tính (`tertiary`) để không tranh chấp sự chú ý với nút xác nhận —
 * chỉ một nút được phép nổi bật, nếu không người dùng phải dừng lại đọc.
 *
 * `[role]` phải viết dạng binding chứ không phải `role="alertdialog"` tĩnh:
 * thuộc tính tĩnh vừa gán vào input CỦA `ol-modal`, vừa nằm lại trên chính thẻ
 * `<ol-modal>` trong DOM — thành hai phần tử lồng nhau cùng khai `alertdialog`.
 * Build vẫn xanh, chỉ bộ đọc màn hình là đọc sai.
 */
@Component({
  selector: 'ol-alert-dialog',
  standalone: true,
  imports: [OlModal, OlButton, OlIconShape],
  template: `
    <!--
      showClose=false là BẮT BUỘC từ 2026-09-24: showClose đã TÁCH khỏi
      dismissible, nên chỉ tắt dismissible thì nút X VẪN hiện. Hộp thoại này
      buộc người dùng chọn một trong hai nút, không có lối thoát thứ ba.

      Hai bẫy đã mắc khi viết chú thích này, ghi lại: chú thích đặt XEN GIỮA
      danh sách thuộc tính làm hỏng build với NG1002; và dấu nháy ngược trong
      chú thích đóng template literal sớm, lỗi hiện ở dòng chẳng liên quan.
    -->
    <ol-modal
      [isOpen]="isOpen()"
      (isOpenChange)="isOpen.set($event)"
      [role]="'alertdialog'"
      [ariaLabel]="heading()"
      size="sm"
      [dismissible]="false"
      [showClose]="false"
      backdrop="static"
      (closed)="closed.emit()"
    >
      <div class="flex flex-col items-center gap-3 text-center">
        @if (icon()) {
          <ol-icon-shape [icon]="icon()" [color]="iconColor()" size="lg" type="circle" />
        }

        @if (heading()) {
          <p class="text-base font-semibold text-heading">{{ heading() }}</p>
        }

        @if (description()) {
          <p class="text-sm text-body">{{ description() }}</p>
        }
      </div>

      <div footer class="flex items-center justify-end gap-3">
        <ol-button color="tertiary" size="sm" (click)="onCancel()">{{ cancelText() }}</ol-button>
        <ol-button [color]="confirmColor()" size="sm" (click)="onConfirm()">
          {{ confirmText() }}
        </ol-button>
      </div>
    </ol-modal>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlAlertDialog {
  private readonly overlayContainer: OlOverlayContainer;

  /** Hàm gỡ khỏi ngăn xếp Escape. `null` khi đang đóng. */
  private releaseEscape: (() => void) | null = null;

  constructor() {
    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build

    this.overlayContainer = inject(OlOverlayContainer);
    /**
     * Tự vào ngăn xếp Escape, KHÔNG dựa vào `ol-modal` bên trong.
     *
     * Modal chỉ đăng ký khi `dismissible` bật, mà ở đây nó tắt để chặn bấm ra
     * ngoài — hộp thoại cảnh báo phải được trả lời bằng nút, không phải bấm
     * lạc chỗ. Nhưng WAI-ARIA đòi `alertdialog` đóng được bằng Esc, nên phải
     * tự đăng ký.
     *
     * Đóng bằng Esc rơi vào nhánh AN TOÀN (`onCancel`), không phải `confirm` —
     * phím thoát không được coi là đồng ý với một thao tác phá huỷ.
     */
    effect(() => {
      if (this.isOpen()) {
        this.releaseEscape ??= this.overlayContainer.register(() => this.onCancel());
      } else {
        this.releaseEscape?.();
        this.releaseEscape = null;
      }
    });
    // Bị huỷ khi đang mở (vd bọc `@if`): lớp mồ côi sẽ nuốt mọi phím Esc về sau.
    inject(DestroyRef).onDestroy(() => this.releaseEscape?.());
  }

  readonly isOpen = model<boolean>(false);

  /**
   * `heading` chứ không phải `title`: `title` là thuộc tính HTML có sẵn, đặt
   * trùng tên thì Angular vẫn chạy nhưng trình duyệt hiện thêm tooltip.
   */
  readonly heading = input<string>('');
  readonly description = input<string>('');

  readonly icon = input<string>('danger-triangle');
  readonly tone = input<AlertDialogTone>('danger');

  readonly confirmText = input<string>('Xác nhận');
  readonly cancelText = input<string>('Huỷ');

  readonly confirm = output<void>();
  readonly cancel = output<void>();
  readonly closed = output<void>();

  readonly iconColor = computed<IconShapeColor>(() => {
    switch (this.tone()) {
      case 'warning':
        return 'yellow';
      case 'brand':
        return 'brand';
      default:
        return 'red';
    }
  });

  readonly confirmColor = computed<ButtonColor>(() => {
    switch (this.tone()) {
      case 'warning':
        return 'warning';
      case 'brand':
        return 'brand';
      default:
        return 'danger';
    }
  });

  /**
   * Esc tương đương nút Huỷ.
   *
   * `ol-modal` chỉ nghe Esc khi `dismissible` bật, mà ở đây nó tắt để chặn bấm
   * ra ngoài — hệ quả là hộp thoại không thoát được bằng bàn phím. WAI-ARIA
   * đòi `alertdialog` phải đóng được bằng Esc, nên xử lý ở đây, và cho nó rơi
   * vào nhánh AN TOÀN chứ không phải nhánh xác nhận.
   */

  onConfirm(): void {
    this.confirm.emit();
    this.isOpen.set(false);
  }

  onCancel(): void {
    this.cancel.emit();
    this.isOpen.set(false);
  }
}

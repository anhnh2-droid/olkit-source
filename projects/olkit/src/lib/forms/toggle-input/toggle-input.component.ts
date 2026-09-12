import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { IconShapeComponent } from '../../icon-shape/icon-shape.component';
import { HelperComponent } from '../helper/helper.component';
import { LabelComponent } from '../label/label.component';
import { ToggleComponent } from '../toggle/toggle.component';

/** Công tắc đứng bên nào của hàng. Figma `Type=Default` để bên trái. */
export type TogglePosition = 'start' | 'end';

/**
 * Một hàng thẻ có công tắc — khớp Figma `ol-toggle-input` (#1149:54457), trục
 * `Type=[Default | Integration | Settings]` cùng năm cờ `Show label`,
 * `Show helper`, `Left icon`, `Right icon`, `Logo`.
 *
 * Đo từ Figma: thẻ đệm 16px, bo 12px (`rounded-md`), nền
 * `colors/background/bg-neutral-primary-soft`, viền 1px
 * `colors/border/border-default`. Công tắc cách phần chữ 10px khi đứng bên
 * trái (`Default`) và 64px khi đứng bên phải (`Integration`, `Settings`).
 * Trong phần chữ: icon cách chữ 10px, logo nằm trên đoạn mô tả cách 8px.
 *
 * Ba variant khác nhau đúng ở chỗ đặt công tắc và phần dẫn đầu, nên ở đây tách
 * thành hai trục độc lập (`togglePosition`, `align`) thay vì một trục `type` —
 * tổ hợp được nhiều hơn mà ít input hơn.
 *
 * Nhãn và chữ gợi ý dùng lại `ol-label` / `ol-helper`. Figma có thêm hai
 * component set `ol-label-toggle` (#1149:54502) và `ol-helper-toggle`
 * (#1149:54510), nhưng đo ra chúng trùng hoàn toàn với `ol-label-choice` và
 * `ol-helper-choice` — cùng 14px, cùng token. Ba cặp Figma chỉ là một cặp.
 *
 * Lệch còn lại: Figma để khoảng cách nhãn↔gợi ý là 4px ở `Default` nhưng 2px ở
 * `Settings`, và đoạn mô tả của `Integration` là 16px thay vì 14px. Ở đây dùng
 * 4px và 14px cho cả ba — thiết kế tự mâu thuẫn, không có bản đúng để theo.
 */
@Component({
  selector: 'ol-toggle-input',
  standalone: true,
  imports: [ToggleComponent, LabelComponent, HelperComponent, IconShapeComponent],
  templateUrl: './toggle-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleInputComponent {
  readonly checked = model<boolean>(false);
  readonly disabled = model<boolean>(false);

  readonly label = input<string>('');
  readonly helper = input<string>('');

  /** Id của ô đánh dấu, để `ol-label` trỏ `for` tới. */
  readonly inputId = input<string>('');

  /** Tên icon dẫn đầu — Figma bọc trong `ol-icon-shape` 36px. */
  readonly icon = input<string>('');

  readonly togglePosition = input<TogglePosition>('start');

  /** Figma `Settings` canh giữa theo chiều dọc, hai variant kia canh đầu. */
  readonly align = input<'start' | 'center'>('start');

  readonly cardClasses = computed(
    () =>
      'flex rounded-md border border-default bg-neutral-primary-soft p-4 ' +
      (this.align() === 'center' ? 'items-center ' : 'items-start ') +
      (this.togglePosition() === 'start' ? 'gap-2.5' : 'gap-16'),
  );
}

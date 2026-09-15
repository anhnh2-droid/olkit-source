import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OlIconShape, type IconShapeSize } from '../icon-shape/icon-shape.component';

export type EmptySize = 'sm' | 'base';

/**
 * Trạng thái rỗng — không có dữ liệu, không có kết quả tìm kiếm.
 *
 * Bản `base` theo Figma `ol-table-empty` (trang ⤷ Tables, đọc 2026-09-15):
 * padding dọc 64px ngang 24px, khoảng cách 8px, tiêu đề 18px Semi Bold,
 * mô tả 14px Regular, nút hành động 40px.
 *
 * Figma vẽ khung biểu tượng 56px tròn nền `bg-neutral-secondary-medium` bằng
 * frame tự vẽ, KHÔNG dùng `ol-icon-shape` — mà thang của component đó là
 * 16·24·36·48·64·96 nên không có 56. Dùng `lg` (48px), gần nhất mà vẫn là
 * component thật; đừng bịa cỡ 56 chỉ để khớp một frame vẽ tay.
 *
 * Bản `sm` rút từ `ol-autocomplete` (`p-3 text-center text-sm text-body-subtle`),
 * dùng bên trong bảng thả xuống.
 *
 * Nút hành động đi qua slot `[actions]` để nơi gọi tự đặt `ol-button` — cùng
 * lối với slot `[tags]` của `ol-helper`.
 */
@Component({
  selector: 'ol-empty',
  standalone: true,
  imports: [OlIconShape],
  template: `
    <div [class]="wrapperClasses()">
      @if (icon()) {
        <ol-icon-shape [icon]="icon()" [size]="iconSize()" color="gray" type="circle" />
      }

      @if (title()) {
        <p [class]="titleClasses()">{{ title() }}</p>
      }

      @if (description()) {
        <p class="max-w-sm text-sm text-body-subtle">{{ description() }}</p>
      }

      <ng-content select="[actions]" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlEmpty {
  readonly icon = input<string>('');
  readonly title = input<string>('');
  readonly description = input<string>('');
  readonly size = input<EmptySize>('base');

  readonly wrapperClasses = computed(
    () =>
      'flex flex-col items-center justify-center text-center ' +
      (this.size() === 'sm' ? 'gap-1.5 p-3' : 'gap-2 py-16 px-6'),
  );

  readonly titleClasses = computed(() =>
    this.size() === 'sm'
      ? 'text-sm font-medium text-heading'
      : 'text-lg font-semibold text-heading',
  );

  readonly iconSize = computed<IconShapeSize>(() => (this.size() === 'sm' ? 'sm' : 'lg'));
}

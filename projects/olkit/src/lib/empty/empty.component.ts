import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconShapeComponent, type IconShapeSize } from '../icon-shape/icon-shape.component';

export type EmptySize = 'sm' | 'base';

/**
 * Trạng thái rỗng — không có dữ liệu, không có kết quả tìm kiếm.
 *
 * Chưa có node Figma. Hình dạng rút từ chỗ duy nhất trong thư viện đang tự dựng
 * trạng thái rỗng: `ol-autocomplete` (`p-3 text-center text-sm text-body-subtle`
 * kèm một nút hành động). Đó là bản `sm`, dùng bên trong bảng thả xuống. Bản
 * `base` là cho giữa trang, chữ và khoảng cách lớn hơn.
 *
 * Nút hành động đi qua slot `[actions]` để nơi gọi tự đặt `ol-button` — cùng
 * lối với slot `[tags]` của `ol-helper`.
 */
@Component({
  selector: 'ol-empty',
  standalone: true,
  imports: [IconShapeComponent],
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
export class EmptyComponent {
  readonly icon = input<string>('');
  readonly title = input<string>('');
  readonly description = input<string>('');
  readonly size = input<EmptySize>('base');

  readonly wrapperClasses = computed(
    () =>
      'flex flex-col items-center justify-center text-center ' +
      (this.size() === 'sm' ? 'gap-1.5 p-3' : 'gap-3 p-8'),
  );

  readonly titleClasses = computed(() =>
    this.size() === 'sm'
      ? 'text-sm font-medium text-heading'
      : 'text-base font-semibold text-heading',
  );

  readonly iconSize = computed<IconShapeSize>(() => (this.size() === 'sm' ? 'sm' : 'lg'));
}

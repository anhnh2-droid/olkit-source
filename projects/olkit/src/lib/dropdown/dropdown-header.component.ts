import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Khối tiêu đề trên đỉnh danh sách chọn — khớp Figma `ol-dropdown-header`
 * (node 1149:39866, 5 biến thể: Text & helper, With avatar, Big avatar,
 * Selector, Form).
 * Component lo phần khung dùng chung; nội dung giàu hơn (avatar, form, ô chọn)
 * lắp qua <ng-content> theo đúng cách compose của thư viện.
 */
@Component({
  selector: 'ol-dropdown-header',
  standalone: true,
  template: `
    <div class="px-3 py-2 border-b border-default-subtle">
      @if (heading()) {
        <p class="truncate text-sm font-semibold text-heading">{{ heading() }}</p>
      }
      @if (helperText()) {
        <p class="truncate text-xs text-body-subtle">{{ helperText() }}</p>
      }
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class DropdownHeaderComponent {
  readonly heading = input<string>('');
  readonly helperText = input<string>('');
}

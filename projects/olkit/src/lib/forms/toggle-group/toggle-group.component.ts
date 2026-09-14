import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Khối xếp dọc các hàng `ol-toggle-input` — khớp Figma `ol-toggle-group`
 * (#1149:54513), khoảng cách 16px.
 *
 * Trong Figma đây là component set có ĐÚNG MỘT trục `Type` và KHÔNG có một
 * property nào khác, tức nó là khung trưng bày ba cách xếp hàng chứ không phải
 * một API. Phần API thật nằm ở `ol-toggle-input`. Nên ở đây chỉ giữ đúng phần
 * component hoá được: khoảng cách, và cái vai trò nhóm mà bộ đọc màn hình cần.
 *
 * Đừng nhầm với `toggle-group` của reui — bên đó là dãy nút chọn một/nhiều
 * kiểu segmented control, khác hẳn. Tên này theo Figma.
 */
@Component({
  selector: 'ol-toggle-group',
  standalone: true,
  template: `
    @if (label()) {
      <p class="mb-2 text-sm font-medium text-heading">{{ label() }}</p>
    }

    <div role="group" [attr.aria-label]="label() || null" class="flex flex-col gap-4">
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleGroupComponent {
  /** Tiêu đề nhóm. Rỗng thì không render, nhưng nhóm vẫn giữ `role="group"`. */
  readonly label = input<string>('');
}

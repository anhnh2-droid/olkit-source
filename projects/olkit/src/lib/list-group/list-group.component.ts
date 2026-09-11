import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Kiểu danh sách theo Figma `ol-list-group` (#1149:70444, trục Type).
 *
 *   divider  đường kẻ ngăn giữa các mục (mặc định — là hành vi sẵn có)
 *   default  không đường kẻ, các mục cách nhau 16px
 *   card     khối chứa nội dung: đệm 24px, các phần cách nhau 24px
 *   cta      như `default`, dùng cho danh sách hành động
 *
 * LỆCH FIGMA CÓ CHỦ ĐÍCH: Figma không vẽ vỏ cho `Divider`/`Default`/`CTA`,
 * nhưng code giữ nền trắng + viền + bo góc cho mọi kiểu vì đó là diện mạo sẵn
 * có của thư viện; bỏ đi sẽ đổi giao diện mọi nơi đang dùng. Cần thiết kế xác
 * nhận có bổ sung biến thể "danh sách có khung" hay không.
 */
export type ListGroupType = 'divider' | 'default' | 'card' | 'cta';

@Component({
  selector: 'ol-list-group',
  standalone: true,
  templateUrl: './list-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListGroupComponent {
  readonly type = input<ListGroupType>('divider');
}

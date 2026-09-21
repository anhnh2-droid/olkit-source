import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlTabs } from './tabs.component';
import { BadgeTheme } from '../badge/badge.component';

let nextTabId = 0;

@Component({
  selector: 'ol-tab-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tab-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
  },
})
export class OlTabItem {
  readonly tabId = input<string>(`ol-tab-${++nextTabId}`);
  readonly label = input<string>('');
  readonly title = input<string>(''); // fallback/alias for label
  readonly subtitle = input<string>('');
  readonly helper = input<string>(''); // alias for subtitle
  readonly icon = input<string | null>(null);
  readonly avatar = input<string | null>(null);
  readonly badge = input<string | number | null>(null);
  readonly badgeTheme = input<BadgeTheme>('brand');
  readonly disabled = input<boolean>(false);

  readonly displayLabel = computed(() => this.label() || this.title() || '');
  readonly displaySubtitle = computed(() => this.subtitle() || this.helper() || '');

  protected readonly hostClass = computed(() =>
    this.isActive() ? 'flex min-h-0 w-full flex-1 flex-col' : 'contents',
  );

  private readonly parentTabs = inject(
    forwardRef(() => OlTabs),
    { optional: true },
  );

  readonly isActive = computed(() => {
    if (!this.parentTabs) return false;
    const currentIdx = this.parentTabs.currentIndex();
    const items = this.parentTabs.items();
    return items[currentIdx] === this;
  });

  /**
   * Có dựng `role="tabpanel"` hay không (BUG-026).
   *
   * Ở chế độ `mobile` với các variant `default`/`pills`/`border-bottom`/
   * `underline`, `ol-tabs` render một `<select>` thay cho hàng tab — KHÔNG
   * sinh `role="tab"` nào. Panel vẫn khai `role="tabpanel"` +
   * `aria-labelledby="<tabId>"` thì nó thành **panel mồ côi**: vai trò đòi
   * phải có một `tab` điều khiển nó, mà `aria-labelledby` lại trỏ vào một id
   * KHÔNG TỒN TẠI trong DOM.
   *
   * ARIA hỏng tệ hơn không có ARIA: bộ đọc màn hình thông báo một cấu trúc
   * tab không hề tồn tại. Chế độ `<select>` đã tự có tên ("Chọn tab") nên bỏ
   * hẳn vai trò là đúng, không phải mất mát.
   *
   * Không có `parentTabs` (dùng `ol-tab-item` rời) thì giữ nguyên hành vi cũ.
   */
  readonly hasTabRole = computed(() => !this.parentTabs?.isMobileDropdown());
}

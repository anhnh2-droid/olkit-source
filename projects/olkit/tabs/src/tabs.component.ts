import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
  linkedSignal,
  model,
  output,
} from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlTabItem } from './tab-item.component';
import { OlIcon } from '@edmicro/olkit-icons';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlEdgeFade } from '@edmicro/olkit/core';

/**
 * Kiểu hiển thị nhóm tab.
 *
 * Figma `ol-tabs` trục Type có 7 giá trị (đọc 2026-09-16):
 *   Default · Pills · Button · Button group · Border bottom ·
 *   Vertical with list item · Vertical pills
 *
 * `boxed` và `vertical` là biến thể code THÊM — ngoài Figma nhưng CÓ nhánh
 * xử lý thật, giữ lại.
 *
 * `underline` là BÍ DANH của `border-bottom`: template đã xử lý nó ở 3 chỗ
 * (`variant() === 'border-bottom' || variant() === 'underline'`) mà union
 * lại thiếu — truyền vào là build đỏ dù mã chạy đúng. Nay khai đủ.
 *
 * `card` đã GỠ: chỉ khai trong union, KHÔNG nhánh nào xử lý. Đo DOM
 * (/tabs, 2026-09-16): `variant="card"` render class y hệt `default`.
 */
export type TabsVariant =
  | 'default'
  | 'underline'
  | 'border-bottom'
  | 'pills'
  | 'segmented'
  | 'button'
  | 'boxed'
  | 'button-group'
  | 'vertical'
  | 'vertical-pills'
  | 'vertical-list';
export type TabsSize = 'sm' | 'base' | 'lg';

@Component({
  selector: 'ol-tabs',
  standalone: true,
  imports: [CommonModule, FormsModule, OlIcon, OlBadge, OlEdgeFade, NgTemplateOutlet],
  templateUrl: './tabs.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class OlTabs {
  readonly variant = input<TabsVariant>('default');
  readonly size = input<TabsSize>('base');
  readonly fullWidth = input<boolean>(false);
  readonly mobile = input<boolean>(false);
  readonly mobileDropdown = input<boolean>(false);
  readonly selectedIndex = model<number>(0);
  readonly activeTab = model<number | string>(0); // compatibility alias

  readonly tabChange = output<{ index: number; id?: string; title: string }>();

  readonly items = contentChildren(OlTabItem);

  /**
   * Giá trị đổi SAU CÙNG giữa `selectedIndex` và bí danh `activeTab`. Lần đầu thì cái nào khác
   * mặc định (0) là ý người dùng.
   *
   * Không so "khác 0" ở mọi lần: `selectTab()` ghi cả hai, nên sau khi bấm tab 3 mà cha đưa
   * `selectedIndex` về 0 thì `activeTab` vẫn 3 và hàng tab đứng yên ở tab 3.
   */
  private readonly latest = linkedSignal<
    { index: number; alias: number | string },
    number | string
  >({
    source: () => ({ index: this.selectedIndex(), alias: this.activeTab() }),
    computation: (now, previous) => {
      if (!previous) return now.index || now.alias;
      if (now.index !== previous.source.index) return now.index;
      return now.alias !== previous.source.alias ? now.alias : previous.value;
    },
  });

  /** Tab đang xem. `activeTab` nhận cả `tabId`; id lạ thì theo `selectedIndex`. */
  readonly currentIndex = computed(() => {
    const value = this.latest();
    if (typeof value === 'number') return value;
    const found = this.items().findIndex((item) => item.tabId() === value);
    return found >= 0 ? found : (this.selectedIndex() ?? 0);
  });

  readonly currentItem = computed(() => {
    const items = this.items();
    const idx = this.currentIndex();
    return items[idx] || null;
  });

  readonly isMobileDropdown = computed(() => {
    if (this.mobile()) {
      return (
        this.variant() === 'default' ||
        this.variant() === 'pills' ||
        this.variant() === 'border-bottom' ||
        this.variant() === 'underline'
      );
    }
    return this.mobileDropdown();
  });

  readonly isVertical = computed(() => {
    if (this.mobile()) {
      return (
        this.variant() === 'button' ||
        this.variant() === 'boxed' ||
        this.variant() === 'button-group' ||
        this.variant() === 'vertical' ||
        this.variant() === 'vertical-pills' ||
        this.variant() === 'vertical-list'
      );
    }
    return (
      this.variant() === 'vertical' ||
      this.variant() === 'vertical-pills' ||
      this.variant() === 'vertical-list'
    );
  });

  readonly sizeClasses = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'py-1.5 px-3 text-xs gap-1.5';
      case 'lg':
        return 'py-3.5 px-6 text-base gap-2.5';
      case 'base':
      default:
        return 'py-2.5 px-4 text-sm gap-2';
    }
  });

  selectTab(index: number): void {
    const items = this.items();
    if (index < 0 || index >= items.length) return;
    if (items[index]?.disabled()) return;

    this.selectedIndex.set(index);
    this.activeTab.set(index);

    const item = items[index];
    if (item) {
      this.tabChange.emit({
        index,
        id: item.tabId(),
        title: item.displayLabel(),
      });
    }
  }

  show(indexOrId: number | string): void {
    if (typeof indexOrId === 'number') {
      this.selectTab(indexOrId);
    } else {
      const idx = this.items().findIndex((it) => it.tabId() === indexOrId);
      if (idx >= 0) this.selectTab(idx);
    }
  }

  nextTab(): void {
    const items = this.items();
    if (items.length > 0) {
      let next = (this.currentIndex() + 1) % items.length;
      while (items[next]?.disabled() && next !== this.currentIndex()) {
        next = (next + 1) % items.length;
      }
      this.selectTab(next);
    }
  }

  prevTab(): void {
    const items = this.items();
    if (items.length > 0) {
      let prev = (this.currentIndex() - 1 + items.length) % items.length;
      while (items[prev]?.disabled() && prev !== this.currentIndex()) {
        prev = (prev - 1 + items.length) % items.length;
      }
      this.selectTab(prev);
    }
  }
}

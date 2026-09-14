import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
  model,
  output,
} from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { TabItemComponent } from './tab-item.component';
import { IconComponent } from '../icon/icon.component';
import { BadgeComponent } from '../badge/badge.component';

export type TabsVariant =
  | 'default'
  | 'underline'
  | 'border-bottom'
  | 'pills'
  | 'button'
  | 'boxed'
  | 'button-group'
  | 'vertical'
  | 'vertical-pills'
  | 'vertical-list'
  | 'card';
export type TabsSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ol-tabs',
  standalone: true,
  imports: [CommonModule, IconComponent, BadgeComponent, NgTemplateOutlet],
  templateUrl: './tabs.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class TabsComponent {
  readonly variant = input<TabsVariant>('default');
  readonly size = input<TabsSize>('md');
  readonly fullWidth = input<boolean>(false);
  readonly mobile = input<boolean>(false);
  readonly mobileDropdown = input<boolean>(false);
  readonly selectedIndex = model<number>(0);
  readonly activeTab = model<number | string>(0); // compatibility alias

  readonly tabChange = output<{ index: number; id?: string; title: string }>();

  readonly items = contentChildren(TabItemComponent);

  readonly currentIndex = computed(() => {
    const sel = this.selectedIndex();
    if (typeof sel === 'number') return sel;
    const act = this.activeTab();
    if (typeof act === 'number') return act;
    const found = this.items().findIndex((item) => item.tabId() === act);
    return found >= 0 ? found : 0;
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
      case 'md':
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

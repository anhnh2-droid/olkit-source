import { ChangeDetectionStrategy, Component, computed, contentChildren, input, model, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabItemComponent } from './tab-item.component';

export type TabsVariant = 'underline' | 'pills' | 'card';

@Component({
  selector: 'ol-tabs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tabs.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class TabsComponent {
  readonly activeTab = model<number | string>(0);
  readonly variant = input<TabsVariant>('underline');

  readonly tabChange = output<{ index: number; id?: string; title: string }>();

  readonly items = contentChildren(TabItemComponent);

  readonly currentIndex = computed(() => {
    const val = this.activeTab();
    const items = this.items();
    if (typeof val === 'number') {
      return val;
    }
    const found = items.findIndex((item) => item.tabId() === val);
    return found >= 0 ? found : 0;
  });

  selectTab(indexOrId: number | string): void {
    const items = this.items();
    let idx = 0;
    if (typeof indexOrId === 'number') {
      idx = Math.max(0, Math.min(indexOrId, items.length - 1));
      this.activeTab.set(idx);
    } else {
      const found = items.findIndex((item) => item.tabId() === indexOrId);
      if (found >= 0) {
        idx = found;
        this.activeTab.set(indexOrId);
      }
    }

    const item = items[idx];
    if (item) {
      this.tabChange.emit({
        index: idx,
        id: item.tabId(),
        title: item.title(),
      });
    }
  }

  show(indexOrId: number | string): void {
    this.selectTab(indexOrId);
  }

  nextTab(): void {
    const items = this.items();
    if (items.length > 0) {
      const next = (this.currentIndex() + 1) % items.length;
      this.selectTab(next);
    }
  }

  prevTab(): void {
    const items = this.items();
    if (items.length > 0) {
      const prev = (this.currentIndex() - 1 + items.length) % items.length;
      this.selectTab(prev);
    }
  }

  getActiveTab(): TabItemComponent | undefined {
    return this.items()[this.currentIndex()];
  }
}

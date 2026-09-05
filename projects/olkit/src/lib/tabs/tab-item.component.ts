import { ChangeDetectionStrategy, Component, computed, forwardRef, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabsComponent } from './tabs.component';

let nextTabId = 0;

@Component({
  selector: 'ol-tab-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tab-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class TabItemComponent {
  readonly tabId = input<string>(`ol-tab-${++nextTabId}`);
  readonly title = input<string>('');
  readonly disabled = input<boolean>(false);
  readonly badge = input<string>();

  private readonly parentTabs = inject(forwardRef(() => TabsComponent), { optional: true });

  readonly isActive = computed(() => {
    if (!this.parentTabs) return false;
    const active = this.parentTabs.activeTab();
    if (typeof active === 'number') {
      const items = this.parentTabs.items();
      return items[active] === this;
    }
    return active === this.tabId();
  });
}

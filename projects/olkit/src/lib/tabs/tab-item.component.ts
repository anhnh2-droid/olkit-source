import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabsComponent } from './tabs.component';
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
export class TabItemComponent {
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
    forwardRef(() => TabsComponent),
    { optional: true },
  );

  readonly isActive = computed(() => {
    if (!this.parentTabs) return false;
    const currentIdx = this.parentTabs.currentIndex();
    const items = this.parentTabs.items();
    return items[currentIdx] === this;
  });
}

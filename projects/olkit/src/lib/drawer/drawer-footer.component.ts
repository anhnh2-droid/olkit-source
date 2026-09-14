import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Khớp trục `Type` của Figma ol-drawer-footer (node 1149:37232). */
export type DrawerFooterLayout = 'two-buttons' | 'three-buttons' | 'stacked' | 'buttons-links';

/**
 * Dải nút hành động cuối Drawer — khớp Figma `ol-drawer-footer`.
 * Figma có 4 biến thể trên 2 breakpoint: Two buttons / 3 buttons /
 * 3 buttons stacked (Mobile) / Buttons & links.
 * Nút thật do nơi dùng truyền vào qua <ng-content>; component này lo bố cục.
 */
@Component({
  selector: 'ol-drawer-footer',
  standalone: true,
  template: `
    <div class="border-t border-default pt-4" [class]="layoutClasses()">
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block mt-auto' },
})
export class DrawerFooterComponent {
  readonly layout = input<DrawerFooterLayout>('two-buttons');

  readonly layoutClasses = computed(() => {
    switch (this.layout()) {
      case 'stacked':
        return 'flex flex-col gap-2';
      case 'three-buttons':
        return 'grid grid-cols-3 gap-2';
      case 'buttons-links':
        return 'flex items-center justify-between gap-3';
      default:
        return 'grid grid-cols-2 gap-3';
    }
  });
}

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
    <!-- PHẲNG, không đường kẻ — CỐ Ý LỆCH FIGMA (2026-09-23), xem ol-modal-footer. -->
    <div footer-frame class="py-3" [class]="layoutClasses()">
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block mt-auto',
    '[class]':
      "sticky() ? 'sticky -bottom-3 -mb-3 -mx-[var(--ol-overlay-padding,0.75rem)] px-[var(--ol-overlay-padding,0.75rem)] z-raised border-t border-default bg-neutral-primary' : ''",
  },
})
export class OlDrawerFooter {
  readonly layout = input<DrawerFooterLayout>('two-buttons');

  /**
   * Ghim khi thân ngăn kéo cuộn. Mặc định tắt: nền ghim là `bg-neutral-primary`,
   * ngăn kéo đổi nền qua `panelClass` sẽ lộ mảng khác màu.
   */
  readonly sticky = input<boolean>(false);

  readonly layoutClasses = computed(() => {
    switch (this.layout()) {
      case 'stacked':
        return 'flex flex-col gap-2';
      case 'three-buttons':
        return 'grid grid-cols-3 gap-2 [&_ol-button]:w-full [&_ol-button>button]:w-full';
      case 'buttons-links':
        return 'flex items-center justify-between gap-3';
      default:
        return 'grid grid-cols-2 gap-3 [&_ol-button]:w-full [&_ol-button>button]:w-full';
    }
  });
}

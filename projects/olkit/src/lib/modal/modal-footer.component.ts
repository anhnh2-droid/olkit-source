import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Khớp trục `Type` của Figma ol-modal-footer (node 1149:71444). */
export type ModalFooterLayout = 'buttons' | 'three-buttons' | 'buttons-links' | 'pagination';

/**
 * Dải nút hành động cuối Modal — khớp Figma `ol-modal-footer`.
 * Figma có 4 biến thể: Buttons, 3 buttons, Buttons & links, Pagination.
 * Nút thật do nơi dùng truyền vào qua <ng-content>; component lo bố cục.
 */
@Component({
  selector: 'ol-modal-footer',
  standalone: true,
  template: `
    <div class="p-5 border-t border-default-subtle bg-neutral-secondary" [class]="layoutClasses()">
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ModalFooterComponent {
  readonly layout = input<ModalFooterLayout>('buttons');

  readonly layoutClasses = computed(() => {
    switch (this.layout()) {
      case 'three-buttons':
        return 'grid grid-cols-3 gap-2';
      case 'buttons-links':
      case 'pagination':
        return 'flex items-center justify-between gap-3';
      default:
        return 'flex items-center justify-end gap-3';
    }
  });
}

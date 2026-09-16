import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Khớp trục `Type` của Figma ol-modal-footer (node 1149:71444). */
export type ModalFooterLayout = 'buttons' | 'three-buttons' | 'buttons-links' | 'pagination';

/**
 * Dải nút hành động cuối Modal — khớp Figma `ol-modal-footer`.
 * Figma có 4 biến thể: Buttons, 3 buttons, Buttons & links, Pagination.
 * Nút thật do nơi dùng truyền vào qua <ng-content>; component lo bố cục.
 *
 * KHÔNG lắp vào slot `[footer]` của `ol-modal`. Slot đó ĐÃ nằm sẵn trong một
 * khung `p-5 border-t bg-neutral-secondary` do chính `ol-modal` dựng, nên lắp
 * thêm component này vào là LỒNG HAI KHUNG. Đo /modal (2026-09-16): đệm cộng
 * dồn 20 + 20 = 40px, hai viền trên 1px chồng nhau, nền lặp hai lần.
 *
 * Dùng nó khi tự dựng hộp thoại (không qua `ol-modal`), hoặc trong `ol-drawer`
 * — `ol-drawer` chỉ có `<ng-content />` TRẦN nên ghép vừa khít. Đó là lý do
 * `ol-drawer-footer` dùng được 9 lượt trong docs còn cái này 0 lượt.
 *
 * Với `ol-modal`, cách đúng là truyền nút trực tiếp: `<div footer>…</div>`.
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
export class OlModalFooter {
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

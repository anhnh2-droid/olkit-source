import { ChangeDetectionStrategy, Component, contentChildren, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccordionItemComponent } from './accordion-item.component';

@Component({
  selector: 'ol-accordion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './accordion.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class AccordionComponent {
  readonly flush = input<boolean>(false);
  readonly alwaysOpen = input<boolean>(false);

  readonly items = contentChildren(AccordionItemComponent);

  /**
   * Xử lý khi một item con được mở ra
   */
  handleItemToggle(activeItem: AccordionItemComponent): void {
    if (!this.alwaysOpen() && activeItem.isOpen()) {
      for (const item of this.items()) {
        if (item !== activeItem && item.isOpen()) {
          item.close();
        }
      }
    }
  }

  getItem(indexOrId: number | string): AccordionItemComponent | undefined {
    const items = this.items();
    if (typeof indexOrId === 'number') {
      return items[indexOrId];
    }
    return items.find((item) => item.itemId() === indexOrId);
  }

  open(indexOrId: number | string): void {
    const item = this.getItem(indexOrId);
    if (item) {
      item.open();
    }
  }

  close(indexOrId: number | string): void {
    const item = this.getItem(indexOrId);
    if (item) {
      item.close();
    }
  }

  toggle(indexOrId: number | string): void {
    const item = this.getItem(indexOrId);
    if (item) {
      item.toggle();
    }
  }

  openAll(): void {
    for (const item of this.items()) {
      item.open();
    }
  }

  closeAll(): void {
    for (const item of this.items()) {
      item.close();
    }
  }
}

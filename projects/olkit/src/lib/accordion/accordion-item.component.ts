import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccordionComponent } from './accordion.component';
import { IconComponent } from '../icon';

let nextItemId = 0;

@Component({
  selector: 'ol-accordion-item',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './accordion-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class AccordionItemComponent {
  readonly itemId = input<string>(`ol-accordion-item-${++nextItemId}`);
  readonly title = input<string>('');
  readonly isOpen = model<boolean>(false);

  readonly opened = output<void>();
  readonly closed = output<void>();

  private readonly parentAccordion = inject(
    forwardRef(() => AccordionComponent),
    { optional: true },
  );

  open(): void {
    if (!this.isOpen()) {
      this.isOpen.set(true);
      this.opened.emit();
      this.parentAccordion?.handleItemToggle(this);
    }
  }

  close(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.closed.emit();
    }
  }

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }
}

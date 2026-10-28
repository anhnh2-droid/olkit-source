import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { OlAccordion } from './accordion.component';
let nextItemId = 0;
@Component({
  selector: 'ol-accordion-item',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './accordion-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
    '[class.opacity-60]': 'disabled()',
  },
  providers: [
    provideOlIcons({
      'chevron-down':
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m6 9l6 6l6-6"/></svg>',
    }),
  ],
  styles: [
    `
      .accordion-content {
        display: grid;
        grid-template-rows: 0fr;
        opacity: 0;
        overflow: hidden;
        transition:
          grid-template-rows 300ms cubic-bezier(0.4, 0, 0.2, 1),
          opacity 300ms cubic-bezier(0.4, 0, 0.2, 1);
      }
      .accordion-content.open {
        grid-template-rows: 1fr;
        opacity: 1;
      }
      .accordion-content-inner {
        min-height: 0;
      }
    `,
  ],
})
export class OlAccordionItem {
  private readonly parentAccordion = inject(
    forwardRef(() => OlAccordion),
    { optional: true },
  );
  // Inputs
  readonly title = input.required<string>();
  readonly disabled = input<boolean>(false);
  readonly itemId = input<string>(`ol-accordion-item-${++nextItemId}`);
  // Model for two-way binding
  readonly isOpen = model<boolean>(false);
  // Outputs
  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly isSeparated = computed(() => this.parentAccordion?.variant() === 'separated');
  readonly isFlush = computed(() => this.parentAccordion?.variant() === 'flush');
  // Computed IDs for ARIA
  readonly headerId = computed(() => `${this.itemId()}-header`);
  readonly contentId = computed(() => `${this.itemId()}-content`);
  // Computed classes matching Figma Specs (Node 3282:18777)
  readonly headerClasses = computed(() => {
    const isFlush = this.isFlush();
    const padding = isFlush ? 'px-0 py-4' : 'px-5 py-4';
    const base = `w-full flex items-center justify-between gap-4 ${padding} text-left transition-colors`;
    const interactive = !this.disabled()
      ? 'hover:bg-neutral-tertiary focus:outline-hidden cursor-pointer'
      : 'cursor-not-allowed opacity-60';
    const state = this.isOpen()
      ? isFlush
        ? 'text-heading font-semibold'
        : 'bg-neutral-tertiary/80 text-heading font-semibold'
      : isFlush
        ? 'text-body font-medium'
        : 'bg-neutral-primary text-body font-medium';
    return `${base} ${interactive} ${state}`;
  });
  readonly chevronClasses = computed(() => {
    const base = 'text-fg-disabled transition-transform duration-200 shrink-0';
    const rotation = this.isOpen() ? 'rotate-180 text-body' : 'rotate-0';
    return `${base} ${rotation}`;
  });
  readonly contentClasses = computed(() => {
    const base = 'accordion-content';
    const state = this.isOpen() ? 'open' : '';
    return `${base} ${state}`;
  });
  readonly bodyClasses = computed(() => {
    if (this.isFlush()) {
      return 'px-0 pt-1 pb-4 text-base text-body leading-relaxed';
    }
    return 'border-t border-default px-5 py-4 text-base text-body bg-neutral-primary leading-relaxed';
  });
  // Methods
  toggle(): void {
    if (!this.disabled()) {
      const newState = !this.isOpen();
      this.isOpen.set(newState);
      if (newState) {
        this.opened.emit();
        this.parentAccordion?.handleItemOpened(this);
      } else {
        this.closed.emit();
      }
    }
  }
  open(): void {
    if (!this.disabled() && !this.isOpen()) {
      this.isOpen.set(true);
      this.opened.emit();
      this.parentAccordion?.handleItemOpened(this);
    }
  }
  close(): void {
    if (!this.disabled() && this.isOpen()) {
      this.isOpen.set(false);
      this.closed.emit();
    }
  }
}

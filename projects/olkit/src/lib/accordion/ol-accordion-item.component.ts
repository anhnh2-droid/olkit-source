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
import { IconComponent } from '../icon';
import { OlAccordionComponent } from './ol-accordion.component';

let nextItemId = 0;

@Component({
  selector: 'ol-accordion-item',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './ol-accordion-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
    '[class.opacity-60]': 'disabled()',
  },
  styles: [`
    .accordion-content {
      display: grid;
      grid-template-rows: 0fr;
      opacity: 0;
      overflow: hidden;
      transition: grid-template-rows 300ms cubic-bezier(0.4, 0, 0.2, 1),
                  opacity 300ms cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .accordion-content.open {
      grid-template-rows: 1fr;
      opacity: 1;
    }
    
    .accordion-content-inner {
      min-height: 0;
    }
  `],
})
export class OlAccordionItemComponent {
  private readonly parentAccordion = inject(forwardRef(() => OlAccordionComponent), { optional: true });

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
      ? 'hover:bg-gray-50 dark:hover:bg-slate-800/60 focus:outline-hidden cursor-pointer'
      : 'cursor-not-allowed opacity-60';
      
    const state = this.isOpen() 
      ? (isFlush ? 'text-gray-900 dark:text-white font-semibold' : 'bg-gray-50 dark:bg-slate-800/80 text-gray-900 dark:text-white font-semibold')
      : (isFlush ? 'text-gray-700 dark:text-gray-300 font-medium' : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-200 font-medium');
    
    return `${base} ${interactive} ${state}`;
  });
  
  readonly chevronClasses = computed(() => {
    const base = 'text-gray-400 dark:text-gray-500 transition-transform duration-200 shrink-0';
    const rotation = this.isOpen() ? 'rotate-180 text-gray-700 dark:text-gray-200' : 'rotate-0';
    
    return `${base} ${rotation}`;
  });
  
  readonly contentClasses = computed(() => {
    const base = 'accordion-content';
    const state = this.isOpen() ? 'open' : '';
    
    return `${base} ${state}`;
  });

  readonly bodyClasses = computed(() => {
    if (this.isFlush()) {
      return 'px-0 pt-1 pb-4 text-base text-gray-600 dark:text-gray-300 leading-relaxed';
    }
    return 'border-t border-gray-200 dark:border-slate-700 px-5 py-4 text-base text-gray-600 dark:text-gray-300 bg-white dark:bg-slate-900 leading-relaxed';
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

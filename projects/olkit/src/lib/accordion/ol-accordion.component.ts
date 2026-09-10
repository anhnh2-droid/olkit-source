import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  HostListener,
  input,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAccordionItemComponent } from './ol-accordion-item.component';

export type AccordionVariant = 'bordered' | 'flush' | 'separated';

@Component({
  selector: 'ol-accordion',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="accordionClasses()" role="region">
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
    '[attr.aria-multiselectable]': 'multiple()',
  },
})
export class OlAccordionComponent {
  // Inputs
  readonly multiple = input<boolean>(false); // Allow multiple items open (alwaysOpen)
  readonly variant = input<AccordionVariant>('bordered');
  
  // Query child items
  readonly items = contentChildren(OlAccordionItemComponent);
  
  // Computed classes based on variant
  readonly accordionClasses = computed(() => {
    const v = this.variant();
    
    switch (v) {
      case 'bordered':
        return 'border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-2xs divide-y divide-gray-200 dark:divide-slate-700';
      
      case 'flush':
        return 'border-b border-gray-200 dark:border-slate-700 divide-y divide-gray-200 dark:divide-slate-700 bg-transparent';
      
      case 'separated':
        return 'space-y-3';
      
      default:
        return 'border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-2xs divide-y divide-gray-200 dark:divide-slate-700';
    }
  });

  handleItemOpened(openedItem: OlAccordionItemComponent): void {
    if (!this.multiple()) {
      this.items().forEach((item) => {
        if (item !== openedItem && item.isOpen()) {
          item.close();
        }
      });
    }
  }
  
  /**
   * Keyboard navigation
   */
  @HostListener('keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    
    // Only handle if target is an accordion header button
    if (target.tagName !== 'BUTTON' || !target.getAttribute('aria-controls')) {
      return;
    }
    
    const itemsList = this.items();
    const currentIndex = itemsList.findIndex(item => 
      target.id === item.headerId()
    );
    
    if (currentIndex === -1) return;
    
    let nextIndex: number | null = null;
    
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        nextIndex = (currentIndex + 1) % itemsList.length;
        break;
      
      case 'ArrowUp':
        event.preventDefault();
        nextIndex = (currentIndex - 1 + itemsList.length) % itemsList.length;
        break;
      
      case 'Home':
        event.preventDefault();
        nextIndex = 0;
        break;
      
      case 'End':
        event.preventDefault();
        nextIndex = itemsList.length - 1;
        break;
    }
    
    if (nextIndex !== null) {
      const nextItem = itemsList[nextIndex];
      const nextButton = document.getElementById(nextItem.headerId());
      nextButton?.focus();
    }
  }
  
  // Public API methods
  
  getItem(indexOrId: number | string): OlAccordionItemComponent | undefined {
    const itemsList = this.items();
    if (typeof indexOrId === 'number') {
      return itemsList[indexOrId];
    }
    return itemsList.find((item) => item.itemId() === indexOrId);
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
    this.items().forEach(item => item.open());
  }
  
  closeAll(): void {
    this.items().forEach(item => item.close());
  }
}

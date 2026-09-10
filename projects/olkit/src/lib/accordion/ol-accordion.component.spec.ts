import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { OlAccordionComponent } from './ol-accordion.component';
import { OlAccordionItemComponent } from './ol-accordion-item.component';

describe('OlAccordionComponent', () => {
  let component: OlAccordionComponent;
  let fixture: ComponentFixture<OlAccordionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlAccordionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OlAccordionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Inputs', () => {
    it('should accept multiple input', () => {
      fixture.componentRef.setInput('multiple', true);
      expect(component.multiple()).toBe(true);
    });

    it('should default multiple to false', () => {
      expect(component.multiple()).toBe(false);
    });

    it('should accept variant input', () => {
      fixture.componentRef.setInput('variant', 'flush');
      expect(component.variant()).toBe('flush');
    });

    it('should default variant to bordered', () => {
      expect(component.variant()).toBe('bordered');
    });
  });

  describe('Variant Styling', () => {
    it('should apply bordered classes', () => {
      fixture.componentRef.setInput('variant', 'bordered');
      const classes = component.accordionClasses();
      
      expect(classes).toContain('border');
      expect(classes).toContain('rounded-xl');
      expect(classes).toContain('overflow-hidden');
    });

    it('should apply flush classes', () => {
      fixture.componentRef.setInput('variant', 'flush');
      const classes = component.accordionClasses();
      
      expect(classes).toContain('border-b');
      expect(classes).toContain('divide-y');
    });

    it('should apply separated classes', () => {
      fixture.componentRef.setInput('variant', 'separated');
      const classes = component.accordionClasses();
      
      expect(classes).toContain('space-y-3');
    });
  });

  describe('ARIA Attributes', () => {
    it('should set aria-multiselectable to false when multiple is false', () => {
      fixture.componentRef.setInput('multiple', false);
      fixture.detectChanges();
      
      expect(fixture.nativeElement.getAttribute('aria-multiselectable')).toBe('false');
    });

    it('should set aria-multiselectable to true when multiple is true', () => {
      fixture.componentRef.setInput('multiple', true);
      fixture.detectChanges();
      
      expect(fixture.nativeElement.getAttribute('aria-multiselectable')).toBe('true');
    });
  });

  describe('ContentChildren Query', () => {
    it('should query child items', () => {
      @Component({
        template: `
          <ol-accordion>
            <ol-accordion-item title="Item 1" />
            <ol-accordion-item title="Item 2" />
          </ol-accordion>
        `,
        standalone: true,
        imports: [OlAccordionComponent, OlAccordionItemComponent],
      })
      class TestHostComponent {}

      const hostFixture = TestBed.createComponent(TestHostComponent);
      hostFixture.detectChanges();
      
      const accordion = hostFixture.debugElement.children[0].componentInstance as OlAccordionComponent;
      expect(accordion.items().length).toBe(2);
    });
  });

  describe('Single Mode (multiple=false)', () => {
    @Component({
      template: `
        <ol-accordion [multiple]="false">
          <ol-accordion-item title="Item 1" #item1 />
          <ol-accordion-item title="Item 2" #item2 />
          <ol-accordion-item title="Item 3" #item3 />
        </ol-accordion>
      `,
      standalone: true,
      imports: [OlAccordionComponent, OlAccordionItemComponent],
    })
    class SingleModeTestComponent {}

    it('should close other items when one opens', () => {
      const hostFixture = TestBed.createComponent(SingleModeTestComponent);
      hostFixture.detectChanges();
      
      const accordion = hostFixture.debugElement.children[0].componentInstance as OlAccordionComponent;
      const items = accordion.items();
      
      // Open first item
      items[0].open();
      hostFixture.detectChanges();
      expect(items[0].isOpen()).toBe(true);
      
      // Open second item
      items[1].open();
      hostFixture.detectChanges();
      
      // First should be closed, second should be open
      expect(items[0].isOpen()).toBe(false);
      expect(items[1].isOpen()).toBe(true);
    });

    it('should handle toggle correctly', () => {
      const hostFixture = TestBed.createComponent(SingleModeTestComponent);
      hostFixture.detectChanges();
      
      const accordion = hostFixture.debugElement.children[0].componentInstance as OlAccordionComponent;
      const items = accordion.items();
      
      items[0].toggle();
      expect(items[0].isOpen()).toBe(true);
      
      items[1].toggle();
      expect(items[0].isOpen()).toBe(false);
      expect(items[1].isOpen()).toBe(true);
    });
  });

  describe('Multiple Mode (multiple=true)', () => {
    @Component({
      template: `
        <ol-accordion [multiple]="true">
          <ol-accordion-item title="Item 1" />
          <ol-accordion-item title="Item 2" />
          <ol-accordion-item title="Item 3" />
        </ol-accordion>
      `,
      standalone: true,
      imports: [OlAccordionComponent, OlAccordionItemComponent],
    })
    class MultipleModeTestComponent {}

    it('should allow multiple items to be open', () => {
      const hostFixture = TestBed.createComponent(MultipleModeTestComponent);
      hostFixture.detectChanges();
      
      const accordion = hostFixture.debugElement.children[0].componentInstance as OlAccordionComponent;
      const items = accordion.items();
      
      items[0].open();
      items[1].open();
      items[2].open();
      
      expect(items[0].isOpen()).toBe(true);
      expect(items[1].isOpen()).toBe(true);
      expect(items[2].isOpen()).toBe(true);
    });
  });

  describe('Public API Methods', () => {
    @Component({
      template: `
        <ol-accordion>
          <ol-accordion-item title="Item 1" itemId="item-1" />
          <ol-accordion-item title="Item 2" itemId="item-2" />
          <ol-accordion-item title="Item 3" itemId="item-3" />
        </ol-accordion>
      `,
      standalone: true,
      imports: [OlAccordionComponent, OlAccordionItemComponent],
    })
    class ApiTestComponent {}

    @Component({
      template: `
        <ol-accordion [multiple]="true">
          <ol-accordion-item title="Item 1" itemId="item-1" />
          <ol-accordion-item title="Item 2" itemId="item-2" />
          <ol-accordion-item title="Item 3" itemId="item-3" />
        </ol-accordion>
      `,
      standalone: true,
      imports: [OlAccordionComponent, OlAccordionItemComponent],
    })
    class MultiApiTestComponent {}

    let hostFixture: ComponentFixture<ApiTestComponent>;
    let accordion: OlAccordionComponent;

    beforeEach(() => {
      hostFixture = TestBed.createComponent(ApiTestComponent);
      hostFixture.detectChanges();
      accordion = hostFixture.debugElement.children[0].componentInstance;
    });

    describe('getItem', () => {
      it('should get item by index', () => {
        const item = accordion.getItem(0);
        expect(item).toBeTruthy();
        expect(item?.title()).toBe('Item 1');
      });

      it('should get item by id', () => {
        const item = accordion.getItem('item-2');
        expect(item).toBeTruthy();
        expect(item?.title()).toBe('Item 2');
      });

      it('should return undefined for invalid index', () => {
        const item = accordion.getItem(10);
        expect(item).toBeUndefined();
      });

      it('should return undefined for invalid id', () => {
        const item = accordion.getItem('nonexistent');
        expect(item).toBeUndefined();
      });
    });

    describe('open', () => {
      it('should open item by index', () => {
        accordion.open(0);
        const item = accordion.getItem(0);
        expect(item?.isOpen()).toBe(true);
      });

      it('should open item by id', () => {
        accordion.open('item-2');
        const item = accordion.getItem('item-2');
        expect(item?.isOpen()).toBe(true);
      });
    });

    describe('close', () => {
      it('should close item by index', () => {
        const item = accordion.getItem(0);
        item?.open();
        
        accordion.close(0);
        expect(item?.isOpen()).toBe(false);
      });

      it('should close item by id', () => {
        const item = accordion.getItem('item-2');
        item?.open();
        
        accordion.close('item-2');
        expect(item?.isOpen()).toBe(false);
      });
    });

    describe('toggle', () => {
      it('should toggle item by index', () => {
        accordion.toggle(0);
        let item = accordion.getItem(0);
        expect(item?.isOpen()).toBe(true);
        
        accordion.toggle(0);
        expect(item?.isOpen()).toBe(false);
      });

      it('should toggle item by id', () => {
        accordion.toggle('item-2');
        let item = accordion.getItem('item-2');
        expect(item?.isOpen()).toBe(true);
        
        accordion.toggle('item-2');
        expect(item?.isOpen()).toBe(false);
      });
    });

    describe('openAll', () => {
      it('should open all items', () => {
        // openAll chi giu duoc nhieu item mo khi multiple = true; o che do single
        // (mac dinh) accordion tu dong dong item khac qua handleItemOpened.
        // Dung fixture rieng co [multiple]="true".
        const multiFixture = TestBed.createComponent(MultiApiTestComponent);
        multiFixture.detectChanges();
        const multiAccordion: OlAccordionComponent =
          multiFixture.debugElement.children[0].componentInstance;
        multiAccordion.openAll();

        const multiItems = multiAccordion.items();
        expect(multiItems[0].isOpen()).toBe(true);
        expect(multiItems[1].isOpen()).toBe(true);
        expect(multiItems[2].isOpen()).toBe(true);

      });
    });

    describe('closeAll', () => {
      it('should close all items', () => {
        accordion.openAll();
        accordion.closeAll();
        
        const items = accordion.items();
        expect(items[0].isOpen()).toBe(false);
        expect(items[1].isOpen()).toBe(false);
        expect(items[2].isOpen()).toBe(false);
      });
    });
  });

  describe('Keyboard Navigation', () => {
    @Component({
      template: `
        <ol-accordion>
          <ol-accordion-item title="Item 1" itemId="item-1" />
          <ol-accordion-item title="Item 2" itemId="item-2" />
          <ol-accordion-item title="Item 3" itemId="item-3" />
        </ol-accordion>
      `,
      standalone: true,
      imports: [OlAccordionComponent, OlAccordionItemComponent],
    })
    class KeyboardTestComponent {}

    let hostFixture: ComponentFixture<KeyboardTestComponent>;
    let accordion: OlAccordionComponent;

    beforeEach(() => {
      hostFixture = TestBed.createComponent(KeyboardTestComponent);
      hostFixture.detectChanges();
      accordion = hostFixture.debugElement.children[0].componentInstance;
    });

    it('should focus next item on ArrowDown', () => {
      const items = accordion.items();
      const firstButton = document.getElementById(items[0].headerId()) as HTMLButtonElement;
      const secondButton = document.getElementById(items[1].headerId()) as HTMLButtonElement;
      
      firstButton.focus();
      
      const event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      Object.defineProperty(event, 'target', { value: firstButton, enumerable: true });
      
      const focusSpy = vi.spyOn(secondButton, 'focus');
      
      accordion.handleKeyboard(event);
      
      expect(focusSpy).toHaveBeenCalled();
    });

    it('should focus previous item on ArrowUp', () => {
      const items = accordion.items();
      const firstButton = document.getElementById(items[0].headerId()) as HTMLButtonElement;
      const secondButton = document.getElementById(items[1].headerId()) as HTMLButtonElement;
      
      secondButton.focus();
      
      const event = new KeyboardEvent('keydown', { key: 'ArrowUp' });
      Object.defineProperty(event, 'target', { value: secondButton, enumerable: true });
      
      const focusSpy = vi.spyOn(firstButton, 'focus');
      
      accordion.handleKeyboard(event);
      
      expect(focusSpy).toHaveBeenCalled();
    });

    it('should wrap around to first item on ArrowDown from last', () => {
      const items = accordion.items();
      const lastButton = document.getElementById(items[2].headerId()) as HTMLButtonElement;
      const firstButton = document.getElementById(items[0].headerId()) as HTMLButtonElement;
      
      lastButton.focus();
      
      const event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      Object.defineProperty(event, 'target', { value: lastButton, enumerable: true });
      
      const focusSpy = vi.spyOn(firstButton, 'focus');
      
      accordion.handleKeyboard(event);
      
      expect(focusSpy).toHaveBeenCalled();
    });

    it('should wrap around to last item on ArrowUp from first', () => {
      const items = accordion.items();
      const firstButton = document.getElementById(items[0].headerId()) as HTMLButtonElement;
      const lastButton = document.getElementById(items[2].headerId()) as HTMLButtonElement;
      
      firstButton.focus();
      
      const event = new KeyboardEvent('keydown', { key: 'ArrowUp' });
      Object.defineProperty(event, 'target', { value: firstButton, enumerable: true });
      
      const focusSpy = vi.spyOn(lastButton, 'focus');
      
      accordion.handleKeyboard(event);
      
      expect(focusSpy).toHaveBeenCalled();
    });

    it('should focus first item on Home', () => {
      const items = accordion.items();
      const lastButton = document.getElementById(items[2].headerId()) as HTMLButtonElement;
      const firstButton = document.getElementById(items[0].headerId()) as HTMLButtonElement;
      
      lastButton.focus();
      
      const event = new KeyboardEvent('keydown', { key: 'Home' });
      Object.defineProperty(event, 'target', { value: lastButton, enumerable: true });
      
      const focusSpy = vi.spyOn(firstButton, 'focus');
      
      accordion.handleKeyboard(event);
      
      expect(focusSpy).toHaveBeenCalled();
    });

    it('should focus last item on End', () => {
      const items = accordion.items();
      const firstButton = document.getElementById(items[0].headerId()) as HTMLButtonElement;
      const lastButton = document.getElementById(items[2].headerId()) as HTMLButtonElement;
      
      firstButton.focus();
      
      const event = new KeyboardEvent('keydown', { key: 'End' });
      Object.defineProperty(event, 'target', { value: firstButton, enumerable: true });
      
      const focusSpy = vi.spyOn(lastButton, 'focus');
      
      accordion.handleKeyboard(event);
      
      expect(focusSpy).toHaveBeenCalled();
    });

    it('should not handle keyboard events from non-button elements', () => {
      const div = document.createElement('div');
      const event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      Object.defineProperty(event, 'target', { value: div, enumerable: true });
      
      // Should not throw
      expect(() => accordion.handleKeyboard(event)).not.toThrow();
    });
  });

  describe('Disabled Items', () => {
    @Component({
      template: `
        <ol-accordion>
          <ol-accordion-item title="Item 1" />
          <ol-accordion-item title="Item 2" [disabled]="true" />
          <ol-accordion-item title="Item 3" />
        </ol-accordion>
      `,
      standalone: true,
      imports: [OlAccordionComponent, OlAccordionItemComponent],
    })
    class DisabledTestComponent {}

    it('should not open disabled items via parent API', () => {
      const hostFixture = TestBed.createComponent(DisabledTestComponent);
      hostFixture.detectChanges();
      
      const accordion = hostFixture.debugElement.children[0].componentInstance as OlAccordionComponent;
      
      accordion.open(1);
      
      const items = accordion.items();
      expect(items[1].isOpen()).toBe(false);
    });

    it('should skip disabled items in single mode', () => {
      const hostFixture = TestBed.createComponent(DisabledTestComponent);
      hostFixture.detectChanges();
      
      const accordion = hostFixture.debugElement.children[0].componentInstance as OlAccordionComponent;
      const items = accordion.items();
      
      items[0].open();
      expect(items[0].isOpen()).toBe(true);
      
      // Try to open disabled item
      items[1].toggle();
      
      // First should still be open, disabled should not open
      expect(items[0].isOpen()).toBe(true);
      expect(items[1].isOpen()).toBe(false);
    });
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlAccordionItemComponent } from './ol-accordion-item.component';
import { Component } from '@angular/core';

describe('OlAccordionItemComponent', () => {
  let component: OlAccordionItemComponent;
  let fixture: ComponentFixture<OlAccordionItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlAccordionItemComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OlAccordionItemComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Test Title');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Inputs', () => {
    it('should accept title input', () => {
      fixture.componentRef.setInput('title', 'Accordion Title');
      expect(component.title()).toBe('Accordion Title');
    });

    it('should accept disabled input', () => {
      fixture.componentRef.setInput('disabled', true);
      expect(component.disabled()).toBe(true);
    });

    it('should have default disabled as false', () => {
      expect(component.disabled()).toBe(false);
    });

    it('should accept custom itemId', () => {
      fixture.componentRef.setInput('itemId', 'custom-id');
      expect(component.itemId()).toBe('custom-id');
    });

    it('should generate unique itemId by default', () => {
      const fixture2 = TestBed.createComponent(OlAccordionItemComponent);
      fixture2.componentRef.setInput('title', 'Test');
      fixture2.detectChanges();
      
      expect(component.itemId()).not.toBe(fixture2.componentInstance.itemId());
    });
  });

  describe('Model - isOpen', () => {
    it('should default to false', () => {
      expect(component.isOpen()).toBe(false);
    });

    it('should support two-way binding', () => {
      component.isOpen.set(true);
      expect(component.isOpen()).toBe(true);
      
      component.isOpen.set(false);
      expect(component.isOpen()).toBe(false);
    });
  });

  describe('ARIA Attributes', () => {
    it('should have correct header id', () => {
      fixture.componentRef.setInput('itemId', 'test-item');
      expect(component.headerId()).toBe('test-item-header');
    });

    it('should have correct content id', () => {
      fixture.componentRef.setInput('itemId', 'test-item');
      expect(component.contentId()).toBe('test-item-content');
    });

    it('should set aria-expanded to false when closed', () => {
      component.isOpen.set(false);
      fixture.detectChanges();
      
      const button = fixture.nativeElement.querySelector('button');
      expect(button.getAttribute('aria-expanded')).toBe('false');
    });

    it('should set aria-expanded to true when open', () => {
      component.isOpen.set(true);
      fixture.detectChanges();
      
      const button = fixture.nativeElement.querySelector('button');
      expect(button.getAttribute('aria-expanded')).toBe('true');
    });

    it('should set aria-controls attribute', () => {
      const button = fixture.nativeElement.querySelector('button');
      expect(button.getAttribute('aria-controls')).toBe(component.contentId());
    });

    it('should set aria-disabled when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      
      const button = fixture.nativeElement.querySelector('button');
      expect(button.getAttribute('aria-disabled')).toBe('true');
    });

    it('should have role region on content', () => {
      const content = fixture.nativeElement.querySelector('[role="region"]');
      expect(content).toBeTruthy();
    });

    it('should have aria-labelledby on content', () => {
      const content = fixture.nativeElement.querySelector('[role="region"]');
      expect(content.getAttribute('aria-labelledby')).toBe(component.headerId());
    });
  });

  describe('Toggle Functionality', () => {
    it('should toggle from closed to open', () => {
      expect(component.isOpen()).toBe(false);
      
      component.toggle();
      
      expect(component.isOpen()).toBe(true);
    });

    it('should toggle from open to closed', () => {
      component.isOpen.set(true);
      
      component.toggle();
      
      expect(component.isOpen()).toBe(false);
    });

    it('should emit opened event when toggled open', () => new Promise<void>((done) => {
      component.opened.subscribe(() => {
        expect(component.isOpen()).toBe(true);
        done();
      });
      
      component.toggle();
    }));

    it('should emit closed event when toggled closed', () => new Promise<void>((done) => {
      component.isOpen.set(true);
      
      component.closed.subscribe(() => {
        expect(component.isOpen()).toBe(false);
        done();
      });
      
      component.toggle();
    }));

    it('should not toggle when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      
      component.toggle();
      
      expect(component.isOpen()).toBe(false);
    });

    it('should toggle on button click', () => {
      const button = fixture.nativeElement.querySelector('button');
      
      button.click();
      
      expect(component.isOpen()).toBe(true);
    });

    it('should not toggle on button click when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      
      const button = fixture.nativeElement.querySelector('button');
      button.click();
      
      expect(component.isOpen()).toBe(false);
    });
  });

  describe('Open/Close Methods', () => {
    it('should open when closed', () => {
      component.open();
      
      expect(component.isOpen()).toBe(true);
    });

    it('should not change state if already open', () => {
      component.isOpen.set(true);
      
      component.open();
      
      expect(component.isOpen()).toBe(true);
    });

    it('should not open when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      
      component.open();
      
      expect(component.isOpen()).toBe(false);
    });

    it('should close when open', () => {
      component.isOpen.set(true);
      
      component.close();
      
      expect(component.isOpen()).toBe(false);
    });

    it('should not change state if already closed', () => {
      component.close();
      
      expect(component.isOpen()).toBe(false);
    });

    it('should not close when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      component.isOpen.set(true);
      
      component.close();
      
      expect(component.isOpen()).toBe(true);
    });

    it('should emit opened event', () => new Promise<void>((done) => {
      component.opened.subscribe(() => {
        done();
      });
      
      component.open();
    }));

    it('should emit closed event', () => new Promise<void>((done) => {
      component.isOpen.set(true);
      
      component.closed.subscribe(() => {
        done();
      });
      
      component.close();
    }));
  });

  describe('Disabled State', () => {
    it('should add disabled attribute to button', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      
      const button = fixture.nativeElement.querySelector('button');
      expect(button.disabled).toBe(true);
    });

    it('should have cursor-not-allowed class when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      
      const button = fixture.nativeElement.querySelector('button');
      expect(button.className).toContain('cursor-not-allowed');
    });

    it('should add opacity class to host when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      
      expect(fixture.nativeElement.className).toContain('opacity-60');
    });
  });

  describe('Header Classes', () => {
    it('should have brand color when open', () => {
      component.isOpen.set(true);
      const classes = component.headerClasses();
      
      expect(classes).toContain('text-brand-600');
      expect(classes).toContain('dark:text-brand-400');
    });

    it('should have default color when closed', () => {
      component.isOpen.set(false);
      const classes = component.headerClasses();
      
      expect(classes).toContain('text-gray-900');
      expect(classes).toContain('dark:text-white');
    });

    it('should have hover classes when not disabled', () => {
      fixture.componentRef.setInput('disabled', false);
      const classes = component.headerClasses();
      
      expect(classes).toContain('hover:bg-gray-50');
      expect(classes).toContain('cursor-pointer');
    });

    it('should have cursor-not-allowed when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      const classes = component.headerClasses();
      
      expect(classes).toContain('cursor-not-allowed');
    });
  });

  describe('Chevron Icon', () => {
    it('should render chevron icon', () => {
      const icon = fixture.nativeElement.querySelector('ol-icon');
      expect(icon).toBeTruthy();
    });

    it('should rotate chevron when open', () => {
      component.isOpen.set(true);
      const classes = component.chevronClasses();
      
      expect(classes).toContain('rotate-180');
    });

    it('should not rotate chevron when closed', () => {
      component.isOpen.set(false);
      const classes = component.chevronClasses();
      
      expect(classes).toContain('rotate-0');
    });

    it('should have transition class', () => {
      const classes = component.chevronClasses();
      expect(classes).toContain('transition-transform');
    });
  });

  describe('Content Rendering', () => {
    it('should render content when open', () => {
      component.isOpen.set(true);
      fixture.detectChanges();
      
      const contentDiv = fixture.nativeElement.querySelector('.p-4');
      expect(contentDiv).toBeTruthy();
    });

    it('should not render content when closed', () => {
      component.isOpen.set(false);
      fixture.detectChanges();
      
      const contentDiv = fixture.nativeElement.querySelector('.p-4');
      expect(contentDiv).toBeFalsy();
    });
  });

  describe('Content Classes', () => {
    it('should have open class when open', () => {
      component.isOpen.set(true);
      const classes = component.contentClasses();
      expect(classes).toContain('accordion-content');
      expect(classes).toContain('open');
    });

    it('should not have open class when closed', () => {
      component.isOpen.set(false);
      const classes = component.contentClasses();
      expect(classes).toContain('accordion-content');
      expect(classes).not.toContain('open');
    });
  });

  describe('Content Projection', () => {
    it('should project content', () => {
      @Component({
        template: `
          <ol-accordion-item title="Test">
            <p class="test-content">Projected content</p>
          </ol-accordion-item>
        `,
        standalone: true,
        imports: [OlAccordionItemComponent],
      })
      class TestHostComponent {}

      const hostFixture = TestBed.createComponent(TestHostComponent);
      const itemComponent = hostFixture.debugElement.children[0].componentInstance;
      itemComponent.isOpen.set(true);
      hostFixture.detectChanges();

      const content = hostFixture.nativeElement.querySelector('.test-content');
      expect(content?.textContent).toContain('Projected content');
    });
  });

  describe('Title Display', () => {
    it('should display title', () => {
      fixture.componentRef.setInput('title', 'My Accordion Title');
      fixture.detectChanges();
      
      const titleSpan = fixture.nativeElement.querySelector('span.flex-1');
      expect(titleSpan.textContent).toContain('My Accordion Title');
    });
  });
});

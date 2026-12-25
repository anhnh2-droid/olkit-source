import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { OlButton } from '@edmicro/olkit/button';
import { OlTooltipDirective } from '@edmicro/olkit/tooltip';
import { OlPagination } from '@edmicro/olkit/pagination';
import { OlInput } from '@edmicro/olkit/input';
import { OlSelect } from '@edmicro/olkit/select';
import { OlAppNav, type AppNavConfig } from '@edmicro/olkit/app-nav';
import { OlModal } from '@edmicro/olkit/modal';
import { OlChart } from '@edmicro/olkit/chart';
import { OlSegmented } from '@edmicro/olkit/forms-segmented';

@Component({
  standalone: true,
  imports: [OlButton],
  template: `<ol-button [popoverTarget]="target()">Mở menu</ol-button>`,
})
class ButtonHost {
  readonly target = signal('menu-pop');
}

@Component({
  standalone: true,
  imports: [OlTooltipDirective],
  template: `<button [olTooltip]="tip()">Nút</button>`,
})
class TooltipEarlyFocusHost {
  readonly tip = signal('Gợi ý');
}

@Component({
  standalone: true,
  imports: [OlModal],
  template: `
    <ol-modal [isOpen]="true" [mobileSheet]="true" title="Hộp thoại">
      <div modalHero data-test-hero>Linh vật</div>
      <p>Nội dung</p>
    </ol-modal>
  `,
})
class ModalHeroHost {}

describe('Theme cf-app — Đợt 1 & Đợt 2', () => {
  it('ol-button: hỗ trợ popoverTarget, [data-noi-dung] inline-flex gap-2 và --ol-btn-min-h', () => {
    const fixture = TestBed.createComponent(ButtonHost);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const content = fixture.nativeElement.querySelector('[data-noi-dung]') as HTMLElement;

    expect(btn.getAttribute('popovertarget')).toBe('menu-pop');
    expect(btn.className).toContain('min-h-[var(--ol-btn-min-h,auto)]');
    expect(content.className).toContain('inline-flex');
    expect(content.className).toContain('gap-2');

    fixture.componentInstance.target.set('');
    fixture.detectChanges();
    expect(btn.getAttribute('popovertarget')).toBeNull();
  });

  it('olTooltip: không lỗi NG0950 khi focus xảy ra trước lần init đầu', () => {
    const fixture = TestBed.createComponent(TooltipEarlyFocusHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(() => btn.dispatchEvent(new FocusEvent('focus'))).not.toThrow();
    fixture.detectChanges();
    expect(() => btn.dispatchEvent(new FocusEvent('focus'))).not.toThrow();
  });

  it('ol-pagination: dùng token active & --ol-pagination-size', () => {
    const fixture = TestBed.createComponent(OlPagination);
    fixture.componentRef.setInput('total', 50);
    fixture.componentRef.setInput('pageSize', 10);
    fixture.componentRef.setInput('pageIndex', 2);
    fixture.detectChanges();

    const active = fixture.nativeElement.querySelector('[aria-current="page"]') as HTMLElement;
    expect(active.className).toContain('bg-[var(--ol-pagination-active-bg,var(--bg-brand))]');
    expect(active.className).toContain('text-[var(--ol-pagination-active-color,#fff)]');
    expect(active.className).toContain('h-[var(--ol-pagination-size,2.25rem)]');
  });

  it('ol-input & ol-select: dùng --ol-field-bg và --ol-field-border ở trạng thái mặc định', () => {
    const inputFix = TestBed.createComponent(OlInput);
    inputFix.detectChanges();
    const inputBox = inputFix.nativeElement.querySelector('.ol-field-box') as HTMLElement;
    expect(inputBox.className).toContain('bg-[var(--ol-field-bg,var(--bg-secondary-medium))]');
    expect(inputBox.className).toContain('border-[var(--ol-field-border,var(--border-default-medium))]');

    const selectFix = TestBed.createComponent(OlSelect);
    selectFix.detectChanges();
    const selectBox = selectFix.nativeElement.querySelector('.ol-field-box') as HTMLElement;
    expect(selectBox.className).toContain('bg-[var(--ol-field-bg,var(--bg-secondary-medium))]');
    expect(selectBox.className).toContain('border-[var(--ol-field-border,var(--border-default-medium))]');
  });

  it('ol-app-nav: hỗ trợ size="lg" (h-12)', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(OlAppNav);
    const config: AppNavConfig = {
      groups: [{ section: 'main', items: [{ id: 'home', label: 'Trang chủ', icon: 'home', route: '/' }] }],
    };
    fixture.componentRef.setInput('config', config);
    fixture.componentRef.setInput('layout', 'desktop');
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();

    const item = fixture.nativeElement.querySelector('.ol-app-nav-item') as HTMLElement;
    expect(item.classList).toContain('h-12');
  });

  it('ol-modal: chiếu slot [modalHero] và mobileSheet dùng max-md:', () => {
    const fixture = TestBed.createComponent(ModalHeroHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-test-hero]')?.textContent).toContain('Linh vật');
    expect(el.innerHTML).toContain('max-md:items-end');
    expect(el.innerHTML).toContain('max-md:rounded-b-none');
  });

  it('ol-chart: hỗ trợ expandable=false và bare=true', () => {
    const fixture = TestBed.createComponent(OlChart);
    fixture.componentRef.setInput('type', 'bar');
    fixture.componentRef.setInput('categories', ['T1', 'T2']);
    fixture.componentRef.setInput('series', [{ name: 'A', data: [1, 2] }]);
    fixture.componentRef.setInput('expandable', false);
    fixture.componentRef.setInput('bare', true);
    fixture.detectChanges();

    const root = fixture.nativeElement.firstElementChild as HTMLElement;
    expect(root.className).not.toContain('border-default');
    expect(root.className).not.toContain('shadow-sm');
    expect(fixture.nativeElement.querySelector('button[aria-label="Phóng to biểu đồ"]')).toBeNull();
  });

  it('ol-segmented: hỗ trợ size="lg" (h-12) và pill=true (rounded-full)', () => {
    const fixture = TestBed.createComponent(OlSegmented);
    fixture.componentRef.setInput('options', [
      { value: 'a', label: 'Mục A' },
      { value: 'b', label: 'Mục B' },
    ]);
    fixture.componentRef.setInput('value', 'a');
    fixture.componentRef.setInput('size', 'lg');
    fixture.componentRef.setInput('pill', true);
    fixture.detectChanges();

    const track = fixture.nativeElement.querySelector('[role="radiogroup"]') as HTMLElement;
    const item = fixture.nativeElement.querySelector('[role="radio"]') as HTMLElement;
    expect(track.classList).toContain('rounded-full');
    expect(item.classList).toContain('rounded-full');
    expect(item.classList).toContain('h-12');
  });
});

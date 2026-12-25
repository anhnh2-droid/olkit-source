import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlAppNav } from './app-nav.component';
import type { AppNavConfig } from './app-nav.types';

const CONFIG: AppNavConfig = {
  groups: [
    {
      section: 'main',
      items: [
        { id: 'a', label: 'Trường', icon: 'calendar-add', route: '/a' },
        { id: 'b', label: 'Lớp', icon: 'calendar-add', route: '/b' },
      ],
    },
  ],
};

describe('OlAppNav — cỡ nhỏ và nút Menu', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  const render = (inputs: Record<string, unknown>) => {
    const fixture = TestBed.createComponent(OlAppNav);
    fixture.componentRef.setInput('config', CONFIG);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture;
  };
  const item = (el: HTMLElement) => el.querySelector('.ol-app-nav-item') as HTMLElement;

  it('`sm`: mục 34px; mặc định giữ 40px', () => {
    expect(item(render({ layout: 'desktop' }).nativeElement).className).toContain('h-10');
    const small = item(render({ layout: 'desktop', size: 'sm' }).nativeElement);
    expect(small.classList).toContain('h-8.5');
    expect(small.classList).toContain('text-sm');
  });

  it('`sm`: giữ đệm trên logo (lớp không dính liền lớp đứng sau)', () => {
    const nav = render({ size: 'sm' }).nativeElement.querySelector('nav') as HTMLElement;
    expect(nav.classList).toContain('pt-4');
    expect(nav.classList).toContain('md:flex');
  });

  it('khay không có gì thì thanh đáy bỏ nút Menu, có tài khoản thì giữ', () => {
    const menu = (el: HTMLElement) => el.querySelector('[aria-haspopup=dialog], [aria-controls]');
    const inputs = { layout: 'mobile', mobilePrimaryCount: 4 };
    expect(menu(render(inputs).nativeElement)).toBeNull();
    const withUser = render({ ...inputs, config: { ...CONFIG, user: { name: 'Nguyễn A' } } });
    expect(menu(withUser.nativeElement)).not.toBeNull();
  });
});

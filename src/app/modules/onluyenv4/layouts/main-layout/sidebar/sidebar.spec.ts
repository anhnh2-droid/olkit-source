import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { Sidebar } from './sidebar';
import { NAV_MENUS } from '../../../shared/models/nav-menus';

/**
 * Menu trái — khoá nút thu gọn ở khe giữa menu và nội dung.
 *
 * Nút đặt NGOÀI `ol-app-nav` (xem chú thích trong template): trong menu thì
 * nó bị gradient và bo góc nuốt mất. Nó đổi `collapsed`, một `model()` mà
 * khung đọc để tính `--sidebar-width` — ghi một chiều thì khung không trượt.
 */
describe('Sidebar', () => {
  let fixture: ComponentFixture<Sidebar>;
  let component: Sidebar;

  const railButton = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'button.group\\/rail',
    ) as HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('config', NAV_MENUS.student);
    fixture.detectChanges();
  });

  it('dựng `ol-app-nav` layout="auto": cố định bên trái từ `md`, dưới `md` thư viện vẽ thanh đáy', () => {
    const nav = (fixture.nativeElement as HTMLElement).querySelector('ol-app-nav') as HTMLElement;
    expect(nav).toBeTruthy();

    // Vị trí cố định nằm TRÊN host với tiền tố md: — bọc trong khối `hidden`
    // như trước thì thanh đáy mobile (con của host) cũng bị giấu theo.
    expect(nav.className).toContain('md:fixed');
    expect(nav.parentElement!.className).not.toContain('hidden');

    const rail = nav.querySelector('nav[aria-label="Menu điều hướng"]')!;
    expect(rail.className).toContain('hidden');
    expect(rail.className).toContain('md:flex');
    expect(nav.querySelector('nav[aria-label="Điều hướng chính"]')!.className).toContain(
      'md:hidden',
    );
  });

  it('nút thu gọn nằm NGOÀI menu', () => {
    expect(railButton()).toBeTruthy();
    expect(railButton().closest('ol-app-nav')).toBeNull();
  });

  it('bấm nút thì đảo `collapsed`, nhãn và `aria-expanded` đổi theo', () => {
    const button = railButton();
    expect(button.getAttribute('aria-label')).toBe('Thu gọn menu');
    expect(button.getAttribute('aria-expanded')).toBe('true');

    button.click();
    fixture.detectChanges();

    expect(component.collapsed()).toBe(true);
    expect(button.getAttribute('aria-label')).toBe('Mở rộng menu');
    expect(button.getAttribute('aria-expanded')).toBe('false');

    button.click();
    fixture.detectChanges();
    expect(component.collapsed()).toBe(false);
  });
});

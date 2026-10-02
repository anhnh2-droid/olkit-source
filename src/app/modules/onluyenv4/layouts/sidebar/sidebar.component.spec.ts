import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { SidebarComponent } from './sidebar.component';
import { NAV_MENUS } from '../../common/models/nav-menus';

/**
 * Menu trái — khoá nút thu gọn ở khe giữa menu và nội dung.
 *
 * Nút đặt NGOÀI `ol-app-nav` (xem chú thích trong template): trong menu thì
 * nó bị gradient và bo góc nuốt mất. Nó đổi `collapsed`, một `model()` mà
 * khung đọc để tính `--sidebar-width` — ghi một chiều thì khung không trượt.
 */
describe('SidebarComponent', () => {
  let fixture: ComponentFixture<SidebarComponent>;
  let component: SidebarComponent;

  const railButton = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'button.group\\/rail',
    ) as HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('config', NAV_MENUS.student);
    fixture.detectChanges();
  });

  it('dựng `ol-app-nav` trong khối cố định, ẩn dưới `md`', () => {
    const nav = (fixture.nativeElement as HTMLElement).querySelector('ol-app-nav');
    expect(nav).toBeTruthy();

    const frame = nav!.parentElement as HTMLElement;
    expect(frame.className).toContain('fixed');
    expect(frame.className).toContain('hidden');
    expect(frame.className).toContain('md:block');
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

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_USERS } from '../../../shared/models/demo-users';
import { NAV_MENUS } from './menus/nav-menus';
import { SidebarNav } from './sidebar-nav/sidebar-nav';
import { Sidebars } from './sidebars';

/**
 * Khung menu — vị trí cố định, nút thu gọn ở khe giữa. KHÔNG mở rộng khi rê
 * chuột (code-demo có, người dùng bỏ 2026-10-06): thu gọn thì menu con hiện nổi.
 */
describe('Sidebars', () => {
  let fixture: ComponentFixture<Sidebars>;
  let component: Sidebars;

  const el = () => fixture.nativeElement as HTMLElement;
  const railButton = () => el().querySelector('button.group\\/rail') as HTMLButtonElement;
  const navHost = () => el().querySelector('app-sidebar-nav') as HTMLElement;
  const nav = () =>
    fixture.debugElement.query(By.directive(SidebarNav)).componentInstance as SidebarNav;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sidebars],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
    fixture = TestBed.createComponent(Sidebars);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('config', { ...NAV_MENUS.student, user: DEMO_USERS.student });
    fixture.detectChanges();
  });

  it('đối chứng dương: ruột sidebar-nav cố định từ md, KHÔNG bọc khối ẩn (thanh đáy mobile nằm trong nó)', () => {
    expect(navHost().className).toContain('md:fixed');
    expect(navHost().parentElement!.className).not.toContain('hidden');
    expect(navHost().querySelector('ol-app-nav')).toBeTruthy();
  });

  it('nút thu gọn nằm NGOÀI menu, bấm thì đảo collapsed + nhãn + aria-expanded', () => {
    const button = railButton();
    expect(button.closest('ol-app-nav')).toBeNull();
    expect(button.getAttribute('aria-label')).toBe('Thu gọn menu');

    button.click();
    fixture.detectChanges();
    expect(component.collapsed()).toBe(true);
    expect(button.getAttribute('aria-label')).toBe('Mở rộng menu');
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('đối chứng dương: thu gọn rồi rê chuột vào menu KHÔNG mở rộng menu (đã bỏ theo yêu cầu)', () => {
    component.collapsed.set(true);
    fixture.detectChanges();

    navHost().dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    expect(nav().collapsed()).toBe(true);
    expect(component.collapsed()).toBe(true);
  });
});

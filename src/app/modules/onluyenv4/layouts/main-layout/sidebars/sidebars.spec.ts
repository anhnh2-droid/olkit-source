import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { NAV_MENUS } from '../../../shared/models/nav-menus';
import { SidebarNav } from './sidebar-nav/sidebar-nav';
import { Sidebars } from './sidebars';

/**
 * Khung menu — vị trí cố định, nút thu gọn ở khe giữa, rê chuột để mở rộng tạm
 * (code-demo `sidebars.component`: `mouseenter` / `mouseleave`).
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
    fixture.componentRef.setInput('config', NAV_MENUS.student);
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

  describe('rê chuột để mở rộng tạm', () => {
    it('đối chứng dương: menu đang mở thì rê chuột không đổi gì', () => {
      navHost().dispatchEvent(new MouseEvent('mouseenter'));
      fixture.detectChanges();
      expect(component.peek()).toBe(false);
    });

    it('menu thu gọn: rê vào thì ruột hiện đủ, rời ra thì thu lại — collapsed của khung GIỮ NGUYÊN', () => {
      component.collapsed.set(true);
      fixture.detectChanges();
      expect(nav().collapsed()).toBe(true);

      navHost().dispatchEvent(new MouseEvent('mouseenter'));
      fixture.detectChanges();
      expect(nav().collapsed()).toBe(false);
      expect(component.collapsed()).toBe(true);

      navHost().dispatchEvent(new MouseEvent('mouseleave'));
      fixture.detectChanges();
      expect(nav().collapsed()).toBe(true);
    });

    it('ol-app-nav xin mở rộng (bấm mục cha khi thu gọn) thì mở rộng hẳn', () => {
      component.collapsed.set(true);
      component.peek.set(true);

      component.onNavCollapsedChange(false);

      expect(component.collapsed()).toBe(false);
      expect(component.peek()).toBe(false);
    });
  });
});

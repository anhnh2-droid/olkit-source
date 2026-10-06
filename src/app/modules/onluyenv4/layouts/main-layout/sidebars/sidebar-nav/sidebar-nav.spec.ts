import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../../../core/services/auth.service';
import { APP_VERSION } from '../../../../shared/models/app-version';
import { NAV_MENUS, USER_ACTIONS } from '../menus/nav-menus';
import { SidebarNav } from './sidebar-nav';

/**
 * Ruột menu — ba template truyền vào `ol-app-nav`: bộ chọn Quản trị /
 * Giảng dạy, ô niên khoá, menu tài khoản (kèm "Xem thử với vai").
 */
describe('SidebarNav', () => {
  let fixture: ComponentFixture<SidebarNav>;
  let component: SidebarNav;
  let auth: AuthService;
  let navigate: ReturnType<typeof vi.spyOn>;

  const el = () => fixture.nativeElement as HTMLElement;
  const rail = () => el().querySelector('nav[aria-label="Menu điều hướng"]') as HTMLElement;
  const render = () => {
    // ghép như `MainLayout.config`: menu của vai + thẻ tài khoản
    const role = auth.role();
    fixture.componentRef.setInput('config', {
      ...NAV_MENUS[role],
      user: { ...auth.user(), actions: USER_ACTIONS[role] },
    });
    fixture.detectChanges();
  };
  const panel = () => document.querySelector('[role="menu"]:not(.hidden)') as HTMLElement | null;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarNav],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
    auth = TestBed.inject(AuthService);
    auth.setRole('student');
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(SidebarNav);
    component = fixture.componentInstance;
    render();
  });

  afterEach(() => {
    document.querySelectorAll('[role="menu"]').forEach((m) => m.remove());
    document.documentElement.classList.remove('dark');
    localStorage.clear();
  });

  describe('bộ chọn không gian (Quản trị / Giảng dạy)', () => {
    it('đối chứng dương: tài khoản một vai không có bộ chọn', () => {
      expect(rail().querySelector('ol-segmented')).toBeNull();
    });

    it('Quản trị trường có bộ chọn hai nút dưới logo', () => {
      auth.setRole('school-admin');
      render();
      const seg = rail().querySelector('ol-segmented')!;
      expect(seg.textContent).toContain('Quản trị');
      expect(seg.textContent).toContain('Giảng dạy');
    });

    it('trên menu dọc dùng tông inverse: rãnh trong suốt lộ nền navy, mục chọn nền trắng', () => {
      auth.setRole('school-admin');
      render();
      const seg = rail().querySelector('ol-segmented')!;
      expect(seg.querySelector('[role=radiogroup]')!.className).toContain('bg-white/15');
      expect(seg.querySelector('[aria-checked="true"]')!.className).toContain('bg-white');
    });

    it('chọn "Giảng dạy" thì đổi sang menu giáo viên và về trang chủ', () => {
      auth.setRole('school-admin');
      render();
      component.selectWorkspace('TEACHING');

      expect(auth.role()).toBe('teacher');
      expect(navigate).toHaveBeenCalledWith('/onluyenv4', expect.anything());
    });

    it('đổi tab: điều hướng về trang chủ KÈM info.keepMenuOpen để khung không đóng khay', () => {
      auth.setRole('school-admin');
      render();
      component.selectWorkspace('TEACHING');
      expect(navigate).toHaveBeenCalledWith('/onluyenv4', { info: { keepMenuOpen: true } });
    });

    it('menu thu gọn thì ẩn bộ chọn (70px không đủ chỗ hai nhãn)', () => {
      auth.setRole('school-admin');
      fixture.componentRef.setInput('collapsed', true);
      render();
      expect(rail().querySelector('ol-segmented')).toBeNull();
    });
  });

  describe('ô niên khoá', () => {
    it('đối chứng dương: chỉ Quản trị trường (không gian Quản trị) mới có', () => {
      expect(rail().textContent).not.toContain('Niên khoá');
      auth.setRole('school-admin');
      render();
      expect(rail().textContent).toContain(`Niên khoá: ${component.schoolYear()}`);
    });

    it('nằm ĐẦU menu: ngay dưới bộ chọn không gian, trước mục menu đầu tiên', () => {
      auth.setRole('school-admin');
      render();
      const seg = rail().querySelector('ol-segmented')!;
      const year = [...rail().querySelectorAll('div')].find((d) =>
        d.textContent?.trim().startsWith('Niên khoá'),
      )!;
      const firstItem = rail().querySelector('li a, li button')!;
      const FOLLOWING = Node.DOCUMENT_POSITION_FOLLOWING;
      expect(seg.compareDocumentPosition(year) & FOLLOWING).toBeTruthy();
      expect(year.compareDocumentPosition(firstItem) & FOLLOWING).toBeTruthy();
      expect(year.className).toContain('bg-white/15');
    });

    it('năm học dạng "YYYY - YYYY+1"', () => {
      expect(component.schoolYear()).toMatch(/^(\d{4}) - (\d{4})$/);
      const [a, b] = component.schoolYear().split(' - ').map(Number);
      expect(b - a).toBe(1);
    });
  });

  describe('menu tài khoản', () => {
    const openMenu = () => {
      (el().querySelector('ol-app-nav button[trigger]') as HTMLButtonElement).click();
      fixture.detectChanges();
    };

    it('đối chứng dương: tên, các việc của vai, và dòng xem thử vai', () => {
      openMenu();
      const text = panel()!.textContent!;
      expect(text).toContain('Nguyễn Nhật Linh');
      expect(text).toContain('Trang cá nhân');
      expect(text).toContain('Đăng xuất');
      expect(text).toContain('Xem thử với vai');
    });

    it('giáo viên có thêm "Đổi niên khoá" (settingUserTeacher)', () => {
      auth.setRole('teacher');
      render();
      openMenu();
      expect(panel()!.textContent).toContain('Đổi niên khoá');
    });

    /** Ba nút CHỈ ICON trong `ol-button-group` — tên đọc nằm ở aria-label. */
    const schemeButtons = () =>
      [...panel()!.querySelectorAll('ol-button-group button')] as HTMLButtonElement[];
    const schemeButton = (label: string) =>
      schemeButtons().find((b) => b.getAttribute('aria-label') === label)!;

    it('Giao diện là nhóm 3 nút CHỈ ICON Sáng / Tối / Hệ thống, không có chữ', () => {
      openMenu();
      expect(schemeButtons().map((b) => b.getAttribute('aria-label'))).toEqual([
        'Sáng',
        'Tối',
        'Hệ thống',
      ]);
      for (const b of schemeButtons()) {
        expect(b.textContent!.trim()).toBe('');
        expect(b.querySelector('ol-icon')).toBeTruthy();
      }
      expect(panel()!.querySelector('ol-segmented')).toBeNull();
    });

    it('bấm nút Tối: gắn lớp dark, nút Tối aria-pressed, popup VẪN mở (autoClose="outside")', () => {
      openMenu();
      schemeButton('Tối').click();
      TestBed.tick();
      fixture.detectChanges();

      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(component.colorSchemeMode()).toBe('dark');
      expect(panel()).toBeTruthy();
      expect(schemeButton('Tối').getAttribute('aria-pressed')).toBe('true');
      expect(schemeButton('Sáng').getAttribute('aria-pressed')).toBe('false');

      schemeButton('Sáng').click();
      TestBed.tick();
      fixture.detectChanges();
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(schemeButton('Sáng').getAttribute('aria-pressed')).toBe('true');
    });

    it('khay mobile: tên người dùng hiện MỘT lần (thẻ đỉnh khay), menu tài khoản không lặp lại', () => {
      component.menuOpen.set(true);
      fixture.detectChanges();
      const sheet = el().querySelector('[role="dialog"]') as HTMLElement;
      expect(sheet.textContent).toContain('Trang cá nhân');
      expect(sheet.textContent!.split('Nguyễn Nhật Linh').length - 1).toBe(1);
    });

    it('khay mobile: Trang cá nhân · Đổi mật khẩu · Giao diện lên ĐẦU; Đăng xuất là icon đỏ cạnh avatar; Xem thử vai cuối', () => {
      component.menuOpen.set(true);
      fixture.detectChanges();
      const sheet = el().querySelector('[role="dialog"]') as HTMLElement;
      const text = sheet.textContent!;
      const at = (s: string) => text.indexOf(s);
      const firstNav = at('Lớp học số'); // mục menu đầu tiên của học sinh trong khay
      expect(at('Trang cá nhân')).toBeGreaterThan(-1);
      expect(at('Trang cá nhân')).toBeLessThan(firstNav);
      expect(at('Đổi mật khẩu')).toBeLessThan(firstNav);
      expect(at('Giao diện')).toBeLessThan(firstNav);
      expect(at('Xem thử với vai')).toBeGreaterThan(firstNav);

      // Đăng xuất: KHÔNG còn dòng chữ; là nút icon cùng hàng tên người dùng
      expect(text).not.toContain('Đăng xuất');
      const logout = sheet.querySelector('button[aria-label="Đăng xuất"]') as HTMLButtonElement;
      expect(logout).toBeTruthy();
      expect(logout.closest('div')!.textContent).toContain('Nguyễn Nhật Linh');
    });

    it('popup có "Có gì mới" kèm phiên bản app, nằm TRÊN Đăng xuất; bấm thì phát userAction changelog', () => {
      const emitted: string[] = [];
      component.userAction.subscribe((a) => emitted.push(a.id));
      openMenu();
      const items = [...panel()!.querySelectorAll('[role="menuitem"]')];
      const news = items.find((i) => i.textContent?.includes('Có gì mới')) as HTMLElement;
      expect(news.textContent).toContain(`v${APP_VERSION}`);
      const logout = items.find((i) => i.textContent?.includes('Đăng xuất'))!;
      expect(news.compareDocumentPosition(logout) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      news.click();
      fixture.detectChanges();
      expect(emitted).toEqual(['changelog']);
    });

    it('Đăng xuất nằm DƯỚI CÙNG popup, sau "Xem thử với vai"', () => {
      openMenu();
      // ol-dropdown-item vẽ `<a role="menuitem">`, dòng vai là `<button>` — gom cả hai theo thứ tự DOM
      const items = [...panel()!.querySelectorAll('[role="menuitem"], button')].filter(
        (b) => !b.closest('ol-button-group'),
      );
      const last = items[items.length - 1];
      expect(last.textContent).toContain('Đăng xuất');
      const roles = items.find((b) => b.textContent?.includes('Xem thử với vai'))!;
      expect(roles.compareDocumentPosition(last) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('"Xem thử với vai" gọn thành MỘT dòng; 6 vai chưa nằm trong popup khi chưa mở', () => {
      openMenu();
      const text = panel()!.textContent!;
      expect(text).toContain('Xem thử với vai');
      expect(text).toContain('Học sinh'); // vai hiện tại ghi trên dòng
      expect(text).not.toContain('Ban giám hiệu');
    });

    it('bấm dòng vai thì menu con mở SANG PHẢI (right-start) với đủ 6 vai; chọn vai thì đổi, về trang chủ, đóng hết', () => {
      openMenu();
      const row = [...panel()!.querySelectorAll('button')].find((b) =>
        b.textContent?.includes('Xem thử với vai'),
      ) as HTMLButtonElement;
      row.click();
      fixture.detectChanges();

      expect(component.rolesOpen()).toBe(true);
      const menus = [...document.querySelectorAll('[role="menu"]:not(.hidden)')] as HTMLElement[];
      const sub = menus.find((m) => m.textContent?.includes('Ban giám hiệu'))!;
      for (const label of [
        'Học sinh',
        'Phụ huynh',
        'Giáo viên',
        'Phòng / Sở GD',
        'Ban giám hiệu',
        'Quản trị trường',
      ]) {
        expect(sub.textContent).toContain(label);
      }
      const admin = [...sub.querySelectorAll('button, a')].find((b) =>
        b.textContent?.includes('Ban giám hiệu'),
      ) as HTMLElement;
      admin.click();
      fixture.detectChanges();

      expect(auth.accountType()).toBe('admin');
      expect(navigate).toHaveBeenCalledWith('/onluyenv4');
      expect(component.rolesOpen()).toBe(false);
    });
  });
});

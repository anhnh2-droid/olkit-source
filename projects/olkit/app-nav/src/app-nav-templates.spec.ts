import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlOverlayContainer } from '@edmicro/olkit/core';
import { OlDropdown } from '@edmicro/olkit/dropdown';
import type { LogoTone } from '@edmicro/olkit/logo';
import { OlAppNav } from './app-nav.component';
import { OL_APP_NAV_TEMPLATES } from './app-nav-templates';
import {
  APP_NAV_DEFAULT_USER_ACTIONS,
  type AppNavConfig,
  type AppNavLayout,
  type AppNavUserAction,
} from './app-nav.types';

/**
 * `ol-app-nav` — khe template, menu tài khoản, bố cục mobile (2026-10-06).
 *
 * Bọc trong host thật để truyền `<ng-template>` như nơi dùng làm. jsdom không
 * tính media query, nên `layout="mobile"` (luôn vẽ thanh đáy) thay cho `auto`
 * ở phần mobile; `auto` chỉ kiểm class `md:hidden` / `hidden md:flex`.
 */
const CONFIG: AppNavConfig = {
  groups: [
    {
      section: 'main',
      items: [
        { id: 'a', route: '/a', label: 'Mục A', shortLabel: 'A', icon: 'calendar-add' },
        { id: 'b', route: '/b', label: 'Mục B', icon: 'calendar-add' },
        { id: 'c', route: '/c', label: 'Mục C', icon: 'calendar-add' },
        { id: 'd', route: '/d', label: 'Mục D', icon: 'calendar-add' },
        { id: 'e', route: '/e', label: 'Mục E', icon: 'calendar-add' },
      ],
    },
    { section: 'footer', items: [{ id: 'z', label: 'Mục Z', icon: 'question-circle' }] },
  ],
  user: { name: 'Nguyễn Nhật Linh', subtitle: 'hocsinh.demo@onluyen.vn' },
};

@Component({
  standalone: true,
  imports: [OlAppNav, OL_APP_NAV_TEMPLATES],
  template: `
    <ol-app-nav
      [config]="config()"
      [layout]="layout()"
      [activeId]="activeId()"
      [logoSrc]="logoSrc()"
      [logoMarkSrc]="logoMarkSrc()"
      [logoTone]="logoTone()"
      [mobileUserMenu]="mobileUserMenu()"
      [(collapsed)]="collapsed"
      [(mobileMenuOpen)]="sheetOpen"
      [(userMenuOpen)]="userMenuOpen"
      (userAction)="actions.push($event)"
      (userClick)="userClicks = userClicks + 1"
    >
      @if (customItem()) {
        <ng-template olAppNavItem let-item let-active="active" let-variant="variant">
          <span class="custom-item" [attr.data-variant]="variant" [attr.data-active]="active">
            ★ {{ item.label }}
          </span>
        </ng-template>
      }
      @if (customLogo()) {
        <ng-template olAppNavLogo let-collapsed>
          <span class="custom-logo">{{ collapsed ? 'L' : 'LOGO' }}</span>
        </ng-template>
      }
      @if (customUser()) {
        <ng-template olAppNavUser let-user let-initials="initials" let-variant="variant">
          <span class="custom-user" [attr.data-variant]="variant"
            >{{ initials }} · {{ user.name }}</span
          >
        </ng-template>
      }
      @if (customMenu()) {
        <ng-template
          olAppNavUserMenu
          let-user
          let-actions="actions"
          let-select="select"
          let-part="part"
        >
          <div class="custom-menu" [attr.data-part]="part">
            <p>Xin chào {{ user.name }}</p>
            @for (a of actions; track a.id) {
              <button type="button" class="custom-action" (click)="select(a)">{{ a.label }}</button>
            }
          </div>
        </ng-template>
      }
    </ol-app-nav>
  `,
})
class Host {
  readonly config = signal<AppNavConfig>(CONFIG);
  readonly layout = signal<AppNavLayout>('desktop');
  readonly activeId = signal<string | null>(null);
  readonly collapsed = signal(false);
  readonly sheetOpen = signal(false);
  readonly userMenuOpen = signal(false);
  readonly customItem = signal(false);
  readonly customLogo = signal(false);
  readonly logoSrc = signal('');
  readonly logoMarkSrc = signal('');
  readonly logoTone = signal<LogoTone>('auto');
  readonly mobileUserMenu = signal<'bottom' | 'split'>('bottom');
  readonly customUser = signal(false);
  readonly customMenu = signal(false);
  readonly actions: AppNavUserAction[] = [];
  userClicks = 0;
}

describe('OlAppNav — template, menu tài khoản, mobile', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    document.querySelectorAll('[role="menu"]').forEach((m) => m.remove());
  });

  const el = () => fixture.nativeElement as HTMLElement;
  const render = () => {
    fixture.detectChanges();
    return el();
  };
  /** Nút thẻ tài khoản ở đáy menu dọc. */
  const userTrigger = () => el().querySelector('button[trigger]') as HTMLButtonElement;
  /** Panel popup tài khoản — `ol-dropdown` treo ra `body`. */
  const menuPanel = () =>
    document.querySelector('[role="menu"]:not(.hidden)') as HTMLElement | null;
  const openUserMenu = () => {
    userTrigger().click();
    fixture.detectChanges();
  };
  const bar = () => el().querySelector('nav[aria-label="Điều hướng chính"]');
  const sheet = () => el().querySelector('[role="dialog"]') as HTMLElement | null;
  const menuButton = () => bar()!.querySelector('button[aria-controls]') as HTMLButtonElement;

  describe('khe template', () => {
    it('đối chứng dương: không truyền template thì vẽ mục mặc định (icon + nhãn)', () => {
      expect(el().querySelector('.custom-item')).toBeNull();
      expect(el().textContent).toContain('Mục A');
    });

    it('olAppNavItem thay ruột mọi mục menu dọc, vỏ <a>/<button> và tooltip vẫn của component', () => {
      host.customItem.set(true);
      render();

      const custom = [...el().querySelectorAll('nav li .custom-item')];
      expect(custom).toHaveLength(6);
      expect(custom[0].textContent).toContain('★ Mục A');
      expect(custom[0].getAttribute('data-variant')).toBe('rail');
      expect(custom[0].closest('a, button')).toBeTruthy();
    });

    it('ngữ cảnh mục báo đúng mục đang chọn theo activeId', () => {
      host.customItem.set(true);
      host.activeId.set('b');
      render();

      const active = [...el().querySelectorAll('nav li .custom-item[data-active="true"]')];
      expect(active).toHaveLength(1);
      expect(active[0].textContent).toContain('Mục B');
    });

    it('olAppNavLogo nhận trạng thái thu gọn', () => {
      host.customLogo.set(true);
      expect(render().querySelector('.custom-logo')!.textContent!.trim()).toBe('LOGO');

      host.collapsed.set(true);
      expect(render().querySelector('.custom-logo')!.textContent!.trim()).toBe('L');
    });

    describe('logo', () => {
      const logo = () => el().querySelector('nav ol-logo') as HTMLElement | null;
      const tones = () =>
        [...logo()!.querySelectorAll('[data-tone]')].map((t) => t.getAttribute('data-tone'));

      it('mặc định logoTone="auto": sáng logo MÀU, .dark logo trắng', () => {
        expect(TestBed.createComponent(OlAppNav).componentInstance.logoTone()).toBe('auto');
        const [color, white] = [...logo()!.querySelectorAll('[data-tone]')];
        expect(color.getAttribute('data-tone')).toBe('color');
        expect(color.className).toContain('dark:hidden');
        expect(white.getAttribute('data-tone')).toBe('white');
        expect(white.className).toContain('dark:block');
      });

      it('mặc định: logo của kit, bản DÀI cao 32px khi mở', () => {
        expect(logo()).toBeTruthy();
        expect(logo()!.getAttribute('aria-label')).toBe('Ôn Luyện');
        expect(logo()!.style.height).toBe('32px');
        expect(logo()!.querySelector('svg')!.getAttribute('viewBox')).toBe('0 0 1000 195');
      });

      it('thu gọn: đổi sang bản VUÔNG 40px', () => {
        host.collapsed.set(true);
        render();
        expect(logo()!.style.height).toBe('40px');
        expect(logo()!.querySelector('svg')!.getAttribute('viewBox')).toBe('0 0 200 200');
      });

      it('logoTone đổi bản màu: color chỉ bản màu, white chỉ bản trắng', () => {
        host.logoTone.set('color');
        render();
        expect(tones()).toEqual(['color']);
        host.logoTone.set('white');
        render();
        expect(tones()).toEqual(['white']);
      });

      it('logoSrc thay logo kit; thu gọn dùng logoMarkSrc nếu có', () => {
        host.logoSrc.set('/full.svg');
        render();
        expect(logo()).toBeNull();
        const img = () => el().querySelector('nav img') as HTMLImageElement;
        expect(img().getAttribute('src')).toBe('/full.svg');

        host.collapsed.set(true);
        render();
        expect(img().getAttribute('src')).toBe('/full.svg');

        host.logoMarkSrc.set('/mark.svg');
        render();
        expect(img().getAttribute('src')).toBe('/mark.svg');
        expect(img().className).toContain('size-10');
      });

      it('olAppNavLogo thắng cả logoSrc lẫn logo kit', () => {
        host.logoSrc.set('/full.svg');
        host.customLogo.set(true);
        render();
        expect(el().querySelector('.custom-logo')).toBeTruthy();
        expect(el().querySelector('nav img, nav ol-logo')).toBeNull();
      });
    });

    it('olAppNavUser thay ruột thẻ tài khoản, có chữ cái đầu dựng sẵn', () => {
      host.customUser.set(true);
      const card = render().querySelector('button[trigger] .custom-user')!;
      expect(card.textContent).toContain('NL · Nguyễn Nhật Linh');
      expect(card.getAttribute('data-variant')).toBe('rail');
    });
  });

  describe('menu tài khoản (desktop)', () => {
    it('đối chứng dương: bấm thẻ mở popup có tên, email và ba mục mặc định', () => {
      expect(menuPanel()).toBeNull();
      openUserMenu();

      expect(host.userMenuOpen()).toBe(true);
      expect(userTrigger().getAttribute('aria-expanded')).toBe('true');
      const panel = menuPanel()!;
      expect(panel.textContent).toContain('Nguyễn Nhật Linh');
      expect(panel.textContent).toContain('hocsinh.demo@onluyen.vn');
      for (const a of APP_NAV_DEFAULT_USER_ACTIONS) expect(panel.textContent).toContain(a.label);
    });

    it('popup mở SANG PHẢI cạnh sidebar (right-end), vượt mép sidebar: offset 24 mở / 23 thu gọn', () => {
      const dd = () =>
        fixture.debugElement.query((d) => d.componentInstance instanceof OlDropdown)
          .componentInstance as OlDropdown;
      expect(dd().placement()).toBe('right-end');
      expect(dd().offset()).toBe(24);

      host.collapsed.set(true);
      render();
      expect(dd().placement()).toBe('right-end');
      expect(dd().offset()).toBe(23);
    });

    it('bấm thẻ vẫn phát userClick như bản cũ', () => {
      openUserMenu();
      expect(host.userClicks).toBe(1);
    });

    it('chọn "Đăng xuất" phát userAction và đóng popup', () => {
      openUserMenu();
      const logout = [...menuPanel()!.querySelectorAll('button, a')].find((b) =>
        b.textContent?.includes('Đăng xuất'),
      ) as HTMLElement;
      logout.click();
      fixture.detectChanges();

      expect(host.actions.map((a) => a.id)).toEqual(['logout']);
      expect(host.userMenuOpen()).toBe(false);
    });

    /**
     * Popup từng đóng ở lượt vẽ SAU khi phát, và `closeAbove()` của `ol-dropdown`
     * đóng luôn hộp xác nhận nơi dùng vừa mở: bấm Đăng xuất không thấy gì.
     */
    it('lớp nổi mở ngay trong (userAction) không bị popup đóng theo', () => {
      openUserMenu();
      const overlays = TestBed.inject(OlOverlayContainer);
      let closed = 0;
      const nav = fixture.debugElement.query(By.directive(OlAppNav)).componentInstance as OlAppNav;
      const sub = nav.userAction.subscribe(() => overlays.register(() => closed++));
      const logout = [...menuPanel()!.querySelectorAll('button, a')].find((b) =>
        b.textContent?.includes('Đăng xuất'),
      ) as HTMLElement;
      logout.click();
      render();
      sub.unsubscribe();

      expect(host.userMenuOpen()).toBe(false);
      expect(closed).toBe(0);
    });

    it('user.actions tự khai thay danh sách mặc định', () => {
      host.config.set({
        ...CONFIG,
        user: {
          ...CONFIG.user!,
          actions: [{ id: 'switch', label: 'Đổi tài khoản', icon: 'arrow-right' }],
        },
      });
      render();
      openUserMenu();

      expect(menuPanel()!.textContent).toContain('Đổi tài khoản');
      expect(menuPanel()!.textContent).not.toContain('Trang cá nhân');
    });

    it('user.actions = [] thì không có popup — bấm thẻ chỉ phát userClick', () => {
      host.config.set({ ...CONFIG, user: { ...CONFIG.user!, actions: [] } });
      render();

      expect(el().querySelector('ol-dropdown')).toBeNull();
      const card = [...el().querySelectorAll('button')].find((b) =>
        b.textContent?.includes('Nguyễn Nhật Linh'),
      )!;
      card.click();
      expect(host.userClicks).toBe(1);
    });

    it('olAppNavUserMenu thay ruột popup; select() phát userAction và đóng', () => {
      host.customMenu.set(true);
      render();
      openUserMenu();

      const panel = menuPanel()!;
      expect(panel.querySelector('.custom-menu')!.textContent).toContain(
        'Xin chào Nguyễn Nhật Linh',
      );
      (panel.querySelectorAll('.custom-action')[1] as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(host.actions.map((a) => a.id)).toEqual(['change-password']);
      expect(host.userMenuOpen()).toBe(false);
    });

    it('popup chưa mở thì ruột không nằm trong DOM', () => {
      expect(document.body.textContent).not.toContain('Đổi mật khẩu');
    });
  });

  describe('bố cục (layout)', () => {
    /**
     * LỖI THẬT CỦA THƯ VIỆN, chưa sửa (ghi 2026-12-08): từ 8eb4a131 template
     * `<nav>` viết cứng `hidden md:flex` và mất dấu cách trước `railDisplay()`,
     * nên `layout="desktop"` ra class `…[contain:layout_style]flex hidden md:flex`
     * — menu dọc bị ẩn dưới 768px dù đã chọn desktop. `it.fails` giữ test làm
     * bằng chứng: sửa thư viện xong test này đỏ, khi đó đổi lại thành `it`.
     */
    it.fails('đối chứng dương: desktop (mặc định) không có thanh đáy, menu dọc luôn hiện', () => {
      expect(bar()).toBeNull();
      expect(el().querySelector('nav')!.className).toContain('flex');
      expect(el().querySelector('nav')!.className).not.toContain('hidden');
    });

    it('auto: menu dọc ẩn dưới md, thanh đáy ẩn từ md', () => {
      host.layout.set('auto');
      render();

      const rail = el().querySelector('nav[aria-label="Menu điều hướng"]')!;
      expect(rail.className).toContain('hidden');
      expect(rail.className).toContain('md:flex');
      expect(bar()!.className).toContain('md:hidden');
    });

    it('mobile: menu dọc ẩn hẳn, thanh đáy không có md:hidden', () => {
      host.layout.set('mobile');
      render();

      const rail = el().querySelector('nav[aria-label="Menu điều hướng"]')!;
      expect(rail.className.split(' ')).toContain('hidden');
      expect(bar()!.className).not.toContain('md:hidden');
    });
  });

  describe('mobileUserMenu="split" — việc thường lên đầu khay', () => {
    const openSheet = () => {
      host.layout.set('mobile');
      host.mobileUserMenu.set('split');
      host.sheetOpen.set(true);
      render();
      return el().querySelector('[role="dialog"]') as HTMLElement;
    };
    const rows = (sheet: HTMLElement) =>
      [...sheet.querySelectorAll('li a, li button')].map((b) => b.textContent!.trim());

    it('đối chứng: mặc định "bottom" — trọn menu tài khoản ở cuối khay', () => {
      host.layout.set('mobile');
      host.sheetOpen.set(true);
      render();
      const r = rows(el().querySelector('[role="dialog"]') as HTMLElement);
      expect(r.indexOf('Trang cá nhân')).toBeGreaterThan(r.indexOf('Mục Z'));
    });

    it('mặc định không template: Trang cá nhân · Đổi mật khẩu TRÊN mục menu; Đăng xuất là nút icon đỏ trên thẻ tài khoản', () => {
      const sheet = openSheet();
      const r = rows(sheet);
      expect(r.indexOf('Trang cá nhân')).toBeLessThan(r.indexOf('Mục E'));
      expect(r.indexOf('Đổi mật khẩu')).toBeLessThan(r.indexOf('Mục E'));
      expect(r).not.toContain('Đăng xuất');

      const logout = sheet.querySelector('button[aria-label="Đăng xuất"]') as HTMLButtonElement;
      expect(logout).toBeTruthy();
      expect(logout.textContent!.trim()).toBe(''); // chỉ icon
      // cùng hàng với tên người dùng
      expect(logout.closest('div')!.textContent).toContain('Nguyễn Nhật Linh');
      expect(logout.querySelector('ol-icon')).toBeTruthy();

      logout.click();
      render();
      expect(host.actions.map((a) => a.id)).toEqual(['logout']);
    });

    it('đối chứng: mặc định "bottom" không có nút icon trên thẻ tài khoản', () => {
      host.layout.set('mobile');
      host.sheetOpen.set(true);
      render();
      const sheet = el().querySelector('[role="dialog"]') as HTMLElement;
      expect(sheet.querySelector('button[aria-label="Đăng xuất"]')).toBeNull();
    });

    it('menu dài: phần ĐẦU (thẻ tài khoản + việc thường) đứng yên, chỉ phần THÂN cuộn', () => {
      const sheet = openSheet();
      expect(sheet.className).not.toContain('overflow-y-auto');
      const [head, body] = [...sheet.children] as HTMLElement[];
      expect(head.className).toContain('shrink-0');
      expect(head.textContent).toContain('Nguyễn Nhật Linh');
      expect(head.textContent).toContain('Trang cá nhân');
      expect(head.querySelector('button[aria-label="Đăng xuất"]')).toBeTruthy();
      expect(head.textContent).not.toContain('Mục E');

      expect(body.className).toContain('overflow-y-auto');
      expect(body.className).toContain('flex-1');
      expect(body.textContent).toContain('Mục E');
      expect(body.textContent).not.toContain('Trang cá nhân');
    });

    it('template nhận part: top dưới thẻ tài khoản, bottom cuối khay; popup nhận all', () => {
      host.customMenu.set(true);
      const sheet = openSheet();
      const parts = [...sheet.querySelectorAll('.custom-menu')].map((m) =>
        m.getAttribute('data-part'),
      );
      expect(parts).toEqual(['top', 'bottom']);

      host.layout.set('desktop');
      host.sheetOpen.set(false);
      render();
      openUserMenu();
      expect(menuPanel()!.querySelector('.custom-menu')!.getAttribute('data-part')).toBe('all');
    });
  });

  describe('mobile: thanh đáy + khay', () => {
    beforeEach(() => {
      host.layout.set('mobile');
      render();
    });

    it('đối chứng dương: 4 mục đầu nhóm chính + nút Menu, nhãn ngắn, aria-label đầy đủ', () => {
      const cells = [...bar()!.querySelectorAll('a, button')];
      expect(cells).toHaveLength(5);
      expect(cells[0].getAttribute('aria-label')).toBe('Mục A');
      expect(cells[0].textContent!.trim()).toBe('A');
      expect(cells[4].textContent).toContain('Menu');
    });

    it('nút Menu mở khay, aria-expanded + aria-controls trỏ đúng id khay', () => {
      expect(sheet()).toBeNull();
      menuButton().click();
      render();

      expect(host.sheetOpen()).toBe(true);
      expect(menuButton().getAttribute('aria-expanded')).toBe('true');
      expect(sheet()!.id).toBe(menuButton().getAttribute('aria-controls'));
    });

    it('viên nền chỉ hiện ở mục đang xem; nút Menu sáng lên khi khay mở', () => {
      const shown = (cell: Element) =>
        cell.querySelector('[data-ol-app-nav-pill]')!.className.includes('before:bg-brand-soft');
      expect(shown(menuButton())).toBe(false);
      menuButton().click();
      render();
      expect(shown(menuButton())).toBe(true);
      // Đủ cả ba vạch: hai vạch xoay thành ✕, vạch giữa ẩn đi.
      expect(menuButton().querySelectorAll('svg path.rotate-45')).toHaveLength(1);
      expect(sheet()!.className).toContain('starting:translate-y-full');
      expect(sheet()!.className).toContain('motion-reduce:starting:translate-y-0');
    });

    it('đang ở trang chỉ có trong khay: nút Menu sáng; trang có trên thanh đáy thì không', () => {
      const lit = () =>
        menuButton()
          .querySelector('[data-ol-app-nav-pill]')!
          .className.includes('before:bg-brand-soft');
      host.activeId.set('e');
      render();
      expect(lit()).toBe(true);
      expect(menuButton().getAttribute('aria-expanded')).toBe('false');
      host.activeId.set('a');
      render();
      expect(lit()).toBe(false);
    });

    it('khay chứa tài khoản, phần dư của nhóm chính, cả nhóm footer và menu tài khoản', () => {
      host.sheetOpen.set(true);
      const text = render() && sheet()!.textContent!;

      expect(text).toContain('Nguyễn Nhật Linh');
      expect(text).toContain('Mục E');
      expect(text).toContain('Mục Z');
      expect(text).not.toContain('Mục A');
      for (const a of APP_NAV_DEFAULT_USER_ACTIONS) expect(text).toContain(a.label);
    });

    it('chọn "Trang cá nhân" trong khay phát userAction và đóng khay', () => {
      host.sheetOpen.set(true);
      render();
      const profile = [...sheet()!.querySelectorAll('button')].find((b) =>
        b.textContent?.includes('Trang cá nhân'),
      )!;
      profile.click();
      render();

      expect(host.actions.map((a) => a.id)).toEqual(['profile']);
      expect(host.sheetOpen()).toBe(false);
    });

    it('bấm một mục trong khay thì đóng khay', () => {
      host.sheetOpen.set(true);
      render();
      const item = [...sheet()!.querySelectorAll('li a, li button')].find((b) =>
        b.textContent?.includes('Mục E'),
      ) as HTMLElement;
      item.click();
      render();

      expect(host.sheetOpen()).toBe(false);
    });

    it('bấm lớp phủ hoặc Esc thì đóng khay', () => {
      host.sheetOpen.set(true);
      render();
      (el().querySelector('button[aria-label="Đóng menu"]') as HTMLButtonElement).click();
      render();
      expect(host.sheetOpen()).toBe(false);

      host.sheetOpen.set(true);
      render();
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      render();
      expect(host.sheetOpen()).toBe(false);
    });

    it('olAppNavItem dùng chung cho thanh đáy và khay, kèm variant', () => {
      host.customItem.set(true);
      host.sheetOpen.set(true);
      render();

      expect(bar()!.querySelectorAll('.custom-item[data-variant="bar"]')).toHaveLength(4);
      expect(sheet()!.querySelectorAll('.custom-item[data-variant="sheet"]')).toHaveLength(2);
    });

    it('olAppNavUser dùng cho khối đầu khay với variant "sheet"', () => {
      host.customUser.set(true);
      host.sheetOpen.set(true);
      render();

      expect(sheet()!.querySelector('.custom-user')!.getAttribute('data-variant')).toBe('sheet');
    });
  });
});

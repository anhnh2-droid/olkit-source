import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlAppNav } from './app-nav.component';
import { OL_APP_NAV_TEMPLATES } from './app-nav-templates';
import type { AppNavConfig, AppNavLayout } from './app-nav.types';

/**
 * `ol-app-nav` — nhóm có tiêu đề, menu con 3 cấp, khe đầu/chân menu
 * (2026-10-06, theo cấu trúc sidebar code-demo của loop-web).
 *
 * Router thật + route bắt mọi URL: mục đang chọn và nhánh tự mở đều tính từ
 * URL, nên phải điều hướng thật mới kiểm được.
 */
@Component({ standalone: true, template: '' })
class Blank {}

const CONFIG: AppNavConfig = {
  groups: [
    {
      section: 'main',
      label: 'Quản lý trường học',
      items: [
        {
          id: 'account',
          label: 'Quản lý tài khoản',
          icon: 'calendar-add',
          children: [
            { id: 'teacher', label: 'Quản lý giáo viên', icon: '', route: '/school/teacher' },
            { id: 'student', label: 'Quản lý học sinh', icon: '', route: '/school/student' },
          ],
        },
        { id: 'schedule', label: 'Thời khoá biểu', icon: 'calendar-add', route: '/schedule' },
      ],
    },
    {
      section: 'main',
      label: 'Báo cáo và thống kê',
      items: [
        {
          id: 'report',
          label: 'Báo cáo',
          icon: 'calendar-add',
          children: [
            {
              id: 'assignment',
              label: 'Bài tập',
              icon: '',
              children: [
                {
                  id: 'by-teacher',
                  label: 'Theo giáo viên',
                  icon: '',
                  route: '/report/assignment/teacher',
                },
                { id: 'by-class', label: 'Theo lớp', icon: '', route: '/report/assignment/class' },
              ],
            },
            {
              id: 'mastery',
              label: 'Tự luyện',
              icon: '',
              children: [
                { id: 'by-grade', label: 'Theo mức độ', icon: '', route: '/report/mastery/grade' },
              ],
            },
          ],
        },
        {
          id: 'exam',
          label: 'Quản lý kỳ thi',
          icon: 'calendar-add',
          route: '/exam/list',
          activeRoutes: ['/exam/detail'],
          extraText: 'beta',
        },
      ],
    },
    {
      section: 'footer',
      items: [{ id: 'help', label: 'Hỗ trợ', icon: 'question-circle', route: '/help' }],
    },
  ],
  user: { name: 'Nguyễn Nhật Linh' },
};

@Component({
  standalone: true,
  imports: [OlAppNav, OL_APP_NAV_TEMPLATES],
  template: `
    <ol-app-nav
      [config]="config()"
      [layout]="layout()"
      [(collapsed)]="collapsed"
      [(mobileMenuOpen)]="sheetOpen"
      [mobileParentTiles]="parentTiles()"
      [expandAll]="expandAll()"
    >
      @if (slots()) {
        <ng-template olAppNavHeader let-collapsed let-variant="variant">
          <div class="slot-header" [attr.data-variant]="variant">
            {{ collapsed ? 'h' : 'HEADER' }}
          </div>
        </ng-template>
        <ng-template olAppNavFooter let-variant="variant">
          <div class="slot-footer" [attr.data-variant]="variant">Niên khoá 2026 - 2027</div>
        </ng-template>
      }
    </ol-app-nav>
  `,
})
class Host {
  readonly config = signal<AppNavConfig>(CONFIG);
  readonly layout = signal<AppNavLayout>('desktop');
  readonly collapsed = signal(false);
  readonly sheetOpen = signal(false);
  readonly slots = signal(false);
  readonly parentTiles = signal(false);
  readonly expandAll = signal(false);
}

describe('OlAppNav — nhóm, menu con, khe đầu/chân', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideRouter([{ path: '**', component: Blank }])],
    }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  const el = () => fixture.nativeElement as HTMLElement;
  const rail = () => el().querySelector('nav[aria-label="Menu điều hướng"]') as HTMLElement;
  const render = () => fixture.detectChanges();
  const go = async (url: string) => {
    await router.navigateByUrl(url);
    render();
  };
  const byText = (root: HTMLElement, text: string) =>
    [...root.querySelectorAll<HTMLElement>('a, button')].find((e) => e.textContent?.includes(text));

  describe('nhóm có tiêu đề', () => {
    it('đối chứng dương: hai tiêu đề nhóm hiện khi menu mở', () => {
      expect(rail().textContent).toContain('Quản lý trường học');
      expect(rail().textContent).toContain('Báo cáo và thống kê');
    });

    it('thu gọn thì tiêu đề nhóm biến mất khỏi DOM', () => {
      host.collapsed.set(true);
      render();
      expect(rail().textContent).not.toContain('Quản lý trường học');
    });

    it('nhãn phụ extraText hiện cạnh tên', () => {
      expect(byText(rail(), 'Quản lý kỳ thi')!.textContent).toContain('beta');
    });
  });

  describe('menu con', () => {
    it('đối chứng dương: mục cha là nút aria-expanded, con chưa vẽ khi đóng', () => {
      const parent = byText(rail(), 'Quản lý tài khoản')!;
      expect(parent.tagName).toBe('BUTTON');
      expect(parent.getAttribute('aria-expanded')).toBe('false');
      expect(rail().textContent).not.toContain('Quản lý giáo viên');
    });

    it('bấm mục cha thì mở nhánh, con thụt cấp 2 (ps-10), bấm lại thì đóng', () => {
      byText(rail(), 'Quản lý tài khoản')!.click();
      render();

      const child = byText(rail(), 'Quản lý giáo viên')!;
      expect(child.tagName).toBe('A');
      expect(child.className).toContain('ps-10');
      expect(byText(rail(), 'Quản lý tài khoản')!.getAttribute('aria-expanded')).toBe('true');

      byText(rail(), 'Quản lý tài khoản')!.click();
      render();
      expect(byText(rail(), 'Quản lý giáo viên')).toBeUndefined();
    });

    it('cha và con CÙNG cỡ: cao 40px (h-10), chữ 16px — người dùng yêu cầu 2026-10-06', () => {
      byText(rail(), 'Quản lý tài khoản')!.click();
      render();
      const parent = byText(rail(), 'Quản lý tài khoản')!.className;
      const child = byText(rail(), 'Quản lý giáo viên')!.className;
      for (const cls of [parent, child]) {
        expect(cls).toContain('h-10');
        expect(cls).toContain('text-base');
      }
    });

    it('cấp 3 thụt ps-14', () => {
      byText(rail(), 'Báo cáo')!.click();
      render();
      byText(rail(), 'Bài tập')!.click();
      render();
      expect(byText(rail(), 'Theo lớp')!.className).toContain('ps-14');
    });
  });

  describe('mục đang chọn theo URL', () => {
    it('đối chứng dương: vào trang con thì nhánh tự mở, con mang active + aria-current', async () => {
      await go('/school/student');

      const child = byText(rail(), 'Quản lý học sinh')!;
      expect(child.className).toContain('ol-app-nav-item-active');
      expect(child.getAttribute('aria-current')).toBe('page');
      expect(byText(rail(), 'Quản lý giáo viên')!.className).not.toContain(
        'ol-app-nav-item-active',
      );
    });

    it('mục cha chứa trang đang mở: menu mở thì chỉ đậm chữ, thu gọn thì tô như mục chọn', async () => {
      await go('/school/student');
      const parent = () => byText(rail(), 'Quản lý tài khoản')!;
      expect(parent().className).toContain('font-semibold');
      expect(parent().className).not.toContain('ol-app-nav-item-active');

      host.collapsed.set(true);
      render();
      expect(rail().querySelector('button[aria-label="Quản lý tài khoản"]')!.className).toContain(
        'ol-app-nav-item-active',
      );
    });

    it('trang cháu (cấp 3) mở cả hai tầng cha', async () => {
      await go('/report/assignment/class?tab=2');
      expect(byText(rail(), 'Theo lớp')!.className).toContain('ol-app-nav-item-active');
    });

    it('activeRoutes: trang chi tiết tính là mục "Quản lý kỳ thi"', async () => {
      await go('/exam/detail/42');
      expect(byText(rail(), 'Quản lý kỳ thi')!.className).toContain('ol-app-nav-item-active');
    });

    it('khớp theo đoạn đường dẫn, không theo chuỗi con: /schedule-x không sáng /schedule', async () => {
      await go('/schedule-x');
      expect(byText(rail(), 'Thời khoá biểu')!.className).not.toContain('ol-app-nav-item-active');
    });
  });

  describe('chỉ mở một nhánh mỗi cấp (accordion)', () => {
    const open = (label: string) => {
      byText(rail(), label)!.click();
      render();
    };
    const expanded = (label: string) => byText(rail(), label)!.getAttribute('aria-expanded');

    it('đối chứng dương: mở hai mục cha khác nhóm thì mục mở trước tự đóng', () => {
      open('Quản lý tài khoản');
      expect(expanded('Quản lý tài khoản')).toBe('true');

      open('Báo cáo');
      expect(expanded('Báo cáo')).toBe('true');
      expect(expanded('Quản lý tài khoản')).toBe('false');
      expect(byText(rail(), 'Quản lý giáo viên')).toBeUndefined();
    });

    it('mục cha đang mở giữ nền nổi + chữ đậm; đóng thì mất', () => {
      open('Quản lý tài khoản');
      const cls = () => byText(rail(), 'Quản lý tài khoản')!.className;
      expect(cls()).toContain('ol-app-nav-item-open');
      expect(cls()).toContain('font-semibold');
      expect(cls()).toMatch(/(^| )bg-\[var\(--bg-app-nav-hover/);
      expect(cls()).not.toContain('ol-app-nav-item-active');

      open('Quản lý tài khoản');
      expect(cls()).not.toContain('ol-app-nav-item-open');
    });

    it('cấp 2 đang mở dùng nền nhạt hơn cấp 1 (bg-white/10)', () => {
      open('Báo cáo');
      open('Bài tập');
      expect(byText(rail(), 'Bài tập')!.className).toContain('bg-white/10');
    });

    it('cấp 2: mở "Tự luyện" thì "Bài tập" cùng cha đóng', () => {
      open('Báo cáo');
      open('Bài tập');
      expect(byText(rail(), 'Theo lớp')).toBeTruthy();

      open('Tự luyện');
      expect(byText(rail(), 'Theo mức độ')).toBeTruthy();
      expect(byText(rail(), 'Theo lớp')).toBeUndefined();
      expect(expanded('Báo cáo')).toBe('true');
    });

    it('đóng mục cha thì đóng luôn nhánh con — mở lại thấy con đang đóng', () => {
      open('Báo cáo');
      open('Bài tập');
      open('Báo cáo');
      open('Báo cáo');

      expect(expanded('Bài tập')).toBe('false');
      expect(byText(rail(), 'Theo lớp')).toBeUndefined();
    });

    it('đổi trang thì chỉ còn mở đúng đường tới trang đó', async () => {
      open('Quản lý tài khoản');
      await go('/report/assignment/class');

      expect(expanded('Quản lý tài khoản')).toBe('false');
      expect(expanded('Báo cáo')).toBe('true');
      expect(expanded('Bài tập')).toBe('true');
      expect(expanded('Tự luyện')).toBe('false');
    });

    it('khay mobile theo cùng luật', () => {
      host.layout.set('mobile');
      host.sheetOpen.set(true);
      render();
      const sheet = el().querySelector('[role="dialog"]') as HTMLElement;
      byText(sheet, 'Quản lý tài khoản')!.click();
      render();
      byText(sheet, 'Báo cáo')!.click();
      render();

      expect(byText(sheet, 'Quản lý giáo viên')).toBeUndefined();
      expect(byText(sheet, 'Bài tập')).toBeTruthy();
    });
  });

  describe('expandAll — mở sẵn mọi mục cha, bỏ accordion', () => {
    const open = (label: string) => {
      byText(rail(), label)!.click();
      render();
    };
    const expanded = (label: string) => byText(rail(), label)!.getAttribute('aria-expanded');

    beforeEach(() => {
      host.expandAll.set(true);
      render();
    });

    it('đối chứng dương: mọi mục cha, mọi cấp đều mở sẵn', () => {
      for (const label of ['Quản lý tài khoản', 'Báo cáo', 'Bài tập', 'Tự luyện']) {
        expect(expanded(label)).toBe('true');
      }
      expect(byText(rail(), 'Quản lý giáo viên')).toBeTruthy();
      expect(byText(rail(), 'Theo mức độ')).toBeTruthy();
    });

    it('đóng một nhánh không đụng nhánh khác; mở lại không đóng anh em', () => {
      open('Quản lý tài khoản');
      expect(expanded('Quản lý tài khoản')).toBe('false');
      expect(expanded('Báo cáo')).toBe('true');

      open('Quản lý tài khoản');
      expect(expanded('Quản lý tài khoản')).toBe('true');
      expect(expanded('Báo cáo')).toBe('true');
    });

    it('nhánh đã đóng giữ đóng khi config dựng lại và khi đổi trang', async () => {
      open('Quản lý tài khoản');
      host.config.set({ ...CONFIG });
      render();
      expect(expanded('Quản lý tài khoản')).toBe('false');

      await go('/report/assignment/class');
      expect(expanded('Quản lý tài khoản')).toBe('false');
      expect(expanded('Tự luyện')).toBe('true');
    });

    it('đổi trang vào nhánh đã đóng thì nhánh đó mở lại', async () => {
      open('Quản lý tài khoản');
      await go('/school/teacher');
      expect(expanded('Quản lý tài khoản')).toBe('true');
    });

    it('khay mobile cũng mở sẵn mọi nhánh', () => {
      host.layout.set('mobile');
      host.sheetOpen.set(true);
      render();
      const sheet = el().querySelector('[role="dialog"]') as HTMLElement;
      expect(byText(sheet, 'Quản lý giáo viên')).toBeTruthy();
      expect(byText(sheet, 'Theo lớp')).toBeTruthy();
    });
  });

  describe('menu nổi khi thu gọn', () => {
    const trigger = () =>
      rail().querySelector('button[aria-label="Quản lý tài khoản"]') as HTMLButtonElement;
    const wrap = () => trigger().closest('ol-dropdown')!.parentElement as HTMLElement;
    const panel = () => document.querySelector('[role="menu"]:not(.hidden)') as HTMLElement | null;

    beforeEach(() => {
      host.collapsed.set(true);
      render();
    });

    afterEach(() => document.querySelectorAll('[role="menu"]').forEach((m) => m.remove()));

    it('đối chứng dương: rê chuột vào mục cha thì menu con hiện nổi, menu dọc VẪN thu gọn', () => {
      expect(panel()).toBeNull();
      wrap().dispatchEvent(new MouseEvent('mouseenter'));
      render();

      expect(trigger().getAttribute('aria-expanded')).toBe('true');
      const text = panel()!.textContent!;
      expect(text).toContain('Quản lý tài khoản');
      expect(text).toContain('Quản lý giáo viên');
      expect(text).toContain('Quản lý học sinh');
      expect(host.collapsed()).toBe(true);
    });

    it('rời chuột thì đóng sau ~150ms (đủ băng qua khe sang panel)', async () => {
      wrap().dispatchEvent(new MouseEvent('mouseenter'));
      render();
      wrap().dispatchEvent(new MouseEvent('mouseleave'));
      render();
      expect(panel()).toBeTruthy();

      await new Promise((r) => setTimeout(r, 200));
      render();
      expect(panel()).toBeNull();
    });

    it('rê sang panel thì huỷ hẹn đóng', async () => {
      wrap().dispatchEvent(new MouseEvent('mouseenter'));
      render();
      wrap().dispatchEvent(new MouseEvent('mouseleave'));
      panel()!.firstElementChild!.dispatchEvent(new MouseEvent('mouseenter'));
      await new Promise((r) => setTimeout(r, 200));
      render();
      expect(panel()).toBeTruthy();
    });

    it('bấm mục cha (không rê chuột) cũng mở — cho bàn phím / màn cảm ứng', () => {
      trigger().click();
      render();
      expect(panel()).toBeTruthy();
    });

    it('menu con 3 cấp: con có cháu thành nhãn nhóm, cháu là liên kết; mục đang chọn mang selected', async () => {
      await go('/report/assignment/class');
      const t = rail().querySelector('button[aria-label="Báo cáo"]') as HTMLButtonElement;
      t.closest('ol-dropdown')!.parentElement!.dispatchEvent(new MouseEvent('mouseenter'));
      render();

      const p = panel()!;
      expect(p.textContent).toContain('Bài tập');
      const link = [...p.querySelectorAll('a')].find((a) => a.textContent?.includes('Theo lớp'))!;
      expect(link.getAttribute('href')).toBe('/report/assignment/class');
      // `selected` của ol-dropdown-item: nền brand-soft + chữ đậm
      expect(link.className).toContain('bg-brand-soft');
      const other = [...p.querySelectorAll('a')].find((a) =>
        a.textContent?.includes('Theo giáo viên'),
      )!;
      expect(other.className).not.toContain('bg-brand-soft');
    });

    it('chọn một mục trong menu nổi thì menu đóng', () => {
      trigger().click();
      render();
      const link = [...panel()!.querySelectorAll('a')].find((a) =>
        a.textContent?.includes('Quản lý học sinh'),
      ) as HTMLElement;
      link.click();
      render();
      expect(panel()).toBeNull();
    });
  });

  describe('khe đầu / chân menu', () => {
    beforeEach(() => {
      host.slots.set(true);
      render();
    });

    it('đối chứng dương: olAppNavHeader dưới logo, olAppNavFooter cuối danh sách, variant rail', () => {
      const header = rail().querySelector('.slot-header')!;
      expect(header.getAttribute('data-variant')).toBe('rail');
      expect(header.textContent!.trim()).toBe('HEADER');
      expect(rail().querySelector('.slot-footer')!.textContent).toContain('Niên khoá');
    });

    it('khe đầu nhận trạng thái thu gọn', () => {
      host.collapsed.set(true);
      render();
      expect(rail().querySelector('.slot-header')!.textContent!.trim()).toBe('h');
    });

    it('khay mobile cũng hiện hai khe, variant sheet', () => {
      host.layout.set('mobile');
      host.sheetOpen.set(true);
      render();
      const sheet = el().querySelector('[role="dialog"]')!;
      expect(sheet.querySelector('.slot-header')!.getAttribute('data-variant')).toBe('sheet');
      expect(sheet.querySelector('.slot-footer')).toBeTruthy();
    });

    it('khay nằm TRÊN thanh đáy: thanh z-50 vẫn thấy, khay + lớp phủ dừng ở mép trên thanh; dòng khay cao 40px', () => {
      host.layout.set('mobile');
      host.sheetOpen.set(true);
      render();
      const bar = el().querySelector('nav[aria-label="Điều hướng chính"]') as HTMLElement;
      const sheet = el().querySelector('[role="dialog"]') as HTMLElement;
      const overlay = el().querySelector('button[aria-label="Đóng menu"]') as HTMLElement;
      const BAR = 'calc(3.5rem+env(safe-area-inset-bottom))';
      expect(bar).toBeTruthy();
      expect(bar.className).toContain('z-50');
      expect(bar.className).toContain(`h-[${BAR}]`);
      // khung như cũ: kéo hết bề ngang, dính mép trên thanh đáy, bo 2 góc trên
      expect(sheet.className).toContain(`bottom-[${BAR}]`);
      expect(sheet.className).toContain('inset-x-0');
      expect(sheet.className).toContain('rounded-t-2xl');
      expect(overlay.className).toContain(`bottom-[${BAR}]`);
      expect(overlay.className).not.toContain('inset-0');
      const rows = [
        ...sheet.querySelectorAll('nav ~ * a, [role="dialog"] li > a, [role="dialog"] li > button'),
      ];
      expect(rows.length).toBeGreaterThan(0);
      for (const r of rows) {
        expect(r.className).toContain('h-10');
        expect(r.className).toContain('rounded-md'); // mỗi dòng bo riêng
      }
    });

    it('khay: khung bọc khe mang empty:hidden — template không vẽ gì thì không còn dải trống', () => {
      host.layout.set('mobile');
      host.sheetOpen.set(true);
      render();
      const sheet = el().querySelector('[role="dialog"]')!;
      for (const sel of ['.slot-header', '.slot-footer']) {
        const wrap = sheet.querySelector(sel)!.parentElement!;
        expect(wrap.className).toContain('empty:hidden');
        expect(wrap.matches(':empty')).toBe(false); // có nội dung thì vẫn hiện
      }
    });
  });

  describe('mobile', () => {
    beforeEach(() => {
      host.layout.set('mobile');
      render();
    });

    it('đối chứng dương: thanh đáy chỉ nhận mục có route và KHÔNG có con', () => {
      const bar = el().querySelector('nav[aria-label="Điều hướng chính"]')!;
      const labels = [...bar.querySelectorAll('a')].map((a) => a.getAttribute('aria-label'));
      expect(labels).toEqual(['Thời khoá biểu', 'Quản lý kỳ thi']);
    });

    describe('config.mobileBar — sắp thanh đáy riêng, desktop giữ nguyên', () => {
      const barLabels = () =>
        [...el().querySelectorAll('nav[aria-label="Điều hướng chính"] a')].map((a) =>
          a.getAttribute('aria-label'),
        );

      it('đúng id, đúng thứ tự khai — lấy được cả mục con và mục nhóm footer', () => {
        host.config.set({ ...CONFIG, mobileBar: ['help', 'by-class', 'schedule'] });
        render();
        expect(barLabels()).toEqual(['Hỗ trợ', 'Theo lớp', 'Thời khoá biểu']);
      });

      it('bỏ qua id lạ / mục cha / mục không route, báo console.warn', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        host.config.set({ ...CONFIG, mobileBar: ['nope', 'report', 'exam'] });
        render();
        expect(barLabels()).toEqual(['Quản lý kỳ thi']);
        expect(warn).toHaveBeenCalledTimes(2);
        warn.mockRestore();
      });

      it('mục gốc đã lên thanh đáy không lặp trong khay; mục gốc khác vẫn ở khay', () => {
        host.config.set({ ...CONFIG, mobileBar: ['help'] });
        host.sheetOpen.set(true);
        render();
        const sheet = el().querySelector('[role="dialog"]') as HTMLElement;
        expect(byText(sheet, 'Hỗ trợ')).toBeUndefined();
        expect(byText(sheet, 'Thời khoá biểu')).toBeTruthy();
      });

      it('desktop không đổi: menu dọc vẫn theo thứ tự groups', () => {
        host.layout.set('desktop');
        host.config.set({ ...CONFIG, mobileBar: ['help', 'schedule'] });
        render();
        const rail = el().querySelector('nav[aria-label="Menu điều hướng"]')!.textContent!;
        expect(rail.indexOf('Thời khoá biểu')).toBeLessThan(rail.indexOf('Hỗ trợ'));
      });
    });

    describe('mobileParentTiles — mục cha lên thanh đáy, chạm thì mở khay ở nhánh đó', () => {
      const bar = () => el().querySelector('nav[aria-label="Điều hướng chính"]') as HTMLElement;
      const tile = (label: string) => bar().querySelector<HTMLElement>(`[aria-label="${label}"]`)!;
      const sheet = () => el().querySelector('[role="dialog"]') as HTMLElement | null;

      beforeEach(() => {
        host.parentTiles.set(true);
        render();
      });

      it('đối chứng dương: mục cha lên thanh đáy theo thứ tự groups, là nút', () => {
        const labels = [...bar().querySelectorAll('[aria-label]')].map((e) =>
          e.getAttribute('aria-label'),
        );
        expect(labels).toEqual([
          'Quản lý tài khoản',
          'Thời khoá biểu',
          'Báo cáo',
          'Quản lý kỳ thi',
        ]);
        expect(tile('Báo cáo').tagName).toBe('BUTTON');
        expect(tile('Thời khoá biểu').tagName).toBe('A');
      });

      it('chạm ô cha: mở khay, đúng nhánh mở, nhánh cùng cấp đóng; chạm lần nữa thì đóng khay', () => {
        tile('Báo cáo').click();
        render();
        expect(host.sheetOpen()).toBe(true);
        expect(tile('Báo cáo').getAttribute('aria-expanded')).toBe('true');
        expect(byText(sheet()!, 'Bài tập')).toBeTruthy();

        tile('Quản lý tài khoản').click();
        render();
        expect(host.sheetOpen()).toBe(true);
        expect(byText(sheet()!, 'Quản lý giáo viên')).toBeTruthy();
        expect(byText(sheet()!, 'Bài tập')).toBeUndefined();
        expect(tile('Báo cáo').getAttribute('aria-expanded')).toBe('false');

        tile('Quản lý tài khoản').click();
        render();
        expect(host.sheetOpen()).toBe(false);
      });

      it('ô cha được tô khi trang đang xem nằm trong nhánh', async () => {
        expect(tile('Quản lý tài khoản').className).not.toContain('text-fg-brand');
        await go('/school/student');
        expect(tile('Quản lý tài khoản').className).toContain('text-fg-brand');
      });

      it('mục cha vẫn ở khay (để vẽ con); mục lá trên thanh đáy thì không lặp', () => {
        host.sheetOpen.set(true);
        render();
        expect(byText(sheet()!, 'Báo cáo')).toBeTruthy();
        expect(byText(sheet()!, 'Thời khoá biểu')).toBeUndefined();
      });

      it('config.mobileBar nhận id mục cha, không cảnh báo', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        host.config.set({ ...CONFIG, mobileBar: ['report', 'help'] });
        render();
        const labels = [...bar().querySelectorAll('[aria-label]')].map((e) =>
          e.getAttribute('aria-label'),
        );
        expect(labels).toEqual(['Báo cáo', 'Hỗ trợ']);
        expect(warn).not.toHaveBeenCalled();
        warn.mockRestore();
      });
    });

    it('khay giữ tiêu đề nhóm và mở được menu con mà KHÔNG đổi trạng thái thu gọn', () => {
      host.collapsed.set(true);
      host.sheetOpen.set(true);
      render();
      const sheet = el().querySelector('[role="dialog"]') as HTMLElement;
      expect(sheet.textContent).toContain('Quản lý trường học');

      byText(sheet, 'Quản lý tài khoản')!.click();
      render();

      expect(byText(sheet, 'Quản lý giáo viên')).toBeTruthy();
      expect(host.collapsed()).toBe(true);
      expect(host.sheetOpen()).toBe(true);
    });
  });
});

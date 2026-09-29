import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { NavbarCollapseAt, OlNavbar } from './navbar.component';
import { OlNavbarItem } from './navbar-item.component';

@Component({
  standalone: true,
  imports: [OlNavbar, OlNavbarItem],
  template: `
    <ol-navbar [collapseAt]="collapseAt()" [compactItems]="compact()">
      <ol-navbar-item icon="solar:home-2-linear">Trang chủ</ol-navbar-item>
      <ol-navbar-item icon="solar:home-2-linear" label="Bài tập" />
      <ol-navbar-item>Chỉ chữ</ol-navbar-item>
    </ol-navbar>
  `,
})
class Host {
  collapseAt = signal<NavbarCollapseAt>('xl');
  compact = signal(false);
}

/**
 * Mốc gập menu và thu gọn mục. jsdom không có container query nên chỉ kiểm
 * class — việc Tailwind sinh đủ CSS cho ba bộ class do e2e đo getComputedStyle.
 */
describe('OlNavbar — collapseAt và compactItems', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  const mount = async () => {
    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    return {
      host: f.componentInstance,
      stable: () => f.whenStable(),
      toggle: () => el.querySelector<HTMLElement>('button[aria-label="Đóng/Mở menu"]')!,
      wrap: () => el.querySelector('ol-navbar-item')!.parentElement!,
      items: () => [...el.querySelectorAll<HTMLElement>('ol-navbar-item')],
    };
  };

  it('đối chứng: mặc định gập ở 78rem như cũ', async () => {
    const t = await mount();
    expect(t.toggle().classList).toContain('@[78rem]:hidden');
    expect(t.wrap().classList).toContain('@[78rem]:flex');
  });

  const EXPECT: Record<NavbarCollapseAt, string> = { md: '@3xl', lg: '@5xl', xl: '@[78rem]' };
  for (const [bp, prefix] of Object.entries(EXPECT) as [NavbarCollapseAt, string][]) {
    it(`collapseAt="${bp}": nút ☰ ẩn và menu hiện từ ${prefix}`, async () => {
      const t = await mount();
      t.host.collapseAt.set(bp);
      await t.stable();
      expect(t.toggle().classList).toContain(`${prefix}:hidden`);
      expect(t.wrap().classList).toContain(`${prefix}:flex`);
      // Không lẫn mốc khác.
      for (const other of Object.values(EXPECT).filter((p) => p !== prefix)) {
        expect(t.toggle().classList).not.toContain(`${other}:hidden`);
      }
    });
  }

  it('compactItems: khối menu mang class ẩn icon ở nấc text, ẩn chữ ở nấc compact', async () => {
    const t = await mount();
    expect(t.wrap().className).not.toContain('ol-nav-label');
    t.host.compact.set(true);
    await t.stable();
    expect(t.wrap().classList).toContain(
      'group-data-[density=text]/navbar:[&_.ol-nav-icon:has(~.ol-nav-label:not(:empty))]:hidden!',
    );
    expect(t.wrap().classList).toContain(
      'group-data-[density=compact]/navbar:[&_.ol-nav-label]:sr-only',
    );
  });

  /**
   * Chọn nấc: jsdom không dựng layout nên giả lập bề rộng từng khối trong hàng
   * THEO nấc đang đặt — đúng như trình duyệt: đặt `data-density` là nội dung
   * co lại ngay khi đo.
   */
  describe('chọn nấc theo chỗ trống', () => {
    // Bề rộng [logo, menu, nút] ở từng nấc. Không có gap (jsdom trả rỗng → 0).
    const WIDTHS: Record<string, [number, number, number]> = {
      full: [200, 700, 300], // 1200
      medium: [120, 700, 230], // 1050
      text: [120, 580, 230], // 930
      compact: [120, 260, 230], // 610
    };
    const setup = async (room: number) => {
      const f = TestBed.createComponent(Host);
      f.componentInstance.compact.set(true);
      f.componentInstance.collapseAt.set('md');
      await f.whenStable();
      const el = f.nativeElement as HTMLElement;
      const nav = el.querySelector('nav')!;
      const row = el.querySelector('ol-navbar-item')!.parentElement!.parentElement!;
      const kids = Array.from(row.children) as HTMLElement[];
      const pick = (k: HTMLElement) => {
        const i = [0, 1, kids.length - 1].indexOf(kids.indexOf(k));
        return i < 0 ? 0 : WIDTHS[nav.dataset['density'] ?? 'full'][i];
      };
      for (const k of kids) {
        Object.defineProperty(k, 'offsetWidth', { configurable: true, get: () => pick(k) });
        Object.defineProperty(k, 'scrollWidth', { configurable: true, get: () => pick(k) });
      }
      Object.defineProperty(row, 'clientWidth', { configurable: true, value: room });
      const navbar = f.debugElement.children[0].componentInstance as OlNavbar;
      navbar.updateDensity();
      return nav;
    };

    const CASES: [number, string, boolean][] = [
      [1300, 'full', false],
      [1200, 'full', false],
      [1100, 'medium', true],
      [1000, 'text', true],
      [700, 'compact', true],
    ];
    for (const [room, density, condensed] of CASES) {
      it(`hàng ${room}px → ${density}${condensed ? ' + data-condensed' : ''}`, async () => {
        const nav = await setup(room);
        expect(nav.dataset['density']).toBe(density);
        expect(nav.hasAttribute('data-condensed')).toBe(condensed);
      });
    }

    it('tắt compactItems thì luôn full, dù hàng rất hẹp', async () => {
      const f = TestBed.createComponent(Host);
      await f.whenStable();
      const navbar = f.debugElement.children[0].componentInstance as OlNavbar;
      navbar.updateDensity();
      expect((f.nativeElement as HTMLElement).querySelector('nav')!.dataset['density']).toBe(
        'full',
      );
    });
  });

  /** Chữ viết bằng nội dung chiếu vào cũng phải thu gọn được — bản đầu bỏ sót. */
  it('nhãn qua nội dung chiếu vào VÀ qua input label đều mang ol-nav-label khi có icon; có title; icon mang ol-nav-icon', async () => {
    const t = await mount();
    const [projected, viaInput, textOnly] = t.items();
    expect(projected.querySelector('.ol-nav-label')!.textContent!.trim()).toBe('Trang chủ');
    expect(viaInput.querySelector('.ol-nav-label')!.textContent!.trim()).toBe('Bài tập');
    expect(viaInput.querySelector('button')!.getAttribute('title')).toBe('Bài tập');
    expect(projected.querySelector('.ol-nav-icon')).not.toBeNull();
    // Mục chỉ có chữ: không gắn — ẩn chữ là ra nút rỗng.
    expect(textOnly.querySelector('.ol-nav-label')).toBeNull();
  });
});

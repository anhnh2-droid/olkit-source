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

  it('compactItems: khối menu ẩn nhãn dưới 78rem, hiện lại từ 78rem', async () => {
    const t = await mount();
    expect(t.wrap().className).not.toContain('ol-nav-label');
    t.host.compact.set(true);
    await t.stable();
    expect(t.wrap().classList).toContain('[&_.ol-nav-label]:sr-only');
    expect(t.wrap().classList).toContain('@[78rem]:[&_.ol-nav-label]:not-sr-only');
  });

  /** Chữ viết bằng nội dung chiếu vào cũng phải thu gọn được — bản đầu bỏ sót. */
  it('nhãn qua nội dung chiếu vào VÀ qua input label đều mang ol-nav-label khi có icon; có title', async () => {
    const t = await mount();
    const [projected, viaInput, textOnly] = t.items();
    expect(projected.querySelector('.ol-nav-label')!.textContent!.trim()).toBe('Trang chủ');
    expect(viaInput.querySelector('.ol-nav-label')!.textContent!.trim()).toBe('Bài tập');
    expect(viaInput.querySelector('button')!.getAttribute('title')).toBe('Bài tập');
    // Mục chỉ có chữ: không gắn — ẩn chữ là ra nút rỗng.
    expect(textOnly.querySelector('.ol-nav-label')).toBeNull();
  });
});

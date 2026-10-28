import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlNavbar } from './navbar.component';
import { OlNavbarItem } from './navbar-item.component';

/** Chỉ có mục menu desktop — không khai menu di động riêng. */
@Component({
  standalone: true,
  imports: [OlNavbar, OlNavbarItem],
  template: `
    <ol-navbar>
      <ol-navbar-item>Trang chủ</ol-navbar-item>
      <ol-navbar-item>Khoá học</ol-navbar-item>
    </ol-navbar>
  `,
})
class NavOnlyHost {}

/** Có menu di động riêng — mục desktop KHÔNG được hiện trùng trong ☰. */
@Component({
  standalone: true,
  imports: [OlNavbar, OlNavbarItem],
  template: `
    <ol-navbar>
      <ol-navbar-item>Trang chủ</ol-navbar-item>
      <div slot="mobile-links"><a href="#">Mục di động</a></div>
    </ol-navbar>
  `,
})
class MobileLinksHost {}

/**
 * ☰ trên khung hẹp. Đo iPhone 13 giả lập 2026-09-28: 5/7 thanh trên /navbar và
 * /blocks bấm ☰ ra bảng trống — mục desktop bị ẩn, panel chỉ chiếu slot di động
 * mà nơi gọi không khai.
 */
describe('OlNavbar — menu ☰', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  const mount = async <T>(host: new () => T) => {
    const fixture = TestBed.createComponent(host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const toggle = async () => {
      el.querySelector<HTMLButtonElement>('button[aria-controls], button[aria-expanded]')!.click();
      await fixture.whenStable();
    };
    const navWrap = () => el.querySelector('ol-navbar-item')!.parentElement!;
    return { el, toggle, navWrap };
  };

  it('đối chứng: đóng thì khối mục menu ẩn ở khung hẹp', async () => {
    const { navWrap } = await mount(NavOnlyHost);
    expect(navWrap().classList).toContain('hidden');
  });

  it('không có menu di động riêng: mở ☰ thì mục desktop hiện, xếp dọc', async () => {
    const { toggle, navWrap } = await mount(NavOnlyHost);
    await toggle();
    const cls = navWrap().classList;
    expect(cls).not.toContain('hidden');
    expect(cls).toContain('flex-col');
    expect(cls).toContain('absolute');
  });

  it('không có gì cho panel di động thì panel không vẽ dải trống', async () => {
    const { el, toggle } = await mount(NavOnlyHost);
    await toggle();
    const panel = el.querySelector('nav > div:last-child')!;
    expect(panel.classList).toContain('hidden');
  });

  it('có slot mobile-links: mở ☰ hiện panel, mục desktop vẫn ẩn (không trùng)', async () => {
    const { el, toggle, navWrap } = await mount(MobileLinksHost);
    await toggle();
    expect(navWrap().classList).toContain('hidden');
    const panel = el.querySelector('[slot=mobile-links]')!.parentElement!;
    expect(panel.classList).not.toContain('hidden');
  });

  it('đóng lại thì cả hai đều ẩn', async () => {
    const { el, toggle, navWrap } = await mount(MobileLinksHost);
    await toggle();
    await toggle();
    expect(navWrap().classList).toContain('hidden');
    expect(el.querySelector('[slot=mobile-links]')!.parentElement!.classList).toContain('hidden');
  });

  /** `@container` khoá bề rộng nội tại về 0 — host phải tự giãn đủ khung. */
  it('host giãn hết khung (không co về 0 trong khung flex)', async () => {
    const { el } = await mount(NavOnlyHost);
    expect(el.querySelector('ol-navbar')!.classList).toContain('w-full');
  });

  /** Báo 2026-09-28: "menu mobile phải đè lên nội dung chứ không đẩy xuống". */
  it('mở ☰: panel và khối mục xếp dọc đều NỔI (absolute), không nằm trong luồng', async () => {
    const withLinks = await mount(MobileLinksHost);
    await withLinks.toggle();
    const panel = withLinks.el.querySelector('[slot=mobile-links]')!.parentElement!;
    expect(panel.classList).toContain('absolute');

    const navOnly = await mount(NavOnlyHost);
    await navOnly.toggle();
    expect(navOnly.navWrap().classList).toContain('absolute');
  });
});

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlNavbarItem } from './navbar-item.component';

/**
 * `[active]="true"` phải gắn được class `active` NGAY CẢ KHI có router thật
 * đang chạy và không route nào khớp.
 *
 * Bản cũ dùng MỘT `<a>` mang cả `[routerLink]`, `[routerLinkActive]` và
 * `[class]="itemClasses()"`. Hai thứ sau cùng ghi vào thuộc tính `class`, và
 * `RouterLinkActive` ghi SAU nên nó thắng — chuỗi `'active …'` bị nuốt.
 *
 * Hỏng IM LẶNG: nền và chữ vẫn đúng vì chúng nằm trong cùng chuỗi, chỉ riêng
 * chữ `active` mất. Chỉ lộ khi rê chuột — đo /navbar 2026-09-24, mục đang mở
 * NHẠT ĐI (#e3eaff -> #f5f8ff) vì `not-[.active]:hover:bg-brand-softer` vẫn
 * áp dụng còn `[&.active]:hover:bg-brand-medium` thì không.
 *
 * Spec cũ KHÔNG bắt được vì nó dựng component trần với `provideRouter([])`:
 * không route nào khớp nên directive chẳng chạm vào `class`, test xanh trong
 * khi trình duyệt hỏng. Spec này dựng HOST THẬT có `routerLink` và điều hướng
 * router thật — đó là điều kiện duy nhất tái hiện được.
 */
@Component({
  standalone: true,
  imports: [OlNavbarItem],
  template: `<ol-navbar-item routerLink="/khac" [active]="true">Trang chủ</ol-navbar-item>`,
})
class HostRouterLink {}

@Component({
  standalone: true,
  imports: [OlNavbarItem],
  template: `<ol-navbar-item href="#" [active]="true">Trang chủ</ol-navbar-item>`,
})
class HostHref {}

@Component({
  standalone: true,
  imports: [OlNavbarItem],
  template: `<ol-navbar-item [active]="true">Trang chủ</ol-navbar-item>`,
})
class HostPlain {}

/** `active` TẮT — `routerLinkActive` phải chạy bình thường. */
@Component({
  standalone: true,
  imports: [OlNavbarItem],
  template: `<ol-navbar-item routerLink="/hien-tai">Trang chủ</ol-navbar-item>`,
})
class HostRouteMatches {}

@Component({
  standalone: true,
  imports: [OlNavbarItem],
  template: `<ol-navbar-item routerLink="/khac">Trang chủ</ol-navbar-item>`,
})
class HostRouteDiffers {}

describe('OlNavbarItem — [active] gắn class active ở cả ba nhánh', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'hien-tai', children: [] },
          { path: 'khac', children: [] },
        ]),
      ],
    });
  });

  const render = async <T>(host: new () => T) => {
    const router = TestBed.inject(Router);
    await router.navigate(['/hien-tai']); // route KHÁC với routerLink -> directive chạy và KHÔNG khớp
    const f = TestBed.createComponent(host);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    return (f.nativeElement as HTMLElement).querySelector<HTMLElement>('a, button')!;
  };

  it('nhánh routerLink — router đang ở route KHÁC, class active vẫn còn', async () => {
    const a = await render(HostRouterLink);
    expect([...a.classList]).toContain('active');
  });

  it('nhánh href — không dính routerLinkActive', async () => {
    const a = await render(HostHref);
    expect([...a.classList]).toContain('active');
  });

  it('nhánh trần — không routerLink, không href', async () => {
    const a = await render(HostPlain);
    expect([...a.classList]).toContain('active');
  });

  /**
   * Nhánh trần dùng để đổi tab TẠI CHỖ (không điều hướng). Bản trước vẽ `<a>`
   * không `href`: không nhận Tab, Enter không bấm được (đo /navbar 2026-09-28).
   */
  it('nhánh trần là <button type="button"> — Tab và Enter dùng được', async () => {
    const el = await render(HostPlain);
    expect(el.tagName).toBe('BUTTON');
    expect(el.getAttribute('type')).toBe('button');
    expect(el.tabIndex).toBe(0);
    expect(el.getAttribute('aria-current')).toBe('page');
  });

  /**
   * CHIỀU NGƯỢC LẠI — không có chiều này thì bản vá "tắt routerLinkActive khi
   * active() bật" có thể tắt nhầm cả khi `active()` TẮT, và điều hướng router
   * mất hẳn khả năng tô sáng mục đang mở mà mọi test vẫn xanh.
   */
  it('active() TẮT — routerLinkActive vẫn tô sáng khi route KHỚP', async () => {
    const a = await render(HostRouteMatches);
    expect([...a.classList]).toContain('active');
  });

  it('active() TẮT — route KHÔNG khớp thì không có class active', async () => {
    const a = await render(HostRouteDiffers);
    expect([...a.classList]).not.toContain('active');
  });

  /**
   * Nội render lồng phải xuất hiện ở CẢ BA nhánh. Khai nhiều `<ng-content>`
   * không `select` — kể cả ở các nhánh loại trừ nhau — thì Angular chỉ chiếu
   * vào MỘT chỗ và thực tế mất ở mọi nhánh: build xanh, khung vẫn vẽ, ruột
   * trống. Nên template gói nội render trong `ng-template` + `ngTemplateOutlet`.
   */
  it('nội render lồng hiện đủ ở cả ba nhánh', async () => {
    for (const host of [HostRouterLink, HostHref, HostPlain]) {
      const a = await render(host);
      expect({ host: host.name, text: a.textContent?.trim() }).toEqual({
        host: host.name,
        text: 'Trang chủ',
      });
    }
  });
});

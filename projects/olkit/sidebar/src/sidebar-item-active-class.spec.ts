import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlSidebarItem } from './sidebar-item.component';

/**
 * Cùng lỗi với `ol-navbar-item`, xem chú thích đầy đủ trong
 * `navbar-item-active-class.spec.ts`.
 *
 * `RouterLinkActive` và `[class]="itemClasses()"` cùng ghi vào thuộc tính
 * `class`; directive ghi SAU nên kết hợp `routerLink` + `[active]="true"` thì
 * chuỗi `'active …'` bị nuốt, và mục đang mở NHẠT ĐI khi rê chuột.
 *
 * Trang docs KHÔNG lộ lỗi này vì mọi mục active ở đó dùng nhánh `div` hoặc
 * `href` — chỉ lộ khi nơi dùng kết hợp `routerLink` với `[active]`.
 */
@Component({
  standalone: true,
  imports: [OlSidebarItem],
  template: `<ol-sidebar-item routerLink="/khac" [active]="true">Mục</ol-sidebar-item>`,
})
class HostForcedActive {}

@Component({
  standalone: true,
  imports: [OlSidebarItem],
  template: `<ol-sidebar-item routerLink="/hien-tai">Mục</ol-sidebar-item>`,
})
class HostRouteMatches {}

@Component({
  standalone: true,
  imports: [OlSidebarItem],
  template: `<ol-sidebar-item routerLink="/khac">Mục</ol-sidebar-item>`,
})
class HostRouteDiffers {}

describe('OlSidebarItem — [active] không bị RouterLinkActive nuốt', () => {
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
    await TestBed.inject(Router).navigate(['/hien-tai']);
    const f = TestBed.createComponent(host);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    return (f.nativeElement as HTMLElement).querySelector('a')!;
  };

  it('[active]="true" + routerLink trỏ route KHÁC — class active vẫn còn', async () => {
    expect([...(await render(HostForcedActive)).classList]).toContain('active');
  });

  /** Chiều ngược: tắt nhầm thì router mất hẳn khả năng tô sáng mà test vẫn xanh. */
  it('active() TẮT — routerLinkActive vẫn tô sáng khi route KHỚP', async () => {
    expect([...(await render(HostRouteMatches)).classList]).toContain('active');
  });

  it('active() TẮT — route KHÔNG khớp thì không có class active', async () => {
    expect([...(await render(HostRouteDiffers)).classList]).not.toContain('active');
  });
});

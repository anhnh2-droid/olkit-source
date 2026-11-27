import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { OlSidebar } from './sidebar.component';
import { OlSidebarItem } from './sidebar-item.component';
import { OlSidebarSubmenu } from './sidebar-submenu.component';

/**
 * Thu gọn phải tới được các con, không chỉ thu hẹp `<aside>`.
 *
 * Trước đây thu gọn chỉ đổi bề rộng: mục con giữ bố cục mở rộng nên nhãn bị
 * cắt, icon lệch, nhóm đang đóng mất hẳn. Nơi dùng (ds-onluyen-fe) phải vá
 * bằng ~90 dòng `::ng-deep` bám vào DOM nội bộ.
 *
 * Con đọc trạng thái qua `inject(OlSidebar, { optional: true })` — nội dung
 * chiếu vào có `ol-sidebar` là tổ tiên trong cây element injector.
 */
@Component({
  standalone: true,
  imports: [OlSidebar, OlSidebarItem, OlSidebarSubmenu],
  template: `
    <ol-sidebar [(collapsed)]="collapsed">
      <ol-sidebar-submenu label="Nhóm" [isOpen]="false">
        <ol-sidebar-item routerLink="/con" icon="home" [badge]="5" badgeColor="danger">
          Mục con
        </ol-sidebar-item>
      </ol-sidebar-submenu>
      <ol-sidebar-item href="/ngoai" icon="home">Liên kết</ol-sidebar-item>
      <ol-sidebar-item icon="home">Không liên kết</ol-sidebar-item>
    </ol-sidebar>
  `,
})
class HostSidebar {
  readonly collapsed = signal(false);
}

/** Khởi tạo ở trạng thái THU GỌN — đúng cách ds-onluyen-fe chạy dưới desktop. */
@Component({
  standalone: true,
  imports: [OlSidebar, OlSidebarItem],
  template: `
    <ol-sidebar [collapsed]="true">
      <ol-sidebar-item routerLink="/con" icon="home">Mục con</ol-sidebar-item>
    </ol-sidebar>
  `,
})
class HostStartCollapsed {}

describe('OlSidebar — trạng thái thu gọn tới các con', () => {
  let fixture: ComponentFixture<HostSidebar>;
  let el: HTMLElement;

  const items = () => [...el.querySelectorAll('ol-sidebar-item')] as HTMLElement[];
  const submenu = () => el.querySelector('ol-sidebar-submenu') as HTMLElement;
  /** Thẻ mang `itemClasses()` của từng mục: `<a>` (routerLink, href) hoặc `<div>`. */
  const links = () => items().map((i) => i.firstElementChild as HTMLElement);
  const labels = () => items().map((i) => i.querySelector('span.sr-only, span.truncate')!);

  const setCollapsed = async (v: boolean) => {
    fixture.componentInstance.collapsed.set(v);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [HostSidebar],
      providers: [provideRouter([])],
    });
    fixture = TestBed.createComponent(HostSidebar);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('host của sidebar, mục và nhóm cùng mang class collapsed + data-collapsed', async () => {
    const hosts = () => [el.querySelector('ol-sidebar')!, submenu(), ...items()];

    for (const h of hosts()) {
      expect(h.classList).not.toContain('collapsed');
      expect(h.hasAttribute('data-collapsed')).toBe(false);
    }

    await setCollapsed(true);
    for (const h of hosts()) {
      expect(h.classList).toContain('collapsed');
      expect(h.getAttribute('data-collapsed')).toBe('true');
    }
  });

  it('mục: icon giữa, không đệm ngang, có relative để neo badge — cả ba nhánh', async () => {
    await setCollapsed(true);

    expect(links().map((l) => l.tagName)).toEqual(['A', 'A', 'DIV']);
    for (const l of links()) {
      expect([...l.classList]).toEqual(
        expect.arrayContaining(['relative', 'justify-center', 'px-0']),
      );
      // ĐỐI CHỨNG: class của bố cục mở rộng không được nằm chung, nếu không
      // kết quả tuỳ thứ tự luật trong file CSS
      expect([...l.classList]).not.toContain('justify-between');
      expect([...l.classList]).not.toContain('px-3');
      expect([...(l.firstElementChild as HTMLElement).classList]).toContain('gap-0');
    }
  });

  /**
   * `sr-only`, KHÔNG `hidden`: nhãn là tên trợ năng của liên kết. `hidden`
   * (display:none) gỡ nó khỏi cây trợ năng và axe báo "link has no name".
   */
  it('mục: nhãn sr-only nhưng chữ vẫn còn, và có title bằng đúng nhãn', async () => {
    await setCollapsed(true);

    for (const l of labels()) {
      expect([...l.classList]).toContain('sr-only');
      expect([...l.classList]).not.toContain('hidden');
    }
    expect(labels().map((l) => l.textContent?.trim())).toEqual([
      'Mục con',
      'Liên kết',
      'Không liên kết',
    ]);
    expect(links().map((l) => l.getAttribute('title'))).toEqual([
      'Mục con',
      'Liên kết',
      'Không liên kết',
    ]);
  });

  it('mở rộng lại: nhãn truncate, bỏ title', async () => {
    await setCollapsed(true);
    await setCollapsed(false);

    for (const l of labels()) expect([...l.classList]).toContain('truncate');
    for (const l of links()) expect(l.hasAttribute('title')).toBe(false);
  });

  it('mục: badge neo góc trên cuối của mục', async () => {
    const badge = () => items()[0].querySelector('ol-badge') as HTMLElement;
    expect([...badge().classList]).not.toContain('absolute');

    await setCollapsed(true);
    expect([...badge().classList]).toEqual(
      expect.arrayContaining(['absolute', 'top-0.5', 'end-0.5', '[&>span]:h-5']),
    );
  });

  /**
   * Nhóm đang ĐÓNG (`isOpen=false`) mà ẩn khối con khi thu gọn thì cả nhóm
   * biến mất — nút mở đã ẩn nên không còn cách nào mở lại.
   */
  it('nhóm: ẩn nút mở, khối con luôn hiện và bỏ thụt/viền', async () => {
    const children = () => submenu().querySelector(':scope > div > div') as HTMLElement;
    expect(submenu().querySelector('button')).toBeTruthy();
    expect([...children().classList]).toContain('hidden');

    await setCollapsed(true);

    expect(submenu().querySelector('button')).toBeNull();
    const cls = [...children().classList];
    expect(cls).not.toContain('hidden');
    for (const c of ['ms-3', 'ps-2', 'border-s']) expect(cls).not.toContain(c);
    // mục con vẫn render bên trong
    expect(children().querySelector('ol-sidebar-item')).toBeTruthy();
  });

  /**
   * Bind thẳng `nhan.textContent` lên `<a>` thì ra chuỗi rỗng: binding được
   * tính TRƯỚC khi nhãn được chiếu vào, và OnPush không tính lại. Chỉ lộ khi
   * sidebar KHỞI TẠO ở trạng thái thu gọn — bật thu gọn sau thì nhãn đã có.
   */
  it('khởi tạo đã thu gọn: không lỗi (kể cả NG0100), title đúng nhãn', async () => {
    const f = TestBed.createComponent(HostStartCollapsed);
    expect(() => f.detectChanges()).not.toThrow();
    await f.whenStable();
    f.detectChanges();

    const a = (f.nativeElement as HTMLElement).querySelector('ol-sidebar-item a')!;
    expect(a.getAttribute('title')).toBe('Mục con');
    expect(a.querySelector('span.sr-only')?.textContent?.trim()).toBe('Mục con');
  });
});

describe('OlSidebarItem / OlSidebarSubmenu — đứng ngoài ol-sidebar', () => {
  it('không có sidebar cha thì không thu gọn, không lỗi DI', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const item = TestBed.createComponent(OlSidebarItem);
    const sub = TestBed.createComponent(OlSidebarSubmenu);
    item.detectChanges();
    sub.detectChanges();

    expect(item.componentInstance.collapsed()).toBe(false);
    expect(sub.componentInstance.collapsed()).toBe(false);
    expect((item.nativeElement as HTMLElement).hasAttribute('data-collapsed')).toBe(false);
  });
});

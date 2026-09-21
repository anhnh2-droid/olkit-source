import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { describe, expect, it, beforeEach } from 'vitest';

import { OlBreadcrumbItem } from './breadcrumb-item.component';

/**
 * `ol-breadcrumb-item` khai **9 input** mà trước đây KHÔNG spec nào chạm tới —
 * thư mục `breadcrumb/` có spec nhưng chỉ phủ component cha.
 *
 * Hai luật đáng khoá nhất, cả hai đều là **cấu trúc** chứ không phải màu:
 *
 *   1. Mục hiện tại KHÔNG được là liên kết. `isCurrent()` gom ba đường
 *      (`current` · `active` · `status="active"`) — trang đang đứng mà vẫn bấm
 *      được là điều hướng vào chính nó.
 *   2. `routerLink` thắng `href` khi có cả hai: điều hướng trong ứng dụng
 *      không tải lại trang.
 */
describe('OlBreadcrumbItem', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  const build = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlBreadcrumbItem);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  it('có routerLink thì sinh thẻ a, không có thì không', () => {
    expect(
      build({ label: 'Trang chủ', routerLink: '/' }).nativeElement.querySelector('a'),
    ).not.toBeNull();
    // ĐỐI CHỨNG: không liên kết thì vẫn render nhãn, chỉ không phải <a>
    const withoutLink = build({ label: 'Trang chủ' }).nativeElement as HTMLElement;
    expect(withoutLink.querySelector('a')).toBeNull();
    expect(withoutLink.textContent).toContain('Trang chủ');
  });

  it('href sinh thẻ a mang đúng đường dẫn', () => {
    const a = build({ label: 'Ngoài', href: '/ngoai' }).nativeElement.querySelector('a');
    expect(a?.getAttribute('href')).toBe('/ngoai');
  });

  it('routerLink THẮNG href khi có cả hai', () => {
    const a = build({
      label: 'X',
      routerLink: '/trong',
      href: '/ngoai',
    }).nativeElement.querySelector('a');
    // routerLink dựng href riêng của Router, không phải chuỗi '/ngoai'
    expect(a?.getAttribute('href')).not.toBe('/ngoai');
  });

  it('mục hiện tại KHÔNG bấm được, qua cả ba đường', () => {
    for (const inputs of [{ current: true }, { active: true }, { status: 'active' as const }]) {
      const el = build({ label: 'Đang xem', routerLink: '/x', ...inputs })
        .nativeElement as HTMLElement;
      expect(el.querySelector('a')).toBeNull();
      // ĐỐI CHỨNG DƯƠNG: nhãn vẫn hiện, không phải bị ẩn cả mục
      expect(el.textContent).toContain('Đang xem');
    }
  });

  it('icon render khi có, không sinh thẻ rỗng khi không', () => {
    // Đếm theo TÊN icon: template còn một `ol-icon` nữa cho dấu ngăn
    // (`alt-arrow-right`), đếm tổng số thẻ là dính nó — lượt đầu mong 1 mà ra 2.
    //
    // Và phải đọc qua INSTANCE: icon của mục đặt bằng `[name]` binding nên
    // `getAttribute('name')` trả `null`, trông y như không render.
    const iconNamesOf = (inputs: Record<string, unknown>) =>
      build(inputs)
        .debugElement.queryAll(By.css('ol-icon'))
        .map((d) => (d.componentInstance as { name: () => string }).name());
    expect(iconNamesOf({ label: 'X', icon: 'home' })).toContain('home');
    expect(iconNamesOf({ label: 'X' })).not.toContain('home');
  });

  it('showSeparator=false thì không vẽ dấu ngăn', () => {
    const withSep = (build({ label: 'X' }).nativeElement as HTMLElement).innerHTML.length;
    const withoutSep = (build({ label: 'X', showSeparator: false }).nativeElement as HTMLElement)
      .innerHTML.length;
    expect(withoutSep).toBeLessThan(withSep);
  });

  it('separator riêng của mục thắng separator của cha', () => {
    expect(build({ label: 'X', separator: 'slash' }).componentInstance.effectiveSeparator()).toBe(
      'slash',
    );
    // không đặt thì về mặc định 'chevron' (không có cha bọc ngoài)
    expect(build({ label: 'X' }).componentInstance.effectiveSeparator()).toBe('chevron');
  });

  /**
   * Nhãn đi qua `@if (label()) … @else <ng-content />` — hai nhánh loại trừ.
   * Nội dung lồng phải sống ở nhánh else; đây là chỗ dễ mất ruột im lặng.
   */
  it('không có label thì nội dung lồng hiện ra', () => {
    @Component({
      standalone: true,
      imports: [OlBreadcrumbItem],
      template: `<ol-breadcrumb-item><b class="slot-body">Tự đặt</b></ol-breadcrumb-item>`,
    })
    class HostWithSlot {}
    const f = TestBed.createComponent(HostWithSlot);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).querySelector('.slot-body')?.textContent).toBe(
      'Tự đặt',
    );
  });
});

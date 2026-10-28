import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlBreadcrumbItem } from './breadcrumb-item.component';

/**
 * `[clickable]="false"` chặn ĐIỀU HƯỚNG nhưng giữ nguyên thẻ `<a>`.
 *
 * Khác `disabled`: `disabled` bỏ hẳn `<a>`, chặng thành chữ xám không Tab tới
 * được. `clickable=false` giữ vẻ ngoài và trợ năng của liên kết — trình đọc
 * màn hình vẫn đọc là liên kết, vẫn xem được đích đến — chỉ chặn hành vi đi.
 */
@Component({
  standalone: true,
  imports: [OlBreadcrumbItem],
  template: `<ol-breadcrumb-item
    routerLink="/dich"
    [clickable]="clickable()"
    (itemClick)="clickCount.set(clickCount() + 1)"
    >Chặng</ol-breadcrumb-item
  >`,
})
class Host {
  readonly clickable = signal(true);
  readonly clickCount = signal(0);
}

describe('OlBreadcrumbItem — clickable chặn điều hướng, giữ liên kết', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'goc', children: [] },
          { path: 'dich', children: [] },
        ]),
      ],
    });
  });

  const render = async (clickable: boolean) => {
    const router = TestBed.inject(Router);
    await router.navigate(['/goc']);
    const f = TestBed.createComponent(Host);
    f.componentInstance.clickable.set(clickable);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    const a = (f.nativeElement as HTMLElement).querySelector('a')!;
    return { f, a, router };
  };

  it('clickable=false — vẫn là thẻ <a> có href, vẫn Tab tới được', async () => {
    const { a } = await render(false);
    expect(a.tagName).toBe('A');
    expect(a.getAttribute('href')).toBeTruthy();
    // KHÔNG được có tabindex=-1: đó là cách `disabled` loại khỏi luồng Tab
    expect(a.getAttribute('tabindex')).not.toBe('-1');
  });

  it('clickable=false — bấm KHÔNG chuyển trang', async () => {
    const { f, a, router } = await render(false);
    a.click();
    await f.whenStable();
    expect(router.url).toBe('/goc');
  });

  /**
   * ĐỐI CHỨNG DƯƠNG. Thiếu ca này thì một bản vá chặn nhầm MỌI lần bấm vẫn làm
   * ca trên xanh, và breadcrumb mất hẳn khả năng điều hướng.
   */
  it('clickable=true (mặc định) — bấm CÓ chuyển trang', async () => {
    const { f, a, router } = await render(true);
    a.click();
    await f.whenStable();
    expect(router.url).toBe('/dich');
  });

  it('itemClick phát ở CẢ HAI chế độ, để nơi dùng tự xử lý', async () => {
    for (const clickable of [true, false]) {
      const { f, a } = await render(clickable);
      a.click();
      await f.whenStable();
      expect({ clickable, clickCount: f.componentInstance.clickCount() }).toEqual({
        clickable,
        clickCount: 1,
      });
    }
  });
});

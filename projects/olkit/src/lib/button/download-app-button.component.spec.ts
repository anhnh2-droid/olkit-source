import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlDownloadAppButton, type AppDevice } from './download-app-button.component';

/**
 * `ol-download-app-button` khai 5 API mà trước đây KHÔNG spec nào chạm — thư
 * mục `button/` có spec nhưng chỉ phủ `ol-button`.
 *
 * `AppDevice` có **năm** giá trị cho **hai** cửa hàng: `appstore`/`apple` và
 * `googleplay`/`google-play`/`google` là bí danh của nhau. Bí danh không được
 * spec khoá thì dễ bị bỏ quên khi ai đó sửa nhánh `@if` trong template.
 *
 * Component này còn nằm trong `isolation.css` (6 luật re-assert `!important`),
 * nên đổi hình dạng ở đây phải đối chiếu file đó.
 */
describe('OlDownloadAppButton', () => {
  const dung = (dat: Record<string, unknown> = {}) => {
    const f = TestBed.createComponent(OlDownloadAppButton);
    for (const [k, v] of Object.entries(dat)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  const chu = (store: AppDevice) =>
    ((dung({ store }).nativeElement as HTMLElement).textContent || '').replace(/\s+/g, ' ').trim();

  it('gốc thẻ là <a> mang href và target', () => {
    const a = (
      dung({ href: 'https://ol.vn/app', target: '_self' }).nativeElement as HTMLElement
    ).querySelector('a');
    expect(a?.getAttribute('href')).toBe('https://ol.vn/app');
    expect(a?.getAttribute('target')).toBe('_self');
  });

  it('mặc định mở tab mới', () => {
    expect((dung().nativeElement as HTMLElement).querySelector('a')?.getAttribute('target')).toBe(
      '_blank',
    );
  });

  it('appstore và apple ra CÙNG nội dung (bí danh)', () => {
    expect(chu('apple')).toBe(chu('appstore'));
  });

  it('googleplay, google-play và google ra CÙNG nội dung (bí danh)', () => {
    expect(chu('google-play')).toBe(chu('googleplay'));
    expect(chu('google')).toBe(chu('googleplay'));
  });

  it('hai cửa hàng ra nội dung KHÁC nhau', () => {
    // ĐỐI CHỨNG DƯƠNG: nếu cả hai cùng rỗng thì phép so trên vô nghĩa
    expect(chu('appstore').length).toBeGreaterThan(0);
    expect(chu('appstore')).not.toBe(chu('googleplay'));
  });

  it('theme đổi bảng màu, light khác dark', () => {
    const cls = (theme: string) => dung({ theme }).componentInstance.buttonClasses();
    expect(cls('light')).not.toBe(cls('dark'));
  });

  it('bấm phát btnClick kèm nguyên sự kiện chuột', () => {
    const f = dung();
    let ra: MouseEvent | null = null;
    f.componentInstance.btnClick.subscribe((e) => (ra = e));
    const ev = new MouseEvent('click');
    f.componentInstance.handleClick(ev);
    expect(ra).toBe(ev);
  });
});

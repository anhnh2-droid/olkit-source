import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlAlertComponent } from '../alert/ol-alert.component';
import { ChartComponent } from '../chart/chart.component';

/**
 * Tiêu đề của component KHÔNG được khoá cứng ở `<h4>`.
 *
 * `ol-alert`, `ol-chart`, `ol-toast` đều render thẳng `<h4>`. Đặt một trong
 * chúng sau `<h2>` của trang là **nhảy bậc** — trình đọc màn hình mất một cấp
 * trong cây tiêu đề, và nơi gọi không có cách nào sửa.
 *
 * Đo DOM 10 trang docs: **29 chỗ nhảy bậc**, tập trung ở `/chart` (15) và
 * `/alerts` (9), đều là mẫu `H2 -> H4`.
 *
 * Thêm input `headingLevel`, **mặc định 4** để không đổi hành vi đang chạy.
 */
describe('bậc tiêu đề đặt được từ nơi gọi', () => {
  /**
   * Dựng THẲNG component và đặt input qua `setInput`. Gán thuộc tính trên một
   * component chủ bọc ngoài rồi `detectChanges()` **không** lan xuống
   * `input()` — đã mắc ở `doc-playground` và mắc lại đúng ở đây.
   */
  const bacCua = (el: HTMLElement): string[] =>
    [...el.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => h.tagName);

  it('ol-alert đổi được bậc, mặc định vẫn là H4', () => {
    const f = TestBed.createComponent(OlAlertComponent);
    f.componentRef.setInput('title', 'Cảnh báo');
    f.detectChanges();
    // ĐỐI CHỨNG DƯƠNG: mặc định phải render ra tiêu đề, không phải rỗng
    expect(bacCua(f.nativeElement)).toEqual(['H4']);

    f.componentRef.setInput('headingLevel', 2);
    f.detectChanges();
    expect(bacCua(f.nativeElement)).toEqual(['H2']);
  });

  it('ol-chart đổi được bậc, mặc định vẫn là H4', () => {
    const f = TestBed.createComponent(ChartComponent);
    f.componentRef.setInput('title', 'Biểu đồ');
    f.detectChanges();
    expect(bacCua(f.nativeElement)).toEqual(['H4']);

    f.componentRef.setInput('headingLevel', 3);
    f.detectChanges();
    expect(bacCua(f.nativeElement)).toEqual(['H3']);
  });
});

/**
 * `ol-button` phải đặt được tên đọc được cho nút **chỉ có icon**.
 *
 * Trước đây không có input nào cho việc này, nên `ariaLabel="..."` ở nơi gọi
 * chỉ là **thuộc tính HTML chết** — Angular không báo gì, build xanh, và trình
 * đọc màn hình vẫn đọc ra nút trống. Đo DOM 12 trang docs: 48 nút không tên.
 */
describe('ol-button đặt được tên đọc được', () => {
  it('ariaLabel phát ra aria-label, rỗng thì không phát thuộc tính', async () => {
    const { ButtonComponent } = await import('../button/button.component');
    const f = TestBed.createComponent(ButtonComponent);
    f.detectChanges();
    const nut = (): HTMLElement => f.nativeElement.querySelector('button');

    // ĐỐI CHỨNG: mặc định KHÔNG có thuộc tính, không phải chuỗi rỗng
    expect(nut().hasAttribute('aria-label')).toBe(false);

    f.componentRef.setInput('ariaLabel', 'Thêm tuỳ chọn');
    f.detectChanges();
    expect(nut().getAttribute('aria-label')).toBe('Thêm tuỳ chọn');
  });
});

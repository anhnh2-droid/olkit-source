import { queryAllOverlay } from './testing/overlay-query';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlAlert } from '../alert/alert.component';
import { OlChart } from '../chart/chart.component';
import { OlDrawerHeader } from '../drawer/drawer-header.component';
import { OlJumbotron } from '../jumbotron/jumbotron.component';
import { OlModal } from '../modal/modal.component';
import { OlModalHeader } from '../modal/modal-header.component';
import { OlPopover } from '../popover/popover.component';
import { OlPopoverContent } from '../popover/popover-content.component';
import { OlTimelineItem } from '../timeline/timeline-item.component';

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
  const headingTagsIn = (el: HTMLElement): string[] =>
    [...el.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => h.tagName);

  it('ol-alert đổi được bậc, mặc định vẫn là H4', () => {
    const f = TestBed.createComponent(OlAlert);
    f.componentRef.setInput('title', 'Cảnh báo');
    f.detectChanges();
    // ĐỐI CHỨNG DƯƠNG: mặc định phải render ra tiêu đề, không phải rỗng
    expect(headingTagsIn(f.nativeElement)).toEqual(['H4']);

    f.componentRef.setInput('headingLevel', 2);
    f.detectChanges();
    expect(headingTagsIn(f.nativeElement)).toEqual(['H2']);
  });

  it('ol-chart đổi được bậc, mặc định vẫn là H4', () => {
    const f = TestBed.createComponent(OlChart);
    f.componentRef.setInput('title', 'Biểu đồ');
    f.detectChanges();
    expect(headingTagsIn(f.nativeElement)).toEqual(['H4']);

    f.componentRef.setInput('headingLevel', 3);
    f.detectChanges();
    expect(headingTagsIn(f.nativeElement)).toEqual(['H3']);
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
    const { OlButton } = await import('../button/button.component');
    const f = TestBed.createComponent(OlButton);
    f.detectChanges();
    const buttonEl = (): HTMLElement => f.nativeElement.querySelector('button');

    // ĐỐI CHỨNG: mặc định KHÔNG có thuộc tính, không phải chuỗi rỗng
    expect(buttonEl().hasAttribute('aria-label')).toBe(false);

    f.componentRef.setInput('ariaLabel', 'Thêm tuỳ chọn');
    f.detectChanges();
    expect(buttonEl().getAttribute('aria-label')).toBe('Thêm tuỳ chọn');
  });
});

/**
 * Quét lại toàn thư viện sau lượt đầu: KHÔNG chỉ `ol-alert`/`ol-chart`/
 * `ol-toast` khoá cứng bậc tiêu đề. Còn **bảy** chỗ nữa, trong đó có ba nằm
 * trong template NỘI TUYẾN của `.ts` nên lượt quét `.html` đầu tiên bỏ sót.
 *
 * | component            | thẻ cứng | hậu quả                                  |
 * |----------------------|----------|------------------------------------------|
 * | `ol-jumbotron`       | `<h1>`   | nặng nhất — `/jumbotron` render SÁU `<h1>` |
 * | `ol-modal`           | `<h3>`   | nhảy bậc khi đặt sau `<h2>`               |
 * | `ol-modal-header`    | `<h3>`   | (template nội tuyến)                      |
 * | `ol-drawer-header`   | `<h2>`   | (template nội tuyến)                      |
 * | `ol-popover`         | `<h3>`   |                                           |
 * | `ol-popover-content` | `<h3>`   | (template nội tuyến)                      |
 * | `ol-timeline-item`   | `<h3>`   |                                           |
 *
 * Mỗi trang HTML chỉ nên có MỘT `<h1>`; năm instance `ol-jumbotron` trên một
 * trang là năm `<h1>` mà nơi gọi không có cách nào sửa.
 *
 * Mặc định giữ NGUYÊN bậc đang chạy để không đổi giao diện hiện có.
 */
describe('bậc tiêu đề — bảy component còn khoá cứng', () => {
  /**
   * Gộp host và overlay container: `ol-popover` có `appendTo` mặc định `'body'`
   * nên tiêu đề của nó không còn nằm trong `f.nativeElement`.
   */
  const headingTags = (el: HTMLElement): string[] =>
    queryAllOverlay(el, 'h1,h2,h3,h4,h5,h6').map((h) => h.tagName);

  const expectHeadingLevel = async (
    Comp: unknown,
    inputs: Record<string, unknown>,
    defaultTag: string,
    newLevel: number,
    expectedTag: string,
  ) => {
    const f = TestBed.createComponent(Comp as never);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    // ĐỐI CHỨNG DƯƠNG: mặc định phải render ra tiêu đề, không phải rỗng
    expect(headingTags(f.nativeElement)).toContain(defaultTag);

    f.componentRef.setInput('headingLevel', newLevel);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    const after = headingTags(f.nativeElement);
    expect(after).toContain(expectedTag);
    expect(after).not.toContain(defaultTag);
  };

  it('ol-jumbotron: mặc định H1, đổi được', async () => {
    await expectHeadingLevel(OlJumbotron, { title: 'Ôn Luyện' }, 'H1', 2, 'H2');
  });

  it('ol-timeline-item: mặc định H3, đổi được', async () => {
    await expectHeadingLevel(OlTimelineItem, { title: 'Mốc 1' }, 'H3', 2, 'H2');
  });

  it('ol-modal: mặc định H3, đổi được', async () => {
    await expectHeadingLevel(OlModal, { title: 'Xác nhận', isOpen: true }, 'H3', 2, 'H2');
  });

  it('ol-modal-header: mặc định H3, đổi được', async () => {
    await expectHeadingLevel(OlModalHeader, { heading: 'Xác nhận' }, 'H3', 2, 'H2');
  });

  it('ol-drawer-header: mặc định H2, đổi được', async () => {
    await expectHeadingLevel(OlDrawerHeader, { heading: 'Bộ lọc' }, 'H2', 4, 'H4');
  });

  it('ol-popover: mặc định H3, đổi được', async () => {
    await expectHeadingLevel(OlPopover, { title: 'Gợi ý', isOpen: true }, 'H3', 5, 'H5');
  });

  it('ol-popover-content: mặc định H3, đổi được', async () => {
    await expectHeadingLevel(OlPopoverContent, { heading: 'Gợi ý' }, 'H3', 5, 'H5');
  });

  /**
   * `ol-alert` với `layout="complex"` đi qua NHÁNH RIÊNG khoá cứng `<h3>`,
   * bỏ qua `headingLevel` — lỗi sót ngay trong chính component làm mẫu.
   *
   * Mặc định của `ol-alert` là **4** (đặt từ lượt trước), nên nhánh `complex`
   * nay cũng phải ra `H4` chứ không phải `H3` của thẻ cứng cũ. Lượt viết test
   * đầu mong `H3` và đỏ ở ĐỐI CHỨNG DƯƠNG — dấu hiệu test sai kỳ vọng chứ
   * không phải mã sai.
   */
  it('ol-alert layout=complex cũng theo headingLevel', async () => {
    await expectHeadingLevel(OlAlert, { title: 'Cảnh báo', layout: 'complex' }, 'H4', 2, 'H2');
  });
});

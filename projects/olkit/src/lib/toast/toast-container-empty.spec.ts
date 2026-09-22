import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlToastContainer } from './toast-container.component';
import { OlToastService } from './toast.service';

/**
 * Vùng toast RỖNG không được để lại hộp hứng chuột.
 *
 * ## Lỗi đã xảy ra
 *
 * `OlToastContainer` render sáu `<div>` vị trí không điều kiện. Mỗi div có
 * `p-4` và `position: fixed`, còn `:host > div` đặt `pointer-events: auto` —
 * nên một vùng KHÔNG có toast nào vẫn là ô vô hình **32×32** hứng chuột đúng
 * tại vị trí của nó.
 *
 * Đo trên Chrome ở 375×812, trang `/demo/layout`: vùng `bottom-center` rỗng
 * nằm đè lên ô giữa navbar đáy. `elementFromPoint` tại tâm ô "Lịch học" trả
 * về cái div toast chứ không phải nút, tức nút đó bấm không ăn.
 *
 * Không toast nào hiện nên màn hình trông hoàn toàn bình thường — chỉ lộ khi
 * thử bấm, hoặc khi Playwright báo "subtree intercepts pointer events".
 *
 * ## Vì sao khoá ở đây chứ không ở trang demo
 *
 * `ol-toast-container` đặt một lần ở gốc ứng dụng, nên MỌI trang đều dính.
 * Trang demo chỉ là nơi tình cờ có phần tử bấm được ở đáy giữa màn.
 *
 * ## jsdom đo được gì
 *
 * Không đo được `pointer-events` thật hay `elementFromPoint` (jsdom không bố
 * cục). Đo được thứ quyết định: **có hay không có phần tử `<div>` đó**. Không
 * có div thì không có gì hứng chuột, bất kể CSS.
 */
describe('OlToastContainer — vùng rỗng', () => {
  let fixture: ComponentFixture<OlToastContainer>;
  let service: OlToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [OlToastContainer] });
    fixture = TestBed.createComponent(OlToastContainer);
    service = TestBed.inject(OlToastService);
    fixture.detectChanges();
  });

  it('không toast nào thì KHÔNG render div vị trí nào', () => {
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelectorAll(':scope > div').length).toBe(0);
  });

  /** Đối chứng dương: nếu khối này đỏ thì khối trên xanh vì lý do sai. */
  it('có toast thì render đúng một div cho vùng đó', () => {
    service.show({ message: 'Xin chào', position: 'bottom-center' });
    fixture.detectChanges();

    const divs = fixture.nativeElement.querySelectorAll(':scope > div');
    expect(divs.length).toBe(1);
    expect(divs[0].className).toContain('fixed');
    expect(fixture.nativeElement.querySelectorAll('ol-toast').length).toBe(1);
  });

  it('hai vùng khác nhau thì hai div, không phải sáu', () => {
    service.show({ message: 'A', position: 'top-right' });
    service.show({ message: 'B', position: 'bottom-center' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll(':scope > div').length).toBe(2);
  });

  it('đóng hết toast thì div biến mất, không để lại hộp rỗng', () => {
    service.show({ message: 'Tạm thời', position: 'bottom-center' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll(':scope > div').length).toBe(1);

    service.clear();
    fixture.detectChanges();

    // Đây là ca gây lỗi ban đầu: toast đã tắt nhưng hộp hứng chuột còn nguyên
    expect(fixture.nativeElement.querySelectorAll(':scope > div').length).toBe(0);
  });
});

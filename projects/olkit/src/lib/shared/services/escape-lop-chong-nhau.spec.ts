import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlDatepicker } from '../../datepicker/datepicker.component';
import { OlDropdown } from '../../dropdown/dropdown.component';
import { OlModal } from '../../modal/modal.component';
import { OlSelect } from '../../forms/select/select.component';

/**
 * Lớp nổi CHỒNG NHAU: Escape chỉ đóng lớp trên cùng.
 *
 * ## Lỗi đã xảy ra
 *
 * Người dùng mở hộp thoại, mở lịch bên trong để chọn ngày, nhấn Escape để bỏ
 * lịch — và **mất luôn hộp thoại đang điền dở**. Chín component nghe Escape
 * độc lập ở cấp `document`/`window`, không ai chặn lan truyền, không ai biết
 * ai đang ở trên.
 *
 * Đây là spec tích hợp: dựng đúng ca đó bằng component thật, không giả lập.
 * Spec đơn vị của cơ chế nằm ở `escape-stack.spec.ts`.
 *
 * ## Vì sao gửi phím thật
 *
 * Gọi thẳng `component.close()` không kiểm được thứ đang hỏng: phím đi qua
 * `document`, và câu hỏi là AI phản ứng. Phải gửi `KeyboardEvent` thật.
 */
@Component({
  standalone: true,
  imports: [OlModal, OlDatepicker, OlDropdown, OlSelect],
  template: `
    <ol-modal [(isOpen)]="modalOpen" title="Hộp thoại">
      <ol-datepicker label="Ngày sinh" />
      <ol-dropdown [(isOpen)]="dropdownOpen" label="Chọn" />
      <ol-select [options]="options" label="Môn học" />
    </ol-modal>
  `,
})
class HostComponent {
  readonly modalOpen = signal(false);
  readonly dropdownOpen = signal(false);

  /**
   * `ol-datepicker.isOpen` là signal NỘI BỘ, không phải `model()` — không bind
   * hai chiều được từ ngoài. Lấy qua `viewChild` để bật tắt trong test.
   */
  readonly picker = viewChild.required(OlDatepicker);
  readonly select = viewChild.required(OlSelect);

  readonly options = [
    { label: 'Toán', value: 'toan' },
    { label: 'Văn', value: 'van' },
  ];
}

describe('Escape với lớp chồng nhau', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  const pressEscape = () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('đối chứng dương: chỉ modal mở thì Escape đóng modal', () => {
    host.modalOpen.set(true);
    fixture.detectChanges();

    pressEscape();

    expect(host.modalOpen()).toBe(false);
  });

  /**
   * Ca chính. Trước khi sửa: một phím đóng cả hai.
   */
  it('lịch mở trong hộp thoại — Escape chỉ đóng lịch', () => {
    host.modalOpen.set(true);
    fixture.detectChanges();
    host.picker().isOpen.set(true);
    fixture.detectChanges();

    pressEscape();

    expect(host.picker().isOpen(), 'lịch phải đóng').toBe(false);
    expect(host.modalOpen(), 'hộp thoại phải Ở NGUYÊN').toBe(true);
  });

  it('nhấn lần hai mới đóng hộp thoại', () => {
    host.modalOpen.set(true);
    fixture.detectChanges();
    host.picker().isOpen.set(true);
    fixture.detectChanges();

    pressEscape();
    pressEscape();

    expect(host.picker().isOpen()).toBe(false);
    expect(host.modalOpen()).toBe(false);
  });

  it('menu thả xuống trong hộp thoại — cùng luật', () => {
    host.modalOpen.set(true);
    fixture.detectChanges();
    host.dropdownOpen.set(true);
    fixture.detectChanges();

    pressEscape();

    expect(host.dropdownOpen()).toBe(false);
    expect(host.modalOpen()).toBe(true);
  });

  /**
   * Đóng lớp trên bằng đường KHÁC (bấm nút, chọn xong) rồi mới nhấn Escape.
   * Lớp trên phải đã rời ngăn xếp, nếu không phím đầu tiên rơi vào một lớp đã
   * đóng và hộp thoại không phản ứng — người dùng nhấn hai lần mới thoát.
   */
  it('lịch đóng bằng đường khác thì Escape tới thẳng hộp thoại', () => {
    host.modalOpen.set(true);
    fixture.detectChanges();
    host.picker().isOpen.set(true);
    fixture.detectChanges();

    host.picker().isOpen.set(false);
    fixture.detectChanges();

    pressEscape();

    expect(host.modalOpen(), 'hộp thoại phải đóng ngay lần nhấn đầu').toBe(false);
  });

  /**
   * Ca này unit test cũ KHÔNG bắt được, chỉ lộ khi đo trên trình duyệt thật.
   *
   * `ol-select` bắt Escape trong `keydown` của chính ô nhập — chỉ chạy khi ô
   * ĐANG CÓ FOCUS. Panel mở mà focus nằm trong panel thì phím không tới được
   * ô, và modal bắt trước. Đo trên `/select` trước khi sửa: Escape đóng modal
   * còn panel ở nguyên — ngược hẳn mong muốn.
   */
  it('ô chọn mở trong hộp thoại — Escape chỉ đóng panel', () => {
    host.modalOpen.set(true);
    fixture.detectChanges();
    host.select().isOpen.set(true);
    fixture.detectChanges();

    pressEscape();

    expect(host.select().isOpen(), 'panel phải đóng').toBe(false);
    expect(host.modalOpen(), 'hộp thoại phải Ở NGUYÊN').toBe(true);
  });
});

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlModal } from './modal.component';
import { OlModalHeader } from './modal-header.component';

/**
 * `ol-modal` tự nhận ra `ol-modal-header` lồng vào và thôi dựng phần đầu
 * mặc định.
 *
 * ## Vì sao cần
 *
 * Trước đây phần đầu mặc định nằm trong `@if (title() || dismissible())`, mà
 * `dismissible` mặc định `true` — nên chỉ cần lắp `ol-modal-header` là có HAI
 * khung header chồng nhau và nút đóng hiện hai lần. Muốn tránh phải tắt TAY cả
 * hai: `title=""` kèm `[dismissible]="false"`. Quên một trong hai là hỏng, mà
 * build vẫn xanh nên chỉ nhìn mới thấy.
 *
 * Nay `contentChild(OlModalHeader)` lo việc đó.
 *
 * ## Spec này khoá gì
 *
 * Đếm KHUNG HEADER, không đếm class cụ thể: đổi đệm hay bo góc là việc thiết
 * kế bình thường, không nên làm đỏ một spec vốn gác chuyện khác.
 */
describe('ol-modal tự nhận ol-modal-header lồng vào', () => {
  beforeEach(() => TestBed.resetTestingModule());

  /**
   * Đếm nút đóng của RIÊNG `ol-modal`, bỏ qua nút của `ol-modal-header`.
   *
   * Cả hai component đều dùng `aria-label="Đóng hộp thoại"`, nên đếm thô ra
   * số gộp — bản đầu của spec này đếm nhầm và ba ca đỏ oan. Lọc theo tổ tiên:
   * nút nằm trong `ol-modal-header` là của header, không tính.
   */
  /**
   * Đếm MỌI nút đóng, không loại trừ `ol-modal-header` nữa.
   *
   * Từ 2026-09-24 phần đầu mặc định DÙNG LẠI chính `ol-modal-header` thay vì
   * chép khuôn `<h1..h6>` + nút X. Nên bộ lọc `!b.closest('ol-modal-header')`
   * cũ nay loại nhầm cả nút mặc định, và phép đếm luôn ra 0.
   *
   * Thứ spec này cần khoá vẫn không đổi: phải có ĐÚNG MỘT nút đóng, không
   * phải hai khung header chồng nhau.
   */
  const countDefaultCloseButtons = (el: HTMLElement) =>
    [...el.querySelectorAll('button')].filter(
      (b) => b.getAttribute('aria-label') === 'Đóng hộp thoại',
    ).length;

  it('KHÔNG lồng header: dựng phần đầu mặc định (đối chứng dương)', async () => {
    @Component({
      standalone: true,
      imports: [OlModal],
      template: `<ol-modal [isOpen]="true" title="Tiêu đề">Nội dung</ol-modal>`,
    })
    class Host {}

    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;

    // Có tiêu đề và có đúng MỘT nút đóng mặc định.
    expect(el.textContent).toContain('Tiêu đề');
    expect(countDefaultCloseButtons(el)).toBe(1);
    // ĐÚNG MỘT `ol-modal-header` — của chính phần đầu mặc định, không phải hai
    // khung chồng nhau.
    expect(el.querySelectorAll('ol-modal-header').length).toBe(1);
  });

  it('CÓ lồng header: KHÔNG dựng phần đầu mặc định nữa', async () => {
    @Component({
      standalone: true,
      imports: [OlModal, OlModalHeader],
      template: `
        <ol-modal [isOpen]="true">
          <ol-modal-header heading="Tiêu đề riêng" />
          Nội dung
        </ol-modal>
      `,
    })
    class Host {}

    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;

    // Header lồng vào có mặt…
    expect(el.querySelectorAll('ol-modal-header').length).toBe(1);
    expect(el.textContent).toContain('Tiêu đề riêng');

    // …và ĐÚNG MỘT nút đóng, của chính header đó. Đây là phần chính: trước
    // khi sửa, `ol-modal` dựng thêm phần đầu của nó nên modal có HAI nút đóng.
    expect(countDefaultCloseButtons(el)).toBe(1);
  });

  /**
   * Ca then chốt: `title` VẪN được truyền mà header lồng vào thì header thắng.
   *
   * Người dùng chuyển từ `title="…"` sang `ol-modal-header` thường quên xoá
   * `title` cũ. Trước khi sửa, đó chính là ca sinh ra hai khung.
   */
  it('lồng header MÀ vẫn truyền title: header thắng, không có hai khung', async () => {
    @Component({
      standalone: true,
      imports: [OlModal, OlModalHeader],
      template: `
        <ol-modal [isOpen]="true" title="Tiêu đề cũ">
          <ol-modal-header heading="Tiêu đề mới" />
          Nội dung
        </ol-modal>
      `,
    })
    class Host {}

    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;

    expect(el.textContent).toContain('Tiêu đề mới');
    expect(el.textContent).not.toContain('Tiêu đề cũ');
    // MỘT header, MỘT nút đóng — không phải hai khung chồng nhau.
    expect(el.querySelectorAll('ol-modal-header').length).toBe(1);
    expect(countDefaultCloseButtons(el)).toBe(1);
  });

  /**
   * `descendants: false` — header của một `ol-modal` LỒNG BÊN TRONG không tính.
   *
   * Không có ràng buộc này thì modal ngoài tưởng mình đã có header và bỏ luôn
   * phần đầu của chính nó.
   */
  it('header của modal lồng bên trong KHÔNG tính cho modal ngoài', async () => {
    @Component({
      standalone: true,
      imports: [OlModal, OlModalHeader],
      template: `
        <ol-modal [isOpen]="true" title="Modal ngoài">
          <div>
            <ol-modal [isOpen]="true">
              <ol-modal-header heading="Header của modal trong" />
            </ol-modal>
          </div>
        </ol-modal>
      `,
    })
    class Host {}

    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;

    // Modal ngoài vẫn dựng phần đầu của nó => HAI header, HAI nút đóng: một
    // của modal ngoài, một của modal trong. Không có ràng buộc `descendants:
    // false` thì modal ngoài tưởng mình đã có header và bỏ phần đầu của nó,
    // lúc đó chỉ còn 1.
    expect(el.textContent).toContain('Modal ngoài');
    expect(el.querySelectorAll('ol-modal-header').length).toBe(2);
    expect(countDefaultCloseButtons(el)).toBe(2);
  });
});

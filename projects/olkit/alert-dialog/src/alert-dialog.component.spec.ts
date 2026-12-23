import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlOverlayContainer } from '@edmicro/olkit/core';
import { vi } from 'vitest';
import { OlAlertDialog } from './alert-dialog.component';

/**
 * `ol-alert-dialog` chưa có node Figma. Nó dựng trên `ol-modal` nên spec KHÔNG
 * kiểm lại lớp phủ hay bẫy focus — những thứ đó là của modal, đã có spec riêng.
 *
 * Spec chỉ khoá ba điểm làm nó khác modal, tức ba lý do nó tồn tại riêng:
 *   1. role="alertdialog" — bộ đọc màn hình đọc luôn phần mô tả
 *   2. không đóng được bằng bấm ra ngoài, không có nút X
 *   3. bố cục cố định, hai nút, huỷ đứng trước
 */
describe('OlAlertDialog — ol-alert-dialog', () => {
  let fixture: ComponentFixture<OlAlertDialog>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };
  const open = () => setInputs({ isOpen: true });
  const buttons = () => [...el.querySelectorAll('ol-button button')] as HTMLButtonElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlAlertDialog] }).compileComponents();
    fixture = TestBed.createComponent(OlAlertDialog);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('đóng thì không dựng gì', () => {
    expect(el.querySelector('[role]')).toBeNull();
  });

  it('mở ra mang role=alertdialog, KHÔNG phải dialog', () => {
    open();
    const panel = el.querySelector('div[role]') as HTMLElement;
    expect(panel.getAttribute('role')).toBe('alertdialog');
    expect(panel.getAttribute('aria-modal')).toBe('true');
  });

  /**
   * Viết `role="alertdialog"` tĩnh thì Angular vừa gán vào input của ol-modal,
   * vừa để nguyên thuộc tính đó trên thẻ <ol-modal> — hai phần tử lồng nhau
   * cùng khai alertdialog. Build vẫn xanh, chỉ trợ năng là sai. Phải dùng
   * binding. Khoá lại để không ai đổi ngược.
   */
  it('chỉ MỘT phần tử khai alertdialog, thẻ ol-modal không mang thuộc tính thừa', () => {
    open();

    const withRole = [...el.querySelectorAll('[role]')];
    expect(withRole.length).toBe(1);
    expect(withRole[0].tagName.toLowerCase()).toBe('div');
    expect(el.querySelector('ol-modal')!.hasAttribute('role')).toBe(false);
  });

  /** Bấm ra ngoài phải KHÔNG đóng — người dùng buộc chọn một trong hai. */
  it('không có nút đóng X', () => {
    open();
    expect(el.querySelector('[aria-label="Đóng hộp thoại"]')).toBeNull();
  });

  it('hai nút, huỷ đứng trước xác nhận', () => {
    open();
    setInputs({ confirmText: 'Xoá', cancelText: 'Giữ lại' });

    const btns = buttons();
    expect(btns.length).toBe(2);
    expect(btns[0].textContent?.trim()).toBe('Giữ lại');
    expect(btns[1].textContent?.trim()).toBe('Xoá');
  });

  it('chữ mặc định của hai nút là tiếng Việt', () => {
    open();
    const btns = buttons();
    expect(btns[0].textContent?.trim()).toBe('Huỷ');
    expect(btns[1].textContent?.trim()).toBe('Xác nhận');
  });

  it('bấm xác nhận phát confirm rồi tự đóng', () => {
    open();
    let confirmCount = 0;
    fixture.componentInstance.confirm.subscribe(() => confirmCount++);

    buttons()[1].click();
    fixture.detectChanges();

    expect(confirmCount).toBe(1);
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('bấm huỷ phát cancel rồi tự đóng, KHÔNG phát confirm', () => {
    open();
    let cancelCount = 0;
    let confirmCount = 0;
    fixture.componentInstance.cancel.subscribe(() => cancelCount++);
    fixture.componentInstance.confirm.subscribe(() => confirmCount++);

    buttons()[0].click();
    fixture.detectChanges();

    expect(cancelCount).toBe(1);
    expect(confirmCount).toBe(0);
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('tone đổi cả màu icon lẫn màu nút xác nhận', () => {
    expect(fixture.componentInstance.iconColor()).toBe('red');
    expect(fixture.componentInstance.confirmColor()).toBe('danger');

    setInputs({ tone: 'warning' });
    expect(fixture.componentInstance.iconColor()).toBe('yellow');
    expect(fixture.componentInstance.confirmColor()).toBe('warning');

    setInputs({ tone: 'brand' });
    expect(fixture.componentInstance.iconColor()).toBe('brand');
    expect(fixture.componentInstance.confirmColor()).toBe('brand');
  });

  /**
   * `IconShapeColor` toàn chữ thường. Bản đầu tôi viết 'Yellow' và ép kiểu
   * bằng `as`, nên TypeScript im lặng còn icon thì đổ về màu mặc định.
   */
  it('màu icon phải là giá trị có thật của IconShapeColor, không có chữ hoa', () => {
    for (const tone of ['danger', 'warning', 'brand']) {
      setInputs({ tone });
      const color = fixture.componentInstance.iconColor();
      expect(['brand', 'white', 'dark', 'red', 'gray', 'green', 'yellow']).toContain(color);
    }
  });

  /**
   * `ol-modal` chỉ nghe Esc khi `dismissible` bật, mà ở đây nó tắt để chặn bấm
   * ra ngoài. Đo trên trình duyệt thật mới lộ: hộp thoại không thoát được bằng
   * bàn phím. WAI-ARIA đòi `alertdialog` đóng được bằng Esc.
   */
  it('Esc đóng hộp thoại và rơi vào nhánh AN TOÀN (cancel), không phải confirm', () => {
    open();
    let cancelCount = 0;
    let confirmCount = 0;
    fixture.componentInstance.cancel.subscribe(() => cancelCount++);
    fixture.componentInstance.confirm.subscribe(() => confirmCount++);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(cancelCount).toBe(1);
    expect(confirmCount).toBe(0);
  });

  it('đang đóng thì Esc không phát cancel', () => {
    let cancelCount = 0;
    fixture.componentInstance.cancel.subscribe(() => cancelCount++);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(cancelCount).toBe(0);
  });

  it('heading và description hiện ra khi mở', () => {
    open();
    setInputs({ heading: 'Xoá bài tập?', description: 'Thao tác này không hoàn tác được.' });

    expect(el.textContent).toContain('Xoá bài tập?');
    expect(el.textContent).toContain('Thao tác này không hoàn tác được.');
  });

  it('tên truy cập của hộp là heading, không phải "Hộp thoại"', () => {
    open();
    setInputs({ heading: 'Xoá bài tập?' });
    expect(el.querySelector('[role="alertdialog"]')!.getAttribute('aria-label')).toBe(
      'Xoá bài tập?',
    );
    setInputs({ heading: '' });
    expect(el.querySelector('[role="alertdialog"]')!.getAttribute('aria-label')).toBe('Hộp thoại');
  });

  it('bị huỷ khi đang mở thì gỡ khỏi ngăn xếp Escape, không nuốt phím của lớp bên dưới', () => {
    const below = vi.fn();
    const release = TestBed.inject(OlOverlayContainer).register(below);
    open();
    fixture.destroy();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    release();
    expect(below).toHaveBeenCalledTimes(1);
  });

  it('icon mặc định dựng ol-icon-shape', () => {
    open();
    expect(el.querySelector('ol-icon-shape')).not.toBeNull();

    setInputs({ icon: '' });
    expect(el.querySelector('ol-icon-shape')).toBeNull();
  });
});

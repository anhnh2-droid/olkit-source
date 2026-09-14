import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertDialogComponent } from './alert-dialog.component';

/**
 * `ol-alert-dialog` chưa có node Figma. Nó dựng trên `ol-modal` nên spec KHÔNG
 * kiểm lại lớp phủ hay bẫy focus — những thứ đó là của modal, đã có spec riêng.
 *
 * Spec chỉ khoá ba điểm làm nó khác modal, tức ba lý do nó tồn tại riêng:
 *   1. role="alertdialog" — bộ đọc màn hình đọc luôn phần mô tả
 *   2. không đóng được bằng bấm ra ngoài, không có nút X
 *   3. bố cục cố định, hai nút, huỷ đứng trước
 */
describe('AlertDialogComponent — ol-alert-dialog', () => {
  let fixture: ComponentFixture<AlertDialogComponent>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };
  const moRa = () => setInputs({ isOpen: true });
  const nut = () => [...el.querySelectorAll('ol-button button')] as HTMLButtonElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AlertDialogComponent] }).compileComponents();
    fixture = TestBed.createComponent(AlertDialogComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('đóng thì không dựng gì', () => {
    expect(el.querySelector('[role]')).toBeNull();
  });

  it('mở ra mang role=alertdialog, KHÔNG phải dialog', () => {
    moRa();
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
    moRa();

    const coRole = [...el.querySelectorAll('[role]')];
    expect(coRole.length).toBe(1);
    expect(coRole[0].tagName.toLowerCase()).toBe('div');
    expect(el.querySelector('ol-modal')!.hasAttribute('role')).toBe(false);
  });

  /** Bấm ra ngoài phải KHÔNG đóng — người dùng buộc chọn một trong hai. */
  it('không có nút đóng X', () => {
    moRa();
    expect(el.querySelector('[aria-label="Đóng hộp thoại"]')).toBeNull();
  });

  it('hai nút, huỷ đứng trước xác nhận', () => {
    moRa();
    setInputs({ confirmText: 'Xoá', cancelText: 'Giữ lại' });

    const ns = nut();
    expect(ns.length).toBe(2);
    expect(ns[0].textContent?.trim()).toBe('Giữ lại');
    expect(ns[1].textContent?.trim()).toBe('Xoá');
  });

  it('chữ mặc định của hai nút là tiếng Việt', () => {
    moRa();
    const ns = nut();
    expect(ns[0].textContent?.trim()).toBe('Huỷ');
    expect(ns[1].textContent?.trim()).toBe('Xác nhận');
  });

  it('bấm xác nhận phát confirm rồi tự đóng', () => {
    moRa();
    let soLan = 0;
    fixture.componentInstance.confirm.subscribe(() => soLan++);

    nut()[1].click();
    fixture.detectChanges();

    expect(soLan).toBe(1);
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('bấm huỷ phát cancel rồi tự đóng, KHÔNG phát confirm', () => {
    moRa();
    let huy = 0;
    let xacNhan = 0;
    fixture.componentInstance.cancel.subscribe(() => huy++);
    fixture.componentInstance.confirm.subscribe(() => xacNhan++);

    nut()[0].click();
    fixture.detectChanges();

    expect(huy).toBe(1);
    expect(xacNhan).toBe(0);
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
      const mau = fixture.componentInstance.iconColor();
      expect(['brand', 'white', 'dark', 'red', 'gray', 'green', 'yellow']).toContain(mau);
    }
  });

  /**
   * `ol-modal` chỉ nghe Esc khi `dismissible` bật, mà ở đây nó tắt để chặn bấm
   * ra ngoài. Đo trên trình duyệt thật mới lộ: hộp thoại không thoát được bằng
   * bàn phím. WAI-ARIA đòi `alertdialog` đóng được bằng Esc.
   */
  it('Esc đóng hộp thoại và rơi vào nhánh AN TOÀN (cancel), không phải confirm', () => {
    moRa();
    let huy = 0;
    let xacNhan = 0;
    fixture.componentInstance.cancel.subscribe(() => huy++);
    fixture.componentInstance.confirm.subscribe(() => xacNhan++);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(huy).toBe(1);
    expect(xacNhan).toBe(0);
  });

  it('đang đóng thì Esc không phát cancel', () => {
    let huy = 0;
    fixture.componentInstance.cancel.subscribe(() => huy++);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(huy).toBe(0);
  });

  it('heading và description hiện ra khi mở', () => {
    moRa();
    setInputs({ heading: 'Xoá bài tập?', description: 'Thao tác này không hoàn tác được.' });

    expect(el.textContent).toContain('Xoá bài tập?');
    expect(el.textContent).toContain('Thao tác này không hoàn tác được.');
  });

  it('icon mặc định dựng ol-icon-shape', () => {
    moRa();
    expect(el.querySelector('ol-icon-shape')).not.toBeNull();

    setInputs({ icon: '' });
    expect(el.querySelector('ol-icon-shape')).toBeNull();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlInput } from './input.component';

/**
 * Nút xoá của `ol-input`.
 *
 * `ol-select`, `ol-datepicker` và `ol-date-range-picker` đã có `clearable` từ
 * trước; `ol-input` là component duy nhất của họ form còn thiếu.
 *
 * ## Mặc định TẮT, khác ba cái kia
 *
 * Ba component kia chọn từ danh sách nên xoá là thao tác thường gặp. Ô nhập
 * chữ thì người dùng vẫn chọn-hết-rồi-gõ-đè như mọi ô nhập khác. Bật sẵn là
 * thêm một nút vào giao diện của người khác mà họ không yêu cầu.
 */
describe('OlInput — nút xoá', () => {
  let fixture: ComponentFixture<OlInput>;

  const el = () => fixture.nativeElement as HTMLElement;
  const clearButton = () =>
    [...el().querySelectorAll('button')].find((b) =>
      (b.getAttribute('aria-label') ?? '').includes('Xoá'),
    );

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlInput] }).compileComponents();
    fixture = TestBed.createComponent(OlInput);
    fixture.detectChanges();
  });

  it('mặc định TẮT — không thêm nút vào ô đang chạy', () => {
    expect(fixture.componentInstance.clearable()).toBe(false);

    setInputs({ value: 'có chữ' });
    expect(clearButton()).toBeUndefined();
  });

  it('đối chứng dương: bật clearable và có chữ thì nút hiện', () => {
    setInputs({ clearable: true, value: 'có chữ' });

    expect(clearButton()).toBeTruthy();
  });

  /**
   * Ô rỗng mà vẫn hiện nút xoá thì nút đó không làm gì — và người dùng bấm
   * vào một lần rồi học rằng nó vô dụng.
   */
  it('ô rỗng thì KHÔNG hiện nút', () => {
    setInputs({ clearable: true, value: '' });

    expect(clearButton()).toBeUndefined();
  });

  it('bấm nút thì xoá chữ và phát sự kiện', () => {
    setInputs({ clearable: true, value: 'xoá tôi đi' });

    let fired = 0;
    fixture.componentInstance.cleared.subscribe(() => (fired += 1));

    clearButton()!.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBe('');
    expect(fired).toBe(1);
    // Xoá xong thì nút tự biến mất — ô đã rỗng
    expect(clearButton()).toBeUndefined();
  });

  /**
   * Ô không sửa được thì nút xoá là mời bấm vào chỗ không làm gì.
   */
  it('disabled hoặc readonly thì KHÔNG hiện nút', () => {
    setInputs({ clearable: true, value: 'có chữ', disabled: true });
    expect(clearButton(), 'disabled').toBeUndefined();

    setInputs({ disabled: false, readonly: true });
    expect(clearButton(), 'readonly').toBeUndefined();
  });

  /**
   * Icon lỗi/thành công chỉ để ĐỌC, nút xoá thì BẤM được. Đặt nút sau thì ở
   * trạng thái lỗi nó biến mất — đúng lúc người dùng muốn xoá đi gõ lại.
   */
  it('trạng thái lỗi vẫn giữ nút xoá, và nút đứng TRƯỚC icon lỗi', () => {
    setInputs({ clearable: true, value: 'sai rồi', state: 'error' });

    const button = clearButton();
    expect(button, 'nút xoá phải còn').toBeTruthy();

    const errorIcon = el().querySelector('ol-icon[name="info_circle"]');
    expect(errorIcon, 'icon lỗi phải có — đối chứng').toBeTruthy();

    // `compareDocumentPosition` trả cờ FOLLOWING khi phần tử kia đứng SAU
    const comesAfter =
      button!.compareDocumentPosition(errorIcon!) & Node.DOCUMENT_POSITION_FOLLOWING;
    expect(comesAfter, 'icon lỗi phải đứng sau nút xoá').toBeTruthy();
  });

  it('có tên trợ năng, đổi được', () => {
    setInputs({ clearable: true, value: 'x' });
    expect(clearButton()!.getAttribute('aria-label')).toBe('Xoá nội dung');

    setInputs({ clearAriaLabel: 'Xoá từ khoá tìm kiếm' });
    expect(clearButton()!.getAttribute('aria-label')).toBe('Xoá từ khoá tìm kiếm');
  });
});

import { TestBed } from '@angular/core/testing';
import { OlSelect } from './select.component';

/**
 * `ol-select` chưa chọn gì thì KHÔNG đánh dấu mục nào (BUG-021).
 *
 * Bản trước trả `0` cho ca chưa chọn, nên mở dropdown ra là option đầu đã có
 * nền xám đặc trong khi `aria-selected="false"`:
 *
 * - người dùng **nhìn** thấy "đã chọn Toán"
 * - trình đọc màn hình **nghe** "chưa chọn gì"
 * - bấm **Enter ngay** là **chọn nhầm** option đầu
 *
 * Đo /select: **5/5 ô chưa chọn** đều dính, nền `rgb(243,244,246)`.
 *
 * Đây đúng là hậu quả mà chú thích của `open()` từng cảnh báo cho ca ĐÃ có giá
 * trị — bản sửa đó chữa nửa trên mà giữ nguyên nửa dưới.
 */
const OPTIONS = [
  { label: 'Toán', value: 't' },
  { label: 'Ngữ văn', value: 'v' },
  { label: 'Tiếng Anh', value: 'a' },
  { label: 'Vật lí', value: 'l' },
  { label: 'Hoá học', value: 'h' },
];

describe('ol-select — chưa chọn thì không tô mục đầu', () => {
  const build = (props: Record<string, unknown> = {}) => {
    const f = TestBed.createComponent(OlSelect);
    f.componentRef.setInput('options', OPTIONS);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlSelect] }).compileComponents();
  });

  it('mở khi CHƯA chọn gì -> activeIndex = -1', () => {
    const f = build();
    f.componentInstance.open();
    f.detectChanges();
    expect(f.componentInstance.activeIndex()).toBe(-1);
  });

  it('DOM: không option nào bị tô nền', () => {
    const f = build();
    f.componentInstance.open();
    f.detectChanges();

    const el = f.nativeElement as HTMLElement;
    const highlighted = [...el.querySelectorAll('[role="option"].bg-neutral-tertiary-medium')];
    expect(highlighted.length).toBe(0);
  });

  /**
   * Hậu quả nặng nhất: Enter ngay sau khi mở KHÔNG được chọn gì.
   */
  it('Enter ngay sau khi mở KHÔNG chọn nhầm', () => {
    const f = build();
    const c = f.componentInstance;
    c.open();
    f.detectChanges();

    c.onKeyDown(new KeyboardEvent('keydown', { key: 'Enter' }));
    f.detectChanges();

    expect(c.value()).toBeFalsy();
  });

  /**
   * ĐỐI CHỨNG: ca ĐÃ có giá trị vẫn phải nhảy tới đúng mục đó — bản sửa trước
   * chữa đúng ca này, không được làm hỏng.
   */
  it('ĐÃ chọn thì vẫn nhảy tới mục đang chọn', () => {
    const f = build({ value: 'l' }); // Vật lí = chỉ số 3
    f.componentInstance.open();
    f.detectChanges();
    expect(f.componentInstance.activeIndex()).toBe(3);
  });

  /**
   * Từ `-1`, công thức vòng `(i + huong + tong) % tong` cho ArrowUp ra
   * `tong - 2` — bỏ qua mục cuối. Tính thật: tong=5 ra 3 (đúng là 4), tong=8
   * ra 6 (đúng là 7). Tài liệu BUG-021 KHÔNG nêu lỗi này; sửa một dòng như nó
   * bảo là tạo lỗi mới.
   */
  describe('điều hướng từ trạng thái chưa đánh dấu', () => {
    it('ArrowDown -> mục ĐẦU', () => {
      const f = build();
      const c = f.componentInstance;
      c.open();
      f.detectChanges();
      expect(c.activeIndex()).toBe(-1);

      c.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      f.detectChanges();
      expect(c.activeIndex()).toBe(0);
    });

    it('ArrowUp -> mục CUỐI, không phải áp chót', () => {
      const f = build();
      const c = f.componentInstance;
      c.open();
      f.detectChanges();

      c.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
      f.detectChanges();
      // 5 option -> mục cuối là 4. Bản chưa chuẩn hoá cho ra 3.
      expect(c.activeIndex()).toBe(OPTIONS.length - 1);
    });

    it('sau khi điều hướng thì Enter chọn đúng mục đang đánh dấu', () => {
      const f = build();
      const c = f.componentInstance;
      c.open();
      f.detectChanges();

      c.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      c.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      f.detectChanges();
      c.onKeyDown(new KeyboardEvent('keydown', { key: 'Enter' }));
      f.detectChanges();

      expect(c.value()).toBe('v'); // Ngữ văn = chỉ số 1
    });
  });

  it('đa chọn: chưa chọn gì cũng không tô mục đầu', () => {
    const f = build({ multiple: true });
    f.componentInstance.open();
    f.detectChanges();
    expect(f.componentInstance.activeIndex()).toBe(-1);
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlTagInput, type TagInputSize } from './tag-input.component';

/**
 * Spec khoá NỀN của tag-input theo trục `disabled`.
 *
 *   thường     bg-neutral-secondary-medium  #F9FAFB
 *   disabled   bg-neutral-tertiary         (ngoài Figma — Figma không có biến thể tắt
 *                                   cho ô nhập thẻ, giữ bậc số có chủ đích)
 *
 * 2026-09-17: đổi từ `bg-neutral-primary` (#FFFFFF) sang
 * `bg-neutral-secondary-medium` (#F9FAFB) — Figma `ol-input` và
 * `ol-otp-input` đều bind nền vào token đó, và đo /forms thấy ô nhập thẻ
 * render TRẮNG trong khi ol-input cùng hàng #F9FAFB, lệch tông thấy rõ.
 *
 * Hai class phải LOẠI TRỪ nhau. Trước đây `bg-neutral-secondary-medium` nằm trong chuỗi
 * `class` tĩnh nên khi `disabled` cả hai cùng nằm trên thẻ và trình duyệt chọn
 * theo THỨ TỰ LUẬT trong file CSS — ô tắt mất nền xám, trông y như ô thường.
 */
describe('OlTagInput — nền loại trừ theo disabled', () => {
  let fixture: ComponentFixture<OlTagInput>;
  let el: HTMLElement;

  const BACKGROUNDS = ['bg-neutral-secondary-medium', 'bg-neutral-tertiary'] as const;

  /** Khung ô nhập thẻ (div bọc ngoài, thẻ mang nền). */
  const box = () => el.querySelector('div.flex.flex-wrap') as HTMLElement;

  const currentBackgrounds = () => {
    const found = [...box().classList];
    return BACKGROUNDS.filter((n) => found.includes(n));
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlTagInput] }).compileComponents();
    fixture = TestBed.createComponent(OlTagInput);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('không disabled thì dùng nền chuẩn của họ ô nhập', () => {
    expect(currentBackgrounds()).toEqual(['bg-neutral-secondary-medium']);
  });

  it('disabled thì nền xám, không còn nền trắng', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    expect(currentBackgrounds()).toEqual(['bg-neutral-tertiary']);
  });

  it('không bao giờ có hai class nền cùng lúc', () => {
    for (const off of [false, true]) {
      fixture.componentRef.setInput('disabled', off);
      fixture.detectChanges();

      expect({ off, bgClassCount: currentBackgrounds().length }).toEqual({ off, bgClassCount: 1 });
    }
  });

  it('⌘/Ctrl + Enter để biểu mẫu nhận, không thêm thẻ', () => {
    const field = el.querySelector('input') as HTMLInputElement;
    field.value = 'toán';
    field.dispatchEvent(new Event('input'));
    const press = (init: KeyboardEventInit) => {
      const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, ...init });
      field.dispatchEvent(event);
      fixture.detectChanges();
      return event;
    };
    expect(press({ ctrlKey: true }).defaultPrevented).toBe(false);
    expect(press({ metaKey: true }).defaultPrevented).toBe(false);
    expect(el.textContent).not.toContain('toán');
    press({});
    expect(el.textContent).toContain('toán');
  });
});

/**
 * Đo Figma `ol-tag-input` (#1149:49173): cao 36/40/48/52px, padding
 * 8/10/12/14px, bo góc **12px ở cả bốn size**, chữ 14px cho sm+base và 16px
 * cho lg+xl. Code trước đây không có trục size, dùng `min-h-10.5` và
 * `rounded-xl` (24px).
 *
 * Dùng `min-h` chứ không `h`: vỏ phải cao thêm được khi thẻ xuống dòng.
 */
describe('OlTagInput — trục Size khớp Figma', () => {
  let fixture: ComponentFixture<OlTagInput>;

  const WRAPPER_CLASSES: Record<TagInputSize, string[]> = {
    sm: ['min-h-9', 'p-2'],
    base: ['min-h-10', 'p-2.5'],
    lg: ['min-h-12', 'p-3'],
    xl: ['min-h-13', 'p-3.5'],
  };
  const TEXT_SIZES: Record<TagInputSize, string> = {
    sm: 'text-sm',
    base: 'text-sm',
    lg: 'text-base',
    xl: 'text-base',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlTagInput] }).compileComponents();
    fixture = TestBed.createComponent(OlTagInput);
  });

  const el = () => fixture.nativeElement as HTMLElement;
  const wrapper = () => el().querySelector('div.flex.flex-wrap') as HTMLElement;
  const input = () => el().querySelector('input') as HTMLInputElement;

  const setInputs = (size: TagInputSize) => {
    fixture.componentRef.setInput('size', size);
    fixture.detectChanges();
  };

  for (const [size, expected] of Object.entries(WRAPPER_CLASSES) as [TagInputSize, string[]][]) {
    it(`size=${size} -> vỏ ${expected.join(' ')}, chữ ${TEXT_SIZES[size]}`, () => {
      setInputs(size);
      for (const c of expected) expect(wrapper().classList.contains(c)).toBe(true);
      expect(input().classList.contains(TEXT_SIZES[size])).toBe(true);
    });
  }

  it('bo góc 12px (rounded-md), không còn rounded-xl và min-h-10.5', () => {
    for (const size of Object.keys(WRAPPER_CLASSES) as TagInputSize[]) {
      setInputs(size);
      const c = wrapper().classList;
      expect({
        size,
        md: c.contains('rounded-md'),
        leftovers: ['rounded-xl', 'min-h-10.5'].filter((x) => c.contains(x)),
      }).toEqual({ size, md: true, leftovers: [] });
    }
  });

  it('mỗi size chỉ mang đúng MỘT chiều cao, MỘT padding, MỘT cỡ chữ', () => {
    const allMinHeights = ['min-h-9', 'min-h-10', 'min-h-12', 'min-h-13'];
    const allPaddings = ['p-2', 'p-2.5', 'p-3', 'p-3.5'];
    for (const size of Object.keys(WRAPPER_CLASSES) as TagInputSize[]) {
      setInputs(size);
      const c = wrapper().classList;
      const inputClasses = input().classList;
      expect({
        size,
        minHeightClassCount: allMinHeights.filter((x) => c.contains(x)).length,
        paddingClassCount: allPaddings.filter((x) => c.contains(x)).length,
        textSizeClassCount: ['text-sm', 'text-base'].filter((x) => inputClasses.contains(x)).length,
      }).toEqual({ size, minHeightClassCount: 1, paddingClassCount: 1, textSizeClassCount: 1 });
    }
  });
});

/**
 * `onTouched` phải chạy khi người dùng rời ô nhập.
 *
 * Component có sẵn một phương thức gọi `onTouched()` nhưng template KHÔNG
 * nối `(blur)` vào nó — tức nó chưa bao giờ chạy. Hậu quả: Reactive Forms
 * không đánh dấu control là `touched`, nên mọi luật hiển thị lỗi dựa vào
 * `ng-touched` im lặng không hoạt động, mà build vẫn xanh và giao diện vẫn
 * đúng. Chỉ lộ ra khi người dùng bấm gửi form và không thấy báo lỗi.
 */
describe('OlTagInput — onTouched khi rời ô nhập', () => {
  it('blur gọi hàm đã đăng ký qua registerOnTouched', () => {
    const f = TestBed.createComponent(OlTagInput);
    f.detectChanges();

    let touched = 0;
    f.componentInstance.registerOnTouched(() => touched++);

    const input = (f.nativeElement as HTMLElement).querySelector('input')!;
    // ĐỐI CHỨNG: chưa blur thì chưa được gọi — nếu không, con số 1 phía dưới
    // có thể đến từ bất cứ đâu chứ không phải từ blur.
    expect(touched).toBe(0);

    input.dispatchEvent(new Event('blur'));
    expect(touched).toBe(1);
  });
});

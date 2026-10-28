import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OlDateRangePicker } from './date-range-picker.component';
import { OlDatepickerPopup } from './components/datepicker-popup/datepicker-popup.component';
import { OlDatepickerStateService } from './services/datepicker-state.service';
import type { DatepickerSize } from './datepicker.types';

/**
 * Hai lỗi cùng một họ: thứ đáng lẽ theo `[size]` hoặc theo chỗ trống thật thì
 * lại bị khoá cứng trong template.
 *
 * ## 1. Biến thể `joined` không nghe `[size]`
 *
 * Nhánh `dual-inputs` dùng `inputSizeClasses()`, nhánh `joined` khoá cứng
 * `text-sm py-2`. Đo /datepicker: `dual-inputs` ra 40px theo `h-10`, còn
 * `joined` luôn **36px ở mọi cỡ** — suy từ `py-2` + cỡ chữ chứ không theo
 * thang `h-*` của họ form. Đúng lỗi BUG-019 đã sửa cho `ol-datepicker`, sót
 * lại ở nhánh này.
 *
 * Khung `joined` mang `p-1` = 4px mỗi cạnh nên input con lùi 8px để TỔNG
 * chiều cao khớp thang: h-9→h-7, h-10→h-8, h-12→h-10, h-13→h-11.
 *
 * ## 2. Footer cuộn theo vùng lịch
 *
 * Trần + `overflow-y-auto` áp cho cả wrapper nên footer cuộn cùng. Đo
 * /datepicker ở 1278px (dualMonth + 4 preset): nội dung cần 402px mà chỗ
 * trống hai phía chỉ 358px — footer cao 49px, đáy ở 383 trong khung 350,
 * **tràn 33px**, nút "Xác nhận" phải cuộn mới thấy.
 *
 * ## Vì sao kiểm CLASS chứ không kiểm px
 *
 * jsdom không tính CSS của Tailwind nên `getComputedStyle().height` ở đây
 * luôn rỗng. Px thật đã đo trên Chrome:
 *
 *   dual-inputs 40px · joined khung 40px · joined input 32px  (cỡ base)
 *   h-7 28 · h-8 32 · h-9 36 · h-10 40 · h-11 44 · h-12 48 · h-13 52
 */
describe('Biến thể joined — cỡ theo [size]', () => {
  let fixture: ComponentFixture<OlDateRangePicker>;

  /** Khung bọc của `joined`: mang viền và `focus-within:`. */
  const wrapper = () =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('[class*="focus-within"]');

  const inputs = () => [...(fixture.nativeElement as HTMLElement).querySelectorAll('input')];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlDateRangePicker],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(OlDateRangePicker);
    fixture.componentRef.setInput('variant', 'joined');
    fixture.detectChanges();
  });

  afterEach(() => TestBed.resetTestingModule());

  /**
   * Bảng cỡ. Khung theo đúng thang họ form; input con lùi 8px vì `p-1` của
   * khung tính vào tổng.
   */
  const SIZE_TABLE: ReadonlyArray<{
    size: DatepickerSize;
    wrapper: string;
    input: string;
  }> = [
    { size: 'sm', wrapper: 'h-9', input: 'h-7' },
    { size: 'base', wrapper: 'h-10', input: 'h-8' },
    { size: 'lg', wrapper: 'h-12', input: 'h-10' },
    { size: 'xl', wrapper: 'h-13', input: 'h-11' },
  ];

  it('render đúng nhánh joined', () => {
    // đối chứng dương: chọn nhầm nhánh thì mọi phép đo dưới đều vô nghĩa
    expect(wrapper()).toBeTruthy();
    expect(inputs().length).toBe(2);
  });

  for (const row of SIZE_TABLE) {
    it(`size="${row.size}" → khung ${row.wrapper}, input ${row.input}`, () => {
      fixture.componentRef.setInput('size', row.size);
      fixture.detectChanges();

      expect([...wrapper()!.classList]).toContain(row.wrapper);
      for (const inp of inputs()) {
        expect([...inp.classList]).toContain(row.input);
      }
    });
  }

  /**
   * Bốn cỡ phải ra bốn chiều cao KHÁC nhau. Trước khi sửa, cả bốn cùng ra
   * 36px — test từng cỡ riêng lẻ vẫn xanh nếu ai đó khoá cứng một giá trị,
   * nên phải so chéo.
   */
  it('bốn cỡ cho bốn class khác nhau, không khoá cứng một giá trị', () => {
    const heightClasses: string[] = [];
    for (const row of SIZE_TABLE) {
      fixture.componentRef.setInput('size', row.size);
      fixture.detectChanges();
      heightClasses.push([...wrapper()!.classList].find((c) => /^h-\d+$/.test(c)) ?? '(khong co)');
    }
    expect(new Set(heightClasses).size).toBe(4);
    expect(heightClasses).not.toContain('(khong co)');
  });

  /** Lỗi cũ: `py-2` + `text-sm` cứng, `[size]` không đổi được gì. */
  it('không còn py-2 / text-sm khoá cứng trong input', () => {
    for (const inp of inputs()) {
      const cls = [...inp.classList];
      expect(cls).not.toContain('py-2');
      // `text-sm` vẫn được phép — nhưng phải do computed sinh ở cỡ base
      fixture.componentRef.setInput('size', 'xl');
      fixture.detectChanges();
      expect([...inputs()[0].classList]).toContain('text-base');
      expect([...inputs()[0].classList]).not.toContain('text-sm');
    }
  });
});

describe('Popup dual month — bố cục và footer', () => {
  let fixture: ComponentFixture<OlDatepickerPopup>;

  const root = () => (fixture.nativeElement as HTMLElement).firstElementChild as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlDatepickerPopup],
      providers: [provideRouter([]), OlDatepickerStateService],
    }).compileComponents();
    fixture = TestBed.createComponent(OlDatepickerPopup);
  });

  afterEach(() => TestBed.resetTestingModule());

  /**
   * Cha là `flex-wrap`, nên `w-full` trần buộc khối lịch chiếm trọn dòng và bị
   * đẩy XUỐNG DƯỚI cột preset. Đo /datepicker ở 1278px: preset ở y=21 cao
   * 152px rộng 130px, khối lịch ở **y=173** — để trống 544px bên phải, popup
   * cần 554px trong khi chỗ trống chỉ 358px.
   *
   * `md:w-auto` cho nó nằm cạnh preset; `w-full` giữ lại cho màn hẹp vì dưới
   * `md` preset là hàng ngang trên cùng.
   */
  it('khối lịch có md:w-auto để nằm cạnh cột preset', () => {
    fixture.componentRef.setInput('dualMonth', true);
    fixture.detectChanges();

    /**
     * Kiểm CLASSLIST chứ không khớp chuỗi `innerHTML`: interpolation làm
     * Angular sắp xếp lại thứ tự class, nên `'flex flex-col w-full'` không
     * còn liền nhau — khớp chuỗi thô là sai âm.
     */
    const calendarBlock = root().querySelector<HTMLElement>('.md\\:w-auto');
    // đối chứng dương: không tìm được khối là đọc nhầm phần tử
    expect(calendarBlock).toBeTruthy();
    const cls = [...calendarBlock!.classList];
    expect(cls).toContain('md:w-auto');
    expect(cls).toContain('w-full');
    expect(cls).toContain('flex-col');
  });

  /**
   * Trần đặt ở khối `[lịch + footer]`, `overflow` ở riêng vùng lịch — nên
   * footer ghim lại còn vùng ngày cuộn.
   */
  it('vùng lịch cuộn riêng, không kéo footer theo', () => {
    fixture.componentRef.setInput('dualMonth', true);
    fixture.detectChanges();
    const html = (fixture.nativeElement as HTMLElement).innerHTML;
    // vùng lịch mang overflow + min-h-0
    expect(html).toContain('overflow-y-auto');
    expect(html).toContain('min-h-0');
  });

  /**
   * `inline` là lịch nhúng trong luồng trang: KHÔNG được có trần lẫn cuộn,
   * nếu không nó ăn giá trị dự phòng `85svh` dù không ai đặt biến.
   */
  it('inline không nhận trần chiều cao', () => {
    fixture.componentRef.setInput('inline', true);
    fixture.detectChanges();
    expect(fixture.componentInstance.wrapperClasses()).toBe('');
    expect(fixture.componentInstance.calendarBlockClasses()).toBe('');
  });

  it('popup nổi CÓ trần chiều cao (đối chứng của ca inline)', () => {
    fixture.componentRef.setInput('inline', false);
    fixture.detectChanges();
    expect(fixture.componentInstance.wrapperClasses()).toContain('--ol-dp-max-height');
    expect(fixture.componentInstance.calendarBlockClasses()).toContain('--ol-dp-max-height');
    expect(fixture.componentInstance.calendarBlockClasses()).toContain('min-h-0');
  });
});

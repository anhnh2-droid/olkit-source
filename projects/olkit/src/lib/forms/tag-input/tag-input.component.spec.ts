import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TagInputComponent, type TagInputSize } from './tag-input.component';

/**
 * Spec khoá NỀN của tag-input theo trục `disabled`.
 *
 *   thường     bg-neutral-primary  #FFFFFF
 *   disabled   bg-gray-100         (ngoài Figma — Figma không có biến thể tắt
 *                                   cho ô nhập thẻ, giữ bậc số có chủ đích)
 *
 * Hai class phải LOẠI TRỪ nhau. Trước đây `bg-neutral-primary` nằm trong chuỗi
 * `class` tĩnh nên khi `disabled` cả hai cùng nằm trên thẻ và trình duyệt chọn
 * theo THỨ TỰ LUẬT trong file CSS — ô tắt mất nền xám, trông y như ô thường.
 */
describe('TagInputComponent — nền loại trừ theo disabled', () => {
  let fixture: ComponentFixture<TagInputComponent>;
  let el: HTMLElement;

  const NEN = ['bg-neutral-primary', 'bg-gray-100'] as const;

  /** Khung ô nhập thẻ (div bọc ngoài, thẻ mang nền). */
  const khung = () => el.querySelector('div.flex.flex-wrap') as HTMLElement;

  const nenDangCo = () => {
    const co = [...khung().classList];
    return NEN.filter((n) => co.includes(n));
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TagInputComponent] }).compileComponents();
    fixture = TestBed.createComponent(TagInputComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('không disabled thì nền trắng', () => {
    expect(nenDangCo()).toEqual(['bg-neutral-primary']);
  });

  it('disabled thì nền xám, không còn nền trắng', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    expect(nenDangCo()).toEqual(['bg-gray-100']);
  });

  it('không bao giờ có hai class nền cùng lúc', () => {
    for (const tat of [false, true]) {
      fixture.componentRef.setInput('disabled', tat);
      fixture.detectChanges();

      expect({ tat, soNen: nenDangCo().length }).toEqual({ tat, soNen: 1 });
    }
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
describe('TagInputComponent — trục Size khớp Figma', () => {
  let fixture: ComponentFixture<TagInputComponent>;

  const VO: Record<TagInputSize, string[]> = {
    sm: ['min-h-9', 'p-2'],
    base: ['min-h-10', 'p-2.5'],
    lg: ['min-h-12', 'p-3'],
    xl: ['min-h-13', 'p-3.5'],
  };
  const CHU: Record<TagInputSize, string> = {
    sm: 'text-sm',
    base: 'text-sm',
    lg: 'text-base',
    xl: 'text-base',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TagInputComponent] }).compileComponents();
    fixture = TestBed.createComponent(TagInputComponent);
  });

  const el = () => fixture.nativeElement as HTMLElement;
  const vo = () => el().querySelector('div.flex.flex-wrap') as HTMLElement;
  const oNhap = () => el().querySelector('input') as HTMLInputElement;

  const dat = (size: TagInputSize) => {
    fixture.componentRef.setInput('size', size);
    fixture.detectChanges();
  };

  for (const [size, mong] of Object.entries(VO) as [TagInputSize, string[]][]) {
    it(`size=${size} -> vỏ ${mong.join(' ')}, chữ ${CHU[size]}`, () => {
      dat(size);
      for (const c of mong) expect(vo().classList.contains(c)).toBe(true);
      expect(oNhap().classList.contains(CHU[size])).toBe(true);
    });
  }

  it('bo góc 12px (rounded-md), không còn rounded-xl và min-h-10.5', () => {
    for (const size of Object.keys(VO) as TagInputSize[]) {
      dat(size);
      const c = vo().classList;
      expect({
        size,
        md: c.contains('rounded-md'),
        thua: ['rounded-xl', 'min-h-10.5'].filter((x) => c.contains(x)),
      }).toEqual({ size, md: true, thua: [] });
    }
  });

  it('mỗi size chỉ mang đúng MỘT chiều cao, MỘT padding, MỘT cỡ chữ', () => {
    const moiCao = ['min-h-9', 'min-h-10', 'min-h-12', 'min-h-13'];
    const moiPad = ['p-2', 'p-2.5', 'p-3', 'p-3.5'];
    for (const size of Object.keys(VO) as TagInputSize[]) {
      dat(size);
      const c = vo().classList;
      const cChu = oNhap().classList;
      expect({
        size,
        soCao: moiCao.filter((x) => c.contains(x)).length,
        soPad: moiPad.filter((x) => c.contains(x)).length,
        soChu: ['text-sm', 'text-base'].filter((x) => cChu.contains(x)).length,
      }).toEqual({ size, soCao: 1, soPad: 1, soChu: 1 });
    }
  });
});

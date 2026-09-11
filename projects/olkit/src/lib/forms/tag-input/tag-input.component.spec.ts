import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TagInputComponent } from './tag-input.component';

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

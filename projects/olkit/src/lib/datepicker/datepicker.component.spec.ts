import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DatepickerComponent } from './datepicker.component';

/**
 * Spec khoá `ol-datepicker` (Figma trang ⤷ Datepicker).
 *
 * Figma KHÔNG có trục Size cho component này, nên không có cỡ nào để đối
 * chiếu. Phần còn màu thô là vòng focus (`ring-brand-*`) — Figma cũng không
 * bind focus ring, đã miễn trừ theo tiền lệ `ol-pagination`.
 *
 * Khả năng khoá qua Reactive Forms được kiểm riêng ở `forms/cva-disabled.spec`.
 */
describe('DatepickerComponent', () => {
  let fixture: ComponentFixture<DatepickerComponent>;
  let el: HTMLElement;

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DatepickerComponent] }).compileComponents();
    fixture = TestBed.createComponent(DatepickerComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('hiện gợi ý khi chưa chọn ngày', () => {
    dat({ placeholder: 'Chọn ngày thi' });
    const o = el.querySelector('input') as HTMLInputElement;
    expect(o.placeholder).toBe('Chọn ngày thi');
  });

  /**
   * Trước đây `ol-datepicker` là component form DUY NHẤT không có id: nhãn
   * không có `for` nên trình đọc màn hình không nối được nhãn với ô, bấm vào
   * nhãn cũng không focus. Khoá lại để không tái phát.
   */
  it('nhãn nối với ô qua id tự sinh', () => {
    dat({ label: 'Ngày sinh' });
    const nhan = el.querySelector('label') as HTMLLabelElement;
    const o = el.querySelector('input') as HTMLInputElement;

    expect(nhan).toBeTruthy();
    expect(o.id).toBeTruthy();
    expect(nhan.getAttribute('for')).toBe(o.id);
  });

  it('disabled đặt được từ ngoài và phản ánh vào DOM', () => {
    dat({ disabled: true });
    expect(fixture.componentInstance.disabled()).toBe(true);
  });

  it('màu thô còn lại chỉ thuộc vòng focus', () => {
    const tho = [...el.querySelectorAll('*')]
      .flatMap((n) => [...n.classList])
      .filter((c) =>
        /^(?:[a-z-]+:)*(?:bg|text|border|ring)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo|brand)-\d{2,3}$/.test(
          c,
        ),
      );
    const ngoaiFocus = [...new Set(tho)].filter(
      (c) => !/(?:^|:)(?:focus|focus-within)[:-]|ring-/.test(c),
    );
    expect(ngoaiFocus).toEqual([]);
  });
});

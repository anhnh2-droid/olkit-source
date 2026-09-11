import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OtpInputComponent } from './otp-input.component';

/**
 * Spec khoá `ol-otp-input`.
 *
 * Figma `ol-otp-input` (trang Forms) CÓ trục `Size=[sm|base|lg|xl]` mà code
 * chưa có — đã ghi vào danh sách việc còn lại, spec này khoá phần đang có.
 */
describe('OtpInputComponent', () => {
  let fixture: ComponentFixture<OtpInputComponent>;
  let el: HTMLElement;

  const o = () => [...el.querySelectorAll('input')] as HTMLInputElement[];

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OtpInputComponent] }).compileComponents();
    fixture = TestBed.createComponent(OtpInputComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định 6 ô', () => {
    expect(o().length).toBe(6);
  });

  it('length đổi thì số ô đổi theo', () => {
    dat({ length: 4 });
    expect(o().length).toBe(4);
  });

  it('disabled khoá tất cả các ô', () => {
    dat({ disabled: true });
    for (const x of o()) expect(x.disabled).toBe(true);
  });

  it('nền ô khi khoá dùng token, không dùng bậc số', () => {
    const c = [...o()[0].classList];
    expect(c).toContain('disabled:bg-neutral-tertiary');
    expect(c).not.toContain('disabled:bg-gray-100');
  });

  it('không còn tên màu thô', () => {
    const tho = o()
      .flatMap((x) => [...x.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus|disabled):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(tho)]).toEqual([]);
  });
});

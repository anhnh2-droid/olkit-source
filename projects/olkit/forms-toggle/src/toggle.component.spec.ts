import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlToggle } from './toggle.component';

/**
 * Khoá theo Figma `ol-toggle` (14 variant, Size × Status × Checked).
 * Figma base 36×20px, lg 44×24px — code gọi hai cỡ này là sm và md.
 *   tắt      bg-neutral-tertiary-medium #F3F4F6
 *   bật      bg-brand  #2B4182
 *   Medium   bg-orange #FF8A4C  (orange-400, KHÔNG phải orange-500 #FF5A1F)
 */
describe('OlToggle', () => {
  let fixture: ComponentFixture<OlToggle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlToggle] }).compileComponents();
    fixture = TestBed.createComponent(OlToggle);
  });

  const track = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'div.relative.rounded-full',
    ) as HTMLElement;

  it('base — 36×20px theo Figma', () => {
    fixture.componentRef.setInput('size', 'base');
    fixture.detectChanges();
    const classes = track().classList;
    expect(classes.contains('w-9')).toBe(true);
    expect(classes.contains('h-5')).toBe(true);
  });

  it('lg — 44×24px theo Figma', () => {
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();
    const classes = track().classList;
    expect(classes.contains('w-11')).toBe(true);
    expect(classes.contains('h-6')).toBe(true);
  });

  it('nền lúc tắt dùng token bg-neutral-tertiary-medium', () => {
    fixture.detectChanges();
    expect(track().classList.contains('bg-neutral-tertiary-medium')).toBe(true);
  });

  it('bật màu brand dùng token bg-brand theo Figma Checked=True', () => {
    fixture.detectChanges();
    expect(track().classList.contains('peer-checked:bg-brand')).toBe(true);
  });

  it('bật màu orange dùng token bg-orange theo Figma Status=Medium', () => {
    fixture.componentRef.setInput('color', 'orange');
    fixture.detectChanges();
    const classes = track().classList;
    expect(classes.contains('peer-checked:bg-orange')).toBe(true);
    expect(classes.contains('peer-checked:bg-orange-400')).toBe(false);
  });

  /**
   * Figma `ol-toggle` Status=Disabled (cả 4 variant base/lg x Checked):
   * núm đổi sang `bg-neutral-secondary-soft` #F9FAFB. Hai nền phải LOẠI TRỪ
   * nhau — để `bg-white` tĩnh rồi chồng [class.X] thì cả hai cùng nằm trên
   * thẻ và trình duyệt chọn theo thứ tự luật CSS chứ không theo thứ tự class.
   */
  describe('núm khi bị khoá, theo Figma Status=Disabled', () => {
    const knob = () =>
      (fixture.nativeElement as HTMLElement).querySelector(
        'div.absolute.rounded-full',
      ) as HTMLElement;

    it('bật — núm bg-white', () => {
      fixture.componentRef.setInput('disabled', false);
      fixture.detectChanges();
      expect(knob().classList.contains('bg-white')).toBe(true);
      expect(knob().classList.contains('bg-neutral-secondary-soft')).toBe(false);
    });

    it('khoá — núm bg-neutral-secondary-soft', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(knob().classList.contains('bg-neutral-secondary-soft')).toBe(true);
      expect(knob().classList.contains('bg-white')).toBe(false);
    });

    it('không bao giờ mang hai class nền cùng lúc', () => {
      for (const off of [false, true]) {
        for (const size of ['base', 'lg']) {
          fixture.componentRef.setInput('disabled', off);
          fixture.componentRef.setInput('size', size);
          fixture.detectChanges();
          const found = ['bg-white', 'bg-neutral-secondary-soft'].filter((c) =>
            knob().classList.contains(c),
          );
          expect({ off, size, soNen: found.length }).toEqual({ off, size, soNen: 1 });
        }
      }
    });
  });
});

/**
 * `ToggleColor` có bốn giá trị nhưng Figma `ol-toggle` chỉ vẽ hai:
 * `Checked=True` dùng `bg-brand` (#2b4182), `Status=Medium` dùng `bg-orange`
 * (#ff8a4c). `green`/`red` là API ngoài thiết kế.
 *
 * Dù vậy chúng vẫn phải dùng TOKEN ngữ nghĩa thay bậc số: đo
 * `bg-rose-600` = #ec003f = `bg-danger` khớp cả hai chế độ. `bg-emerald-600`
 * (#009966) không đổi theo chế độ còn `bg-success` có (#007a55 -> #009966) —
 * công tắc bật thì màu NÊN theo chế độ, nên đổi là đúng hướng.
 */
describe('OlToggle — màu dùng token thay bậc số', () => {
  const cls = (color: string) => {
    const f = TestBed.createComponent(OlToggle);
    f.componentRef.setInput('color', color);
    f.detectChanges();
    return (f.nativeElement as HTMLElement).innerHTML;
  };

  it('không còn bậc số green-600/red-600', () => {
    const h = cls('green') + cls('red');
    // ĐỐI CHỨNG DƯƠNG: phải render ra HTML
    expect(h.length).toBeGreaterThan(100);
    expect(h).not.toContain('bg-emerald-600');
    expect(h).not.toContain('bg-rose-600');
  });

  it('green -> bg-success, red -> bg-danger', () => {
    expect(cls('green')).toContain('peer-checked:bg-success');
    expect(cls('red')).toContain('peer-checked:bg-danger');
  });

  it('brand và orange giữ nguyên token Figma', () => {
    expect(cls('brand')).toContain('peer-checked:bg-brand');
    expect(cls('orange')).toContain('peer-checked:bg-orange');
  });
});

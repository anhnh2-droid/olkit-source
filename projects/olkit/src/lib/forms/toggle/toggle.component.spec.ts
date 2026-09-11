import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToggleComponent } from './toggle.component';

/**
 * Khoá theo Figma `ol-toggle` (14 variant, Size × Status × Checked).
 * Figma base 36×20px, lg 44×24px — code gọi hai cỡ này là sm và md.
 *   tắt      bg-neutral-tertiary-medium #F3F4F6
 *   bật      bg-brand  #2B4182
 *   Medium   bg-orange #FF8A4C  (orange-400, KHÔNG phải orange-500 #FF5A1F)
 */
describe('ToggleComponent', () => {
  let fixture: ComponentFixture<ToggleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ToggleComponent] }).compileComponents();
    fixture = TestBed.createComponent(ToggleComponent);
  });

  const ray = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'div.relative.rounded-full',
    ) as HTMLElement;

  it('base — 36×20px theo Figma', () => {
    fixture.componentRef.setInput('size', 'base');
    fixture.detectChanges();
    const cls = ray().classList;
    expect(cls.contains('w-9')).toBe(true);
    expect(cls.contains('h-5')).toBe(true);
  });

  it('lg — 44×24px theo Figma', () => {
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();
    const cls = ray().classList;
    expect(cls.contains('w-11')).toBe(true);
    expect(cls.contains('h-6')).toBe(true);
  });

  it('nền lúc tắt dùng token bg-neutral-tertiary-medium', () => {
    fixture.detectChanges();
    expect(ray().classList.contains('bg-neutral-tertiary-medium')).toBe(true);
  });

  it('bật màu brand dùng token bg-brand theo Figma Checked=True', () => {
    fixture.detectChanges();
    expect(ray().classList.contains('peer-checked:bg-brand')).toBe(true);
  });

  it('bật màu orange dùng token bg-orange theo Figma Status=Medium', () => {
    fixture.componentRef.setInput('color', 'orange');
    fixture.detectChanges();
    const cls = ray().classList;
    expect(cls.contains('peer-checked:bg-orange')).toBe(true);
    expect(cls.contains('peer-checked:bg-orange-400')).toBe(false);
  });

  /**
   * Figma `ol-toggle` Status=Disabled (cả 4 variant base/lg x Checked):
   * núm đổi sang `bg-neutral-secondary-soft` #F9FAFB. Hai nền phải LOẠI TRỪ
   * nhau — để `bg-white` tĩnh rồi chồng [class.X] thì cả hai cùng nằm trên
   * thẻ và trình duyệt chọn theo thứ tự luật CSS chứ không theo thứ tự class.
   */
  describe('núm khi bị khoá, theo Figma Status=Disabled', () => {
    const num = () =>
      (fixture.nativeElement as HTMLElement).querySelector(
        'div.absolute.rounded-full',
      ) as HTMLElement;

    it('bật — núm bg-white', () => {
      fixture.componentRef.setInput('disabled', false);
      fixture.detectChanges();
      expect(num().classList.contains('bg-white')).toBe(true);
      expect(num().classList.contains('bg-neutral-secondary-soft')).toBe(false);
    });

    it('khoá — núm bg-neutral-secondary-soft', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(num().classList.contains('bg-neutral-secondary-soft')).toBe(true);
      expect(num().classList.contains('bg-white')).toBe(false);
    });

    it('không bao giờ mang hai class nền cùng lúc', () => {
      for (const tat of [false, true]) {
        for (const size of ['base', 'lg']) {
          fixture.componentRef.setInput('disabled', tat);
          fixture.componentRef.setInput('size', size);
          fixture.detectChanges();
          const co = ['bg-white', 'bg-neutral-secondary-soft'].filter((c) =>
            num().classList.contains(c),
          );
          expect({ tat, size, soNen: co.length }).toEqual({ tat, size, soNen: 1 });
        }
      }
    });
  });
});

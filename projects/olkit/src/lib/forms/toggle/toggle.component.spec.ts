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

  it('sm — 36×20px như Figma "base"', () => {
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();
    const cls = ray().classList;
    expect(cls.contains('w-9')).toBe(true);
    expect(cls.contains('h-5')).toBe(true);
  });

  it('md — 44×24px như Figma "lg"', () => {
    fixture.componentRef.setInput('size', 'md');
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
});

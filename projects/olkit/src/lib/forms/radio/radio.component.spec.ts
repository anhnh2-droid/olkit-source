import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RadioComponent } from './radio.component';

/**
 * Khoá theo Figma `ol-checkbox` variant Type=Radio input (16×16px, bo tròn).
 *   Initial   nền bg-white · viền #E5E7EB
 *   Checked   viền border-brand #2B4182
 *   Disabled  nền #F9FAFB  · viền #F3F4F6
 */
describe('RadioComponent', () => {
  let fixture: ComponentFixture<RadioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RadioComponent] }).compileComponents();
    fixture = TestBed.createComponent(RadioComponent);
  });

  /** Vòng tròn chọn (không phải khung bọc ngoài). */
  const o = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'div.rounded-full.border.flex.items-center.justify-center',
    ) as HTMLElement;

  it('kích thước 16px và bo tròn hoàn toàn', () => {
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('w-4')).toBe(true);
    expect(cls.contains('h-4')).toBe(true);
    expect(cls.contains('rounded-full')).toBe(true);
  });

  it('chưa chọn — viền token border-default-strong', () => {
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('border-default-strong')).toBe(true);
    expect(cls.contains('border-gray-300')).toBe(false);
  });

  it('chưa chọn gì thì KHÔNG tự hiện như đã chọn', () => {
    // Trước đây isChecked so current === value(); khi cả hai cùng null
    // (vừa dựng, chưa gán value) thì null === null cho ra true.
    fixture.detectChanges();
    expect(fixture.componentInstance.isChecked).toBe(false);
    expect(o().classList.contains('border-brand')).toBe(false);
  });

  it('đã chọn — viền token border-brand', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    expect(o().classList.contains('border-brand')).toBe(true);
  });

  it('vô hiệu hoá — token bg-neutral-secondary-strong + border-border-light', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('bg-neutral-secondary-strong')).toBe(true);
    expect(cls.contains('border-border-light')).toBe(true);
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckboxComponent } from './checkbox.component';

/**
 * Khoá theo Figma `ol-checkbox` (13 variant, Type × Size × Status × Checked).
 * Ô đánh dấu: 16×16px, bo góc 4px.
 *   Initial   nền bg-white     · viền border-default-strong #E5E7EB
 *   Checked   nền bg-brand     #2B4182 · viền border-brand
 *   Disabled  nền #F9FAFB      · viền border-light #F3F4F6
 */
describe('CheckboxComponent', () => {
  let fixture: ComponentFixture<CheckboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CheckboxComponent] }).compileComponents();
    fixture = TestBed.createComponent(CheckboxComponent);
  });

  /** Ô vuông đánh dấu (không phải khung bọc ngoài). */
  const o = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'div.border.flex.items-center.justify-center'
    ) as HTMLElement;

  it('bo góc 4px — rounded-xs, không phải rounded (8px)', () => {
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('rounded-xs')).toBe(true);
    expect(cls.contains('rounded')).toBe(false);
  });

  it('kích thước 16px ở size mặc định', () => {
    fixture.detectChanges();
    expect(o().classList.contains('w-4')).toBe(true);
    expect(o().classList.contains('h-4')).toBe(true);
  });

  it('chưa chọn — nền trắng, viền #E5E7EB (gray-200)', () => {
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('bg-white')).toBe(true);
    expect(cls.contains('border-gray-200')).toBe(true);
    // gray-300 (#D1D5DB) đậm hơn Figma một bậc
    expect(cls.contains('border-gray-300')).toBe(false);
  });

  it('đã chọn — nền brand #2B4182', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('bg-brand-700')).toBe(true);
    expect(cls.contains('border-brand-700')).toBe(true);
  });

  it('vô hiệu hoá — nền #F9FAFB, viền #F3F4F6', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('bg-gray-50')).toBe(true);
    expect(cls.contains('border-gray-100')).toBe(true);
  });

  it('trạng thái nửa chọn cũng tô nền brand', () => {
    fixture.componentRef.setInput('indeterminate', true);
    fixture.detectChanges();
    expect(o().classList.contains('bg-brand-700')).toBe(true);
  });
});

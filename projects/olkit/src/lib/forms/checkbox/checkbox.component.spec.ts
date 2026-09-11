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
      'div.border.flex.items-center.justify-center',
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

  it('chưa chọn — nền trắng, viền token border-default-strong', () => {
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('bg-white')).toBe(true);
    // Figma Initial: strokes = border-default-strong (#E5E7EB sáng / #4A5565 tối)
    expect(cls.contains('border-default-strong')).toBe(true);
    expect(cls.contains('border-gray-300')).toBe(false);
  });

  it('đã chọn — nền và viền token brand', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    const cls = o().classList;
    // Figma Checked: fills = bg-brand, strokes = border-brand
    expect(cls.contains('bg-brand')).toBe(true);
    expect(cls.contains('border-brand')).toBe(true);
  });

  it('vô hiệu hoá — token bg-neutral-secondary-strong + border-border-light', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const cls = o().classList;
    expect(cls.contains('bg-neutral-secondary-strong')).toBe(true);
    // tên class của --border-light là border-border-light (theme.css khai
    // --color-border-light); 'border-light' KHÔNG sinh CSS.
    expect(cls.contains('border-border-light')).toBe(true);
  });

  it('trạng thái nửa chọn cũng tô nền brand', () => {
    fixture.componentRef.setInput('indeterminate', true);
    fixture.detectChanges();
    expect(o().classList.contains('bg-brand')).toBe(true);
  });
});

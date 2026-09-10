import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProgressComponent, ProgressSize } from './progress.component';

/**
 * Khoá chiều cao thanh tiến trình.
 *
 * Trước đây template dùng [class.h-1.5] / [class.h-2.5]; Angular cắt phần
 * sau dấu chấm nên chúng render ra "h-1" (4px) và "h-2" (8px) — lệch 2px
 * so với thiết kế. Test này giữ cho lỗi đó không quay lại.
 */
const CAO: Record<ProgressSize, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
  xl: 'h-6',
};

describe('ProgressComponent', () => {
  let fixture: ComponentFixture<ProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ProgressComponent] }).compileComponents();
    fixture = TestBed.createComponent(ProgressComponent);
  });

  const thanh = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'div.w-full.rounded-full'
    ) as HTMLElement;

  for (const [size, cls] of Object.entries(CAO) as [ProgressSize, string][]) {
    it(`size=${size} -> ${cls}`, () => {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();

      expect(fixture.componentInstance.heightClass()).toBe(cls);
      // và class phải thật sự có mặt trong DOM, đủ cả phần ".5"
      expect(thanh().classList.contains(cls)).toBe(true);
    });
  }

  it('không render class bị cắt mất phần thập phân', () => {
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();

    const cls = thanh().classList;
    expect(cls.contains('h-1.5')).toBe(true);
    expect(cls.contains('h-1')).toBe(false);
  });
});

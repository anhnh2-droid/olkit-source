import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlTableLoading } from './table-loading.component';

/**
 * Khoá `ol-table-loading` theo Figma (trang ⤷ Tables, đọc 2026-09-16): đầu
 * bảng cao 38px nền `bg-brand-softer`, mỗi dòng cao 40px, Figma vẽ 5 dòng.
 *
 * Mục đích của component — Figma ghi thẳng — là *"giữ đúng số cột và chiều cao
 * dòng của bảng thật để không giật bố cục khi dữ liệu về"*. Nên số cột phải
 * theo input, không phải hằng số.
 */
describe('OlTableLoading', () => {
  let fixture: ComponentFixture<OlTableLoading>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlTableLoading] }).compileComponents();
    fixture = TestBed.createComponent(OlTableLoading);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  const wrapper = () => el.firstElementChild as HTMLElement;
  const rowEls = () => [...wrapper().children] as HTMLElement[];

  it('mặc định: 1 hàng tiêu đề + 5 dòng như Figma', () => {
    expect(rowEls().length).toBe(6);
  });

  it('số cột theo input — giữ đúng bố cục bảng thật', () => {
    setInputs({ columns: 7, rows: 2 });
    expect(rowEls().length).toBe(3);
    // mỗi hàng đúng 7 ô skeleton
    for (const row of rowEls()) {
      expect(row.querySelectorAll('ol-skeleton').length).toBe(7);
    }
  });

  it('tắt được hàng tiêu đề', () => {
    setInputs({ showHeader: false, rows: 3 });
    expect(rowEls().length).toBe(3);
  });

  it('có role=status và nhãn trợ năng tiếng Việt', () => {
    expect(wrapper().getAttribute('role')).toBe('status');
    expect(wrapper().getAttribute('aria-label')).toBe('Đang tải dữ liệu bảng');
  });

  /**
   * `Array(n)` ném `Invalid array length` với số âm hoặc lẻ và treo máy với số
   * rất lớn — cùng họ BUG-010. Component dùng `Array.from` + kẹp miền.
   */
  it('số cột/dòng ngoài miền KHÔNG làm nổ component', () => {
    for (const v of [0, -5, 2.7, NaN, 1e9]) {
      expect(() => setInputs({ columns: v, rows: v })).not.toThrow();
      // luôn dựng được ít nhất một hàng, và không quá ngưỡng
      expect(rowEls().length).toBeGreaterThanOrEqual(1);
      expect(rowEls().length).toBeLessThanOrEqual(51);
    }
  });
});

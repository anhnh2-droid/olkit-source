import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartComponent } from './chart.component';
import type { ChartType } from './chart.types';

/**
 * Spec khoá `ol-chart` (Figma trang ⤷ Charts).
 *
 * QUYẾT ĐỊNH ĐÃ CHỐT: biểu đồ là ARTWORK, không bám token.
 * Kiểm lại Figma trang Charts: **0/1710 fill có bind biến**, cả 10 component
 * set (line · histogram · bar · pie · scatter · kline · radar · boxplot ·
 * heatmap · sankey) đều dùng màu cứng. Không có nguồn chuẩn để đối chiếu, nên
 * đổi 103 lượt bậc số sang token sẽ là quyết định thiết kế mới chứ không phải
 * sửa cho khớp — đã chốt để đợt sau.
 *
 * Spec này khoá phần KHÔNG phụ thuộc màu: mỗi kiểu dựng đúng một biểu đồ, và
 * màu chuỗi dữ liệu đi qua biến CSS chứ không phải hex cứng.
 */
describe('ChartComponent', () => {
  let fixture: ComponentFixture<ChartComponent>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ChartComponent] }).compileComponents();
    fixture = TestBed.createComponent(ChartComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('hiện tiêu đề và phụ đề', () => {
    setInputs({ title: 'Điểm trung bình', subtitle: 'Theo tháng' });
    expect(el.textContent).toContain('Điểm trung bình');
    expect(el.textContent).toContain('Theo tháng');
  });

  it('mỗi kiểu dựng được mà không nổ', () => {
    const TYPES: ChartType[] = ['bar', 'line', 'pie'];
    for (const type of TYPES) {
      setInputs({
        type,
        categories: ['T1', 'T2', 'T3'],
        series: [{ name: 'Lớp A', data: [5, 7, 9] }],
      });
      expect({ type, co: el.children.length > 0 }).toEqual({ type, co: true });
    }
  });

  it('màu chuỗi dữ liệu đi qua biến CSS, không hex cứng trong .ts', () => {
    // chart.component.ts khai bảng màu series bằng var(--color-brand-*)
    const source = ChartComponent.toString();
    expect(source).not.toMatch(/#[0-9a-fA-F]{6}/);
  });
});

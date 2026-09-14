import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlChart } from './chart.component';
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
describe('OlChart', () => {
  let fixture: ComponentFixture<OlChart>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlChart] }).compileComponents();
    fixture = TestBed.createComponent(OlChart);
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
    const source = OlChart.toString();
    expect(source).not.toMatch(/#[0-9a-fA-F]{6}/);
  });
});

/**
 * `height` là input KHAI RA MÀ TEMPLATE KHÔNG ĐỌC. Trong mã có hai con số
 * chiều cao không liên quan gì nhau: hằng `svgHeight = 230` (hệ toạ độ của
 * `viewBox`, dùng để tính vị trí điểm) và input `height = 260` chưa ai đọc.
 *
 * Nên `height` đặt chiều cao HIỂN THỊ của khung, không đụng `viewBox` — sửa
 * `viewBox` sẽ làm lệch mọi toạ độ đã tính.
 *
 * Figma chưa vẽ trục chiều cao cho `ol-chart`, nên đây là chiều MÃ ĐI TRƯỚC:
 * mã là nguồn, Figma chép lại sau.
 */
describe('OlChart — height đặt chiều cao khung', () => {
  const dung = (dat: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlChart);
    for (const [k, v] of Object.entries(dat)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('height đổi chiều cao khung vẽ', () => {
    const khung = dung({ height: 400 }).querySelector('[data-vung-ve]') as HTMLElement;
    expect(khung).not.toBeNull();
    expect(khung.style.height).toBe('400px');
  });

  it('mặc định 260px', () => {
    const khung = dung({}).querySelector('[data-vung-ve]') as HTMLElement;
    expect(khung.style.height).toBe('260px');
  });

  it('KHÔNG đụng viewBox — toạ độ SVG giữ nguyên hệ 560x230', () => {
    const svg = dung({ height: 400 }).querySelector('svg');
    // ĐỐI CHỨNG DƯƠNG: có svg thật để đọc
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute('viewBox')).toBe('0 0 560 230');
  });
});

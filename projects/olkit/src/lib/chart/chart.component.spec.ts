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

  /**
   * ĐỦ 19 KIỂU nay ở `chart-all-types.spec.ts`, kèm đúng nguồn dữ liệu của
   * từng kiểu và phép đếm hình vẽ thật. Ở đây chỉ giữ ba kiểu phổ biến làm
   * chốt chặn nhanh — danh sách `['bar','line','pie']` cũ là 3/19, lỗ hổng
   * test lớn nhất thư viện.
   */
  it('ba kiểu phổ biến dựng được mà không nổ', () => {
    const TYPES: ChartType[] = ['bar', 'line', 'pie'];
    for (const type of TYPES) {
      setInputs({
        type,
        categories: ['T1', 'T2', 'T3'],
        series: [{ name: 'Lớp A', data: [5, 7, 9] }],
        dataPoints: [
          { label: 'Toán', value: 40 },
          { label: 'Lí', value: 60 },
        ],
      });
      expect({ type, hasChildren: el.children.length > 0 }).toEqual({ type, hasChildren: true });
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
  const build = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlChart);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('height đổi chiều cao khung vẽ', () => {
    const plotArea = build({ height: 400 }).querySelector('[data-plot-area]') as HTMLElement;
    expect(plotArea).not.toBeNull();
    expect(plotArea.style.height).toBe('400px');
  });

  it('mặc định 260px', () => {
    const plotArea = build({}).querySelector('[data-plot-area]') as HTMLElement;
    expect(plotArea.style.height).toBe('260px');
  });

  it('KHÔNG đụng viewBox — toạ độ SVG giữ nguyên hệ 560x230', () => {
    const svg = build({ height: 400 }).querySelector('svg');
    // ĐỐI CHỨNG DƯƠNG: có svg thật để đọc
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute('viewBox')).toBe('0 0 560 230');
  });
});

/**
 * `ol-chart` là nguồn màu thô lớn nhất còn lại trong lib: **40 lượt**
 * `fill-*`/`stroke-*`/`text-*` bậc số.
 *
 * Tưởng là giới hạn kỹ thuật ("token @theme không sinh được `fill-*`"), nhưng
 * ĐO SAI: `fill-body`, `stroke-default`, `fill-heading` emit bình thường — lượt
 * đo đầu ra `#000000` chỉ vì chưa ai VIẾT chúng ở đâu, mà Tailwind chỉ emit
 * class xuất hiện dạng chữ trong mã.
 *
 * Tra token khớp CẢ HAI chế độ (đo `getComputedStyle` sau khi build thật):
 *
 *   text-gray-100 / dark:text-gray-800   #f3f4f6 / #1e2939  = `neutral-tertiary`
 *   text-gray-200 / dark:text-gray-800   #e5e7eb / #1e2939  = `default`
 *   fill-gray-500 / dark:fill-gray-400   #6b7280 / #99a1af  = `body-subtle`
 *   fill-gray-600 / dark:fill-gray-400   #4a5565 / #99a1af  = `body`
 *
 * Hai cặp KHÔNG có token nào khớp, giữ nguyên kèm lý do:
 *   fill-gray-400 / dark:fill-gray-500      (tối ĐẬM hơn sáng — ngược mọi token)
 *   stroke-gray-300 / dark:stroke-gray-700
 */
describe('OlChart — màu SVG dùng token thay bậc số', () => {
  const html = () => {
    const f = TestBed.createComponent(OlChart);
    f.componentRef.setInput('type', 'bar');
    f.detectChanges();
    return (f.nativeElement as HTMLElement).innerHTML;
  };

  it('không còn cặp text-gray-100/200 + dark:text-gray-800', () => {
    const h = html();
    // ĐỐI CHỨNG DƯƠNG: phải render ra HTML, rỗng thì phép kiểm vô nghĩa
    expect(h.length).toBeGreaterThan(100);
    expect(h).not.toContain('text-gray-100');
    expect(h).not.toContain('text-gray-200');
    expect(h).not.toContain('dark:text-gray-800');
  });

  it('không còn cặp fill-gray-500/600 + dark:fill-gray-400', () => {
    const h = html();
    // Khớp theo RANH GIỚI: `dark:fill-gray-500` vẫn còn (phần của cặp
    // `fill-gray-400`, chưa có token), nên `toContain('fill-gray-500')` bắt
    // nhầm chuỗi con — lượt viết test đầu đỏ vì đúng lý do đó.
    expect(h).not.toMatch(/(?<!dark:)fill-gray-500\b/);
    expect(h).not.toMatch(/fill-gray-600 dark:fill-gray-400/);
  });

  it('hai cặp KHÔNG có token vẫn giữ — không xoá mù', () => {
    const f = TestBed.createComponent(OlChart);
    f.componentRef.setInput('type', 'bar');
    f.detectChanges();
    const markup = (f.nativeElement as HTMLElement).innerHTML;
    // `fill-gray-400`/`dark:fill-gray-500` là cặp đảo chiều, chưa có token
    expect(markup.includes('fill-gray-400') || markup.includes('stroke-gray-300')).toBe(true);
  });
});

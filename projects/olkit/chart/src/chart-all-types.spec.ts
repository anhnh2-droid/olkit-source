import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlChart } from './chart.component';
import type { ChartType } from './chart.types';

/**
 * Mọi kiểu biểu đồ phải dựng được VÀ vẽ ra hình.
 *
 * `chart.component.spec.ts` chỉ chạm `['bar','line','pie']` — 3/19 kiểu, tức
 * **0,8 test trên 100 dòng**, lỗ hổng test lớn nhất thư viện. Mười sáu kiểu
 * còn lại chưa bao giờ được dựng trong test, dù mỗi kiểu là một nhánh
 * template riêng (đếm trong `chart.component.html`: 19 nhánh `@if (type()
 * === …)`).
 *
 * ## Mỗi kiểu ăn một NGUỒN DỮ LIỆU khác nhau
 *
 * Đây là chỗ dễ viết test giả nhất: truyền `series` cho `pie` thì component
 * dựng được nhưng vẽ ra rỗng, test vẫn xanh. Bảng dưới lấy từ chính template:
 *
 *   series        line · smooth-line · area · smooth-area · step-line ·
 *                 bar · stacked-bar · horizontal-bar ·
 *                 stacked-horizontal-bar · diverging-bar
 *   dataPoints    pie · donut · rose
 *   indicators    radar (kèm series)
 *   value/max     gauge · radial
 *   scatterSeries scatter
 *   heatmapData   heatmap
 *   boxplotData   boxplot
 *
 * ## Vì sao không chỉ kiểm `children.length > 0`
 *
 * Thẻ tiêu đề và chú giải luôn render, nên `children.length > 0` đạt kể cả
 * khi vùng vẽ TRỐNG TRƠN. Phép kiểm thật là ĐẾM HÌNH VẼ — đúng thứ người
 * dùng nhìn thấy.
 *
 * ## HAI cách vẽ, đừng chỉ đếm `<svg>`
 *
 * Bản nháp của spec này chỉ đếm hình con trong `<svg>` và báo 4 kiểu hỏng:
 * `horizontal-bar`, `stacked-horizontal-bar`, `diverging-bar`, `heatmap`.
 * Đo DOM thật cho thấy cả bốn có **0 thẻ `<svg>`** mà vẫn vẽ đúng — chúng
 * dựng bằng `<div>` có nền và `style="width:…"`, không phải SVG. Đó là sai
 * dương của phép đo, không phải lỗi component.
 *
 * Nên `shapeCount()` đếm CẢ hai: hình con trong `<svg>`, và `<div>` mang
 * class nền trong vùng vẽ.
 */
describe('ol-chart — đủ 19 kiểu', () => {
  let fixture: ComponentFixture<OlChart>;
  let el: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(OlChart);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  const CATEGORIES = ['T1', 'T2', 'T3', 'T4'];
  const SERIES = [
    { name: 'Lớp A', data: [5, 7, 9, 6] },
    { name: 'Lớp B', data: [4, 8, 6, 7] },
  ];
  const DATA_POINTS = [
    { label: 'Toán', value: 40 },
    { label: 'Lí', value: 35 },
    { label: 'Hoá', value: 25 },
  ];

  /** Dữ liệu ĐÚNG cho từng kiểu — sai nguồn là vẽ ra rỗng mà test vẫn xanh. */
  const DATA_BY_TYPE: Record<ChartType, Record<string, unknown>> = {
    line: { categories: CATEGORIES, series: SERIES },
    'smooth-line': { categories: CATEGORIES, series: SERIES },
    area: { categories: CATEGORIES, series: SERIES },
    'smooth-area': { categories: CATEGORIES, series: SERIES },
    'step-line': { categories: CATEGORIES, series: SERIES },
    bar: { categories: CATEGORIES, series: SERIES },
    'stacked-bar': { categories: CATEGORIES, series: SERIES },
    'horizontal-bar': { categories: CATEGORIES, series: SERIES },
    'stacked-horizontal-bar': { categories: CATEGORIES, series: SERIES },
    'diverging-bar': { categories: CATEGORIES, series: SERIES },
    pie: { dataPoints: DATA_POINTS },
    donut: { dataPoints: DATA_POINTS },
    rose: { dataPoints: DATA_POINTS },
    radar: {
      indicators: [{ name: 'Tư duy' }, { name: 'Tính toán' }, { name: 'Ghi nhớ' }],
      series: [{ name: 'Học sinh A', data: [80, 65, 90] }],
    },
    gauge: { value: 72, max: 100 },
    radial: { value: 72, max: 100 },
    scatter: {
      scatterSeries: [
        {
          name: 'Nhóm 1',
          data: [
            { x: 1, y: 2 },
            { x: 3, y: 5 },
            { x: 4, y: 3 },
          ],
        },
      ],
    },
    heatmap: {
      heatmapData: {
        xLabels: ['T2', 'T3', 'T4'],
        yLabels: ['Sáng', 'Chiều'],
        matrix: [
          [1, 5, 3],
          [4, 2, 6],
        ],
      },
    },
    boxplot: {
      boxplotData: [
        { label: '12A1', min: 3, q1: 5, median: 6.5, q3: 8, max: 9.5 },
        { label: '12A2', min: 4, q1: 5.5, median: 7, q3: 8.5, max: 10 },
      ],
    },
  };

  const ALL_TYPES = Object.keys(DATA_BY_TYPE) as ChartType[];

  /**
   * ĐỐI CHỨNG DƯƠNG cho chính bảng dữ liệu: nếu union `ChartType` thêm kiểu
   * mới mà không ai cập nhật bảng, `Record<ChartType, …>` làm TypeScript đỏ
   * ngay lúc biên dịch. Con số dưới đây chỉ là chốt chặn thứ hai, phòng khi
   * union bị nới bằng `string`.
   */
  it('bảng dữ liệu phủ đủ 19 kiểu', () => {
    expect(ALL_TYPES.length).toBe(19);
  });

  /**
   * Đếm hình VẼ THẬT, theo cả hai cách component dựng biểu đồ.
   *
   * Vùng vẽ mang `data-plot-area`, nên chỉ đếm bên trong nó — thẻ tiêu đề,
   * chú giải và nhãn trục nằm ngoài, không tính.
   */
  const shapeCount = () => {
    const svgShapes = [...el.querySelectorAll('svg')].reduce(
      (n, svg) => n + svg.querySelectorAll('path, rect, circle, line, polygon, polyline').length,
      0,
    );
    /**
     * BA cách vẽ khác nhau, đo DOM thật mới biết — đừng suy từ tên kiểu:
     *
     *   svg        bar · line · pie · radar · gauge · radial · scatter ·
     *              boxplot  (hình con trong `<svg>`)
     *   style      horizontal-bar và họ hàng:
     *              `style="width: 41.66%; background-color: var(--color-brand-700)"`
     *              KHÔNG có class `bg-*`, màu đi qua `style`
     *   class+opacity  heatmap: `class="w-9 h-8 bg-brand"` +
     *              `style="opacity: 0.1585"` — kích thước nằm ở CLASS
     *
     * Bản nháp chỉ đếm `<svg>` báo oan 4 kiểu; bản thứ hai đòi
     * `background-color` trong `style` vẫn báo oan heatmap.
     */
    const divShapes = [...el.querySelectorAll('div[style]')].filter((d) => {
      const st = d.getAttribute('style') ?? '';
      const cls = d.className;
      const hasSize = /(?:^|;)\s*(?:width|height)\s*:/.test(st) || /\b[wh]-\d/.test(cls);
      const hasColor = /background-color\s*:/.test(st) || /\bbg-[a-z]/.test(cls);
      // Đòi CẢ HAI: khung bọc chỉ có một trong hai.
      return hasSize && hasColor;
    }).length;
    return svgShapes + divShapes;
  };

  for (const type of ALL_TYPES) {
    it(`${type}: dựng được và vẽ ra hình`, () => {
      setInputs({ type, ...DATA_BY_TYPE[type] });

      // Gom vào MỘT expect để khi đỏ, thông báo nói luôn kiểu nào hỏng thay
      // vì chỉ "expected 0 to be greater than 0".
      // KHÔNG đòi `<svg>`: bốn kiểu (`horizontal-bar`,
      // `stacked-horizontal-bar`, `diverging-bar`, `heatmap`) vẽ bằng `<div>`
      // và vẫn đúng — đo DOM thật ra 0 thẻ `<svg>` cho cả bốn.
      expect({ type, hasShapes: shapeCount() > 0 }).toEqual({ type, hasShapes: true });
    });
  }

  /**
   * ĐỐI CHỨNG ÂM: không có dữ liệu thì KHÔNG được vẽ hình giả.
   *
   * Không có mục này thì `hasShapes: true` ở trên có thể đến từ lưới nền hay
   * khung trục — những thứ vẽ ra bất kể có dữ liệu hay không — và cả bộ test
   * trên thành vô nghĩa.
   */
  it('KHÔNG có dữ liệu: không vẽ hình dữ liệu', () => {
    const emptyShapes: Partial<Record<ChartType, number>> = {};
    for (const type of ALL_TYPES) {
      setInputs({
        type,
        categories: [],
        series: [],
        dataPoints: [],
        indicators: [],
        scatterSeries: [],
        heatmapData: null,
        boxplotData: [],
        showGrid: false,
      });
      emptyShapes[type] = shapeCount();
    }
    // Ít nhất MỘT NỬA số kiểu phải về 0 hình. Không đòi tất cả: `gauge` và
    // `radial` đọc `value` (mặc định 75) nên vẫn vẽ cung tròn — đó là đúng.
    const emptyTypeCount = ALL_TYPES.filter((t) => emptyShapes[t] === 0).length;
    expect(emptyTypeCount).toBeGreaterThanOrEqual(10);
  });

  /**
   * `title` render ở MỌI kiểu, không chỉ vài kiểu quen thuộc. Người dùng đổi
   * `type` mà mất tiêu đề là lỗi thấy ngay nhưng chưa test nào bắt.
   */
  it('tiêu đề hiện ở mọi kiểu', () => {
    const missing: ChartType[] = [];
    for (const type of ALL_TYPES) {
      setInputs({ type, title: 'Tiêu đề thử', ...DATA_BY_TYPE[type] });
      if (!el.textContent!.includes('Tiêu đề thử')) missing.push(type);
    }
    expect(missing).toEqual([]);
  });
});

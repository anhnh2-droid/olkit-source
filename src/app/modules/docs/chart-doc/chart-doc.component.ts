import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlButton } from '@edmicro/olkit/button';
import {
  OlChart,
  type ChartSeries,
  type ChartDataPoint,
  type RadarIndicator,
  type ScatterSeries,
  type HeatmapData,
  type BoxplotDataPoint,
} from '@edmicro/olkit/chart';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_chart_bar, lucide_info } from '@edmicro/olkit-icons/lucide';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';

@Component({
  selector: 'app-chart-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlChart,
    OlIcon,
    OlButton,
    DocExampleComponent,
    DocPlaygroundComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocWhenToUseComponent,
    OlSkeleton,
  ],
  templateUrl: './chart-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_chart_bar, lucide_info })],
})
export class ChartDocComponent {
  // ── Tắt chú giải và lưới ─────────────────────────────────────────
  readonly flagsCategories = ['Toán', 'Văn', 'Anh', 'Lí', 'Hoá'];
  readonly flagsSeries = [{ name: 'Điểm trung bình', data: [7.4, 8.1, 7.9, 6.8, 7.2] }];

  readonly chartFlagsHtml = `<!-- Cả hai cờ mặc định BẬT -->
<ol-chart type="bar" [categories]="mon" [series]="diem" [height]="200" />

<!-- Tắt cả hai: gọn cho thẻ nhỏ, một dãy số thì chú giải là chữ thừa -->
<ol-chart
  type="bar"
  [categories]="mon"
  [series]="diem"
  [height]="200"
  [showLegend]="false"
  [showGrid]="false"
/>`;

  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'type',
      label: 'Kiểu biểu đồ',
      type: 'select',
      options: [
        'line',
        'smooth-line',
        'area',
        'smooth-area',
        'step-line',
        'bar',
        'stacked-bar',
        'horizontal-bar',
        'stacked-horizontal-bar',
        'diverging-bar',
        'pie',
        'donut',
        'rose',
        'radar',
        'gauge',
        'radial',
        'scatter',
        'heatmap',
        'boxplot',
      ],
      value: 'bar',
      default: 'bar',
      hint: 'Mỗi kiểu ăn một nguồn dữ liệu khác nhau — xem bảng API bên dưới.',
    },
    {
      name: 'title',
      label: 'Tiêu đề',
      type: 'text',
      value: 'Điểm trung bình theo tháng',
      default: '',
    },
    { name: 'subtitle', label: 'Tiêu đề phụ', type: 'text', value: '', default: '' },
    {
      name: 'height',
      label: 'Chiều cao (px)',
      type: 'number',
      value: 260,
      default: 260,
      min: 120,
      max: 600,
    },
    { name: 'showLegend', label: 'Hiện chú giải', type: 'boolean', value: true, default: true },
    { name: 'showGrid', label: 'Hiện lưới', type: 'boolean', value: true, default: true },
    { name: 'xAxisTitle', label: 'Tên trục X', type: 'text', value: '', default: '' },
    { name: 'yAxisTitle', label: 'Tên trục Y', type: 'text', value: '', default: '' },
    { name: 'unit', label: 'Đơn vị', type: 'text', value: '', default: '' },
    {
      name: 'headingLevel',
      label: 'Bậc tiêu đề',
      type: 'select',
      options: [1, 2, 3, 4, 5, 6],
      value: 4,
      default: 4,
      hint: 'Đổi thẻ h1–h6 của tiêu đề, không đổi hình — để tiêu đề biểu đồ khớp mạch tiêu đề của trang.',
    },
    {
      name: 'max',
      label: 'Trần (gauge/radial)',
      type: 'number',
      value: 100,
      default: 100,
      min: 1,
      hint: 'Mốc 100% của gauge và radial.',
    },
    {
      name: 'value',
      label: 'Giá trị (gauge/radial)',
      type: 'number',
      value: 75,
      default: 75,
      min: 0,
      max: 100,
      hint: 'Chỉ có tác dụng với kiểu gauge và radial.',
    },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: khởi tạo rỗng thì lượt render
   * đầu tiên mọi input nhận `undefined`.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  /**
   * Mỗi kiểu biểu đồ ăn một NGUỒN DỮ LIỆU khác nhau (`series` · `dataPoints` ·
   * `indicators` · `scatterSeries` · `heatmapData` · `boxplotData`). Truyền
   * đại một nguồn thì đổi sang kiểu khác là biểu đồ trống trơn — không lỗi,
   * chỉ trắng. Nên playground tự chọn nguồn theo kiểu đang xem.
   */
  private readonly pgType = computed(() => String(this.pgState()['type'] ?? 'bar'));

  readonly pgCategories = computed(() =>
    ['radar', 'gauge', 'radial', 'scatter', 'heatmap', 'boxplot'].includes(this.pgType())
      ? []
      : this.lineCategories,
  );

  readonly pgSeries = computed<ChartSeries[]>(() =>
    ['pie', 'donut', 'rose', 'radar', 'gauge', 'radial', 'scatter', 'heatmap', 'boxplot'].includes(
      this.pgType(),
    )
      ? []
      : this.lineSeries,
  );

  readonly pgDataPoints = computed<ChartDataPoint[]>(() =>
    ['pie', 'donut', 'rose'].includes(this.pgType()) ? this.pieData : [],
  );

  readonly pgIndicators = computed<RadarIndicator[]>(() =>
    this.pgType() === 'radar' ? this.radarIndicators : [],
  );

  readonly pgScatter = computed<ScatterSeries[]>(() =>
    this.pgType() === 'scatter' ? this.scatterSeries : [],
  );

  readonly pgHeatmap = computed<HeatmapData | null>(() =>
    this.pgType() === 'heatmap' ? this.heatmapData : null,
  );

  readonly pgBoxplot = computed<BoxplotDataPoint[]>(() =>
    this.pgType() === 'boxplot' ? this.boxplotData : [],
  );

  // 1. LINE / SMOOTH AREA
  readonly lineCategories = ['Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12', 'Tháng 1', 'Tháng 2'];
  readonly lineSeries: ChartSeries[] = [
    { name: 'Toán học', data: [6.8, 7.2, 7.8, 8.4, 8.8, 9.2], color: '#2B4182' },
    { name: 'Vật lý', data: [6.0, 6.5, 7.2, 7.5, 8.0, 8.6], color: '#16A34A' },
    {
      name: 'Hoá học',
      data: [5.5, 6.2, 6.8, 7.4, 7.9, 8.5],
      color: '#ED589D',
      strokeDasharray: '4 4',
    },
  ];

  // 2. STEP LINE
  readonly stepLineCategories = ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4', 'Tuần 5'];
  readonly stepLineSeries: ChartSeries[] = [
    { name: 'Thứ hạng lớp', data: [15, 12, 8, 8, 3], color: '#6C63F0' },
  ];

  // 3. GROUPED COLUMN (BAR)
  readonly colCategories = [
    'Chương 1: Hàm số',
    'Chương 2: Mũ - Loga',
    'Chương 3: Tích phân',
    'Chương 4: Số phức',
    'Chương 5: Oxyz',
  ];
  readonly colSeries: ChartSeries[] = [
    { name: 'Số câu Đúng', data: [45, 38, 32, 28, 42], color: '#16A34A' },
    { name: 'Số câu Sai', data: [8, 12, 15, 9, 6], color: '#DC2626' },
    { name: 'Chưa làm', data: [4, 5, 8, 3, 2], color: '#9CA3AF' },
  ];

  // 5. HORIZONTAL BAR
  readonly hbarCategories = [
    'Ngữ pháp Tiếng Anh',
    'Từ vựng IELTS',
    'Đọc hiểu Reading',
    'Viết Writing',
    'Nghe Listening',
  ];
  readonly hbarSeries: ChartSeries[] = [
    { name: 'Đã hoàn thành (%)', data: [92, 85, 78, 64, 88], color: '#2B4182' },
  ];

  // 6. DIVERGING BAR
  readonly divergingCategories = [
    'Đại số 12',
    'Hình không gian',
    'Xác suất thống kê',
    'Hàm số nâng cao',
    'Hình toạ độ Oxyz',
  ];
  readonly divergingSeries: ChartSeries[] = [
    { name: 'Độ lệch điểm so với mục tiêu', data: [1.5, -0.8, 0.5, -1.2, 2.0] },
  ];

  // 7. PIE & DONUT CHART
  readonly pieData: ChartDataPoint[] = [
    { label: 'Nhận biết (Dễ)', value: 18, color: '#16A34A' },
    { label: 'Thông hiểu (Trung bình)', value: 14, color: '#3AACFF' },
    { label: 'Vận dụng (Khó)', value: 12, color: '#F59E0B' },
    { label: 'Vận dụng cao (Rất khó)', value: 6, color: '#EF4444' },
  ];

  // 8. NIGHTINGALE ROSE CHART
  readonly roseData: ChartDataPoint[] = [
    { label: 'Lý thuyết cơ bản', value: 25, color: '#2B4182' },
    { label: 'Bài tập áp dụng', value: 40, color: '#3AACFF' },
    { label: 'Luyện đề bấm giờ', value: 35, color: '#16A34A' },
    { label: 'Chữa câu sai', value: 20, color: '#F59E0B' },
    { label: 'Tổng kết sơ đồ tư duy', value: 15, color: '#ED589D' },
  ];

  // 9. RADAR CHART
  readonly radarIndicators: RadarIndicator[] = [
    { name: 'Tư duy logic', max: 100 },
    { name: 'Tính toán nhanh', max: 100 },
    { name: 'Hình học trực quan', max: 100 },
    { name: 'Vận dụng thực tế', max: 100 },
    { name: 'Kỹ năng suy luận', max: 100 },
    { name: 'Tốc độ giải đề', max: 100 },
  ];
  readonly radarSeries: ChartSeries[] = [
    { name: 'Điểm năng lực của bạn', data: [88, 75, 92, 65, 84, 90], color: '#2B4182' },
    {
      name: 'Chuẩn trung bình toàn quốc',
      data: [65, 60, 70, 58, 62, 68],
      color: '#ED589D',
      strokeDasharray: '3 3',
    },
  ];

  // 11. SCATTER PLOT
  readonly scatterSeries: ScatterSeries[] = [
    {
      name: 'Học sinh lớp 12A',
      color: '#2B4182',
      data: [
        { x: 25, y: 5.5, label: 'HS 01' },
        { x: 35, y: 6.8, label: 'HS 02' },
        { x: 45, y: 7.2, label: 'HS 03' },
        { x: 50, y: 8.0, label: 'HS 04' },
        { x: 60, y: 8.5, label: 'HS 05' },
        { x: 70, y: 9.2, label: 'HS 06' },
        { x: 80, y: 9.6, label: 'HS 07' },
        { x: 90, y: 9.8, label: 'HS 08' },
      ],
    },
    {
      name: 'Học sinh lớp 12B',
      color: '#ED589D',
      data: [
        { x: 20, y: 4.8, label: 'HS 09' },
        { x: 30, y: 5.6, label: 'HS 10' },
        { x: 40, y: 6.2, label: 'HS 11' },
        { x: 55, y: 7.0, label: 'HS 12' },
        { x: 65, y: 7.8, label: 'HS 13' },
        { x: 75, y: 8.2, label: 'HS 14' },
      ],
    },
  ];

  // 12. HEATMAP MATRIX
  readonly heatmapData: HeatmapData = {
    xLabels: ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'],
    yLabels: ['06:00 - 08:00', '12:00 - 14:00', '18:00 - 20:00', '21:00 - 23:00'],
    unit: 'bài làm',
    matrix: [
      [5, 8, 4, 10, 12, 18, 25],
      [12, 15, 14, 18, 20, 32, 40],
      [28, 35, 30, 42, 45, 55, 60],
      [34, 40, 38, 50, 52, 68, 75],
    ],
  };

  // 13. BOXPLOT
  readonly boxplotData: BoxplotDataPoint[] = [
    { label: 'Đề thi số 01', min: 4.0, q1: 6.2, median: 7.5, q3: 8.4, max: 9.8, color: '#2B4182' },
    { label: 'Đề thi số 02', min: 3.5, q1: 5.8, median: 7.0, q3: 8.0, max: 9.5, color: '#6C63F0' },
    { label: 'Đề thi số 03', min: 4.5, q1: 6.8, median: 8.0, q3: 8.8, max: 10.0, color: '#16A34A' },
    { label: 'Đề thi số 04', min: 3.0, q1: 5.2, median: 6.5, q3: 7.6, max: 9.0, color: '#ED589D' },
  ];

  // =================== Individual Full Code Snippets ===================

  // 1. Smooth Area
  readonly smoothAreaHtml = `<div class="w-full">
  <ol-chart
    type="smooth-area"
    title="Tiến độ điểm số ôn thi THPT theo tháng"
    subtitle="So sánh 3 môn khối A00 với đường cong diện tích mượt mà"
    unit=" điểm"
    xAxisTitle="Tháng"
    yAxisTitle="Điểm số"
    [categories]="lineCategories"
    [series]="lineSeries"
  ></ol-chart>
</div>`;

  readonly smoothAreaTs = `import { Component } from '@angular/core';
import { 
  OlChart,
  type ChartSeries,
  type ChartDataPoint,
  type RadarIndicator,
  type ScatterSeries,
  type HeatmapData,
  type BoxplotDataPoint
} from '@edmicro/olkit/chart';

@Component({
  selector: 'app-smooth-area-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './smooth-area-demo.component.html',
})
export class SmoothAreaDemoComponent {
  readonly lineCategories = ['Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12', 'Tháng 1', 'Tháng 2'];
  
  readonly lineSeries: ChartSeries[] = [
    { name: 'Toán học', data: [6.8, 7.2, 7.8, 8.4, 8.8, 9.2], color: '#2B4182' },
    { name: 'Vật lý', data: [6.0, 6.5, 7.2, 7.5, 8.0, 8.6], color: '#16A34A' },
    { name: 'Hoá học', data: [5.5, 6.2, 6.8, 7.4, 7.9, 8.5], color: '#ED589D', strokeDasharray: '4 4' },
  ];
}`;

  // 2. Step Line
  readonly stepLineHtml = `<div class="w-full">
  <ol-chart
    type="step-line"
    title="Biến thiên xếp hạng học lực theo tuần"
    subtitle="Dạng đường bậc thang (Step Line Chart)"
    xAxisTitle="Tuần"
    yAxisTitle="Thứ hạng"
    [categories]="stepLineCategories"
    [series]="stepLineSeries"
  ></ol-chart>
</div>`;

  readonly stepLineTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-step-line-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './step-line-demo.component.html',
})
export class StepLineDemoComponent {
  readonly stepLineCategories = ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4', 'Tuần 5'];
  
  readonly stepLineSeries: ChartSeries[] = [
    { name: 'Thứ hạng lớp', data: [15, 12, 8, 8, 3], color: '#6C63F0' },
  ];
}`;

  // 3. Grouped Bar
  readonly groupedBarHtml = `<div class="w-full">
  <ol-chart
    type="bar"
    title="Thống kê câu trả lời theo từng chuyên đề"
    subtitle="Cột nhóm so sánh Đúng / Sai / Chưa làm"
    unit=" câu"
    xAxisTitle="Chuyên đề"
    yAxisTitle="Số câu"
    [categories]="colCategories"
    [series]="colSeries"
  ></ol-chart>
</div>`;

  readonly groupedBarTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-grouped-bar-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './grouped-bar-demo.component.html',
})
export class GroupedBarDemoComponent {
  readonly colCategories = [
    'Chương 1: Hàm số',
    'Chương 2: Mũ - Loga',
    'Chương 3: Tích phân',
    'Chương 4: Số phức',
    'Chương 5: Oxyz',
  ];

  readonly colSeries: ChartSeries[] = [
    { name: 'Số câu Đúng', data: [45, 38, 32, 28, 42], color: '#16A34A' },
    { name: 'Số câu Sai', data: [8, 12, 15, 9, 6], color: '#DC2626' },
    { name: 'Chưa làm', data: [4, 5, 8, 3, 2], color: '#9CA3AF' },
  ];
}`;

  // 4. Stacked Bar
  readonly stackedBarHtml = `<div class="w-full">
  <ol-chart
    type="stacked-bar"
    title="Tổng số lượng câu hỏi đã luyện tập"
    subtitle="Cột xếp chồng (Stacked Column)"
    unit=" câu"
    xAxisTitle="Chuyên đề"
    yAxisTitle="Tổng câu"
    [categories]="colCategories"
    [series]="colSeries"
  ></ol-chart>
</div>`;

  readonly stackedBarTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-stacked-bar-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './stacked-bar-demo.component.html',
})
export class StackedBarDemoComponent {
  readonly colCategories = [
    'Chương 1: Hàm số',
    'Chương 2: Mũ - Loga',
    'Chương 3: Tích phân',
    'Chương 4: Số phức',
    'Chương 5: Oxyz',
  ];

  readonly colSeries: ChartSeries[] = [
    { name: 'Số câu Đúng', data: [45, 38, 32, 28, 42], color: '#16A34A' },
    { name: 'Số câu Sai', data: [8, 12, 15, 9, 6], color: '#DC2626' },
    { name: 'Chưa làm', data: [4, 5, 8, 3, 2], color: '#9CA3AF' },
  ];
}`;

  // 5. Horizontal Bar
  readonly horizontalBarHtml = `<div class="w-full">
  <ol-chart
    type="horizontal-bar"
    title="Tỷ lệ hoàn thành kỹ năng Tiếng Anh"
    subtitle="Biểu đồ thanh ngang (Horizontal Bar)"
    unit="%"
    [categories]="hbarCategories"
    [series]="hbarSeries"
  ></ol-chart>
</div>`;

  readonly horizontalBarTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-horizontal-bar-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './horizontal-bar-demo.component.html',
})
export class HorizontalBarDemoComponent {
  readonly hbarCategories = [
    'Ngữ pháp Tiếng Anh',
    'Từ vựng IELTS',
    'Đọc hiểu Reading',
    'Viết Writing',
    'Nghe Listening',
  ];

  readonly hbarSeries: ChartSeries[] = [
    { name: 'Đã hoàn thành (%)', data: [92, 85, 78, 64, 88], color: '#2B4182' },
  ];
}`;

  // 6. Diverging Bar
  readonly divergingBarHtml = `<div class="w-full">
  <ol-chart
    type="diverging-bar"
    title="Độ lệch điểm số so với chỉ tiêu đầu năm"
    subtitle="Phân cực âm (-) và dương (+) đối xứng tâm 0"
    unit=" đ"
    [categories]="divergingCategories"
    [series]="divergingSeries"
  ></ol-chart>
</div>`;

  readonly divergingBarTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-diverging-bar-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './diverging-bar-demo.component.html',
})
export class DivergingBarDemoComponent {
  readonly divergingCategories = [
    'Đại số 12',
    'Hình không gian',
    'Xác suất thống kê',
    'Hàm số nâng cao',
    'Hình toạ độ Oxyz',
  ];

  readonly divergingSeries: ChartSeries[] = [
    { name: 'Độ lệch điểm so với mục tiêu', data: [1.5, -0.8, 0.5, -1.2, 2.0] },
  ];
}`;

  // 7. Pie Chart
  readonly pieHtml = `<div class="max-w-xl mx-auto w-full">
  <ol-chart
    type="pie"
    title="Cơ cấu dạng bài theo mức độ nhận thức"
    subtitle="Biểu đồ tròn truyền thống (Pie Chart)"
    unit=" câu"
    [dataPoints]="pieData"
  ></ol-chart>
</div>`;

  readonly pieTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-pie-chart-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './pie-chart-demo.component.html',
})
export class PieChartDemoComponent {
  readonly pieData: ChartDataPoint[] = [
    { label: 'Nhận biết (Dễ)', value: 18, color: '#16A34A' },
    { label: 'Thông hiểu (Trung bình)', value: 14, color: '#3AACFF' },
    { label: 'Vận dụng (Khó)', value: 12, color: '#F59E0B' },
    { label: 'Vận dụng cao (Rất khó)', value: 6, color: '#EF4444' },
  ];
}`;

  // 8. Donut Chart
  readonly donutHtml = `<div class="max-w-xl mx-auto w-full">
  <ol-chart
    type="donut"
    title="Phân bố cấp độ câu hỏi trong đề thi"
    subtitle="Vành khuyên (Donut Chart) 50 câu trắc nghiệm"
    unit=" câu"
    [dataPoints]="pieData"
  ></ol-chart>
</div>`;

  readonly donutTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-donut-chart-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './donut-chart-demo.component.html',
})
export class DonutChartDemoComponent {
  readonly pieData: ChartDataPoint[] = [
    { label: 'Nhận biết (Dễ)', value: 18, color: '#16A34A' },
    { label: 'Thông hiểu (Trung bình)', value: 14, color: '#3AACFF' },
    { label: 'Vận dụng (Khó)', value: 12, color: '#F59E0B' },
    { label: 'Vận dụng cao (Rất khó)', value: 6, color: '#EF4444' },
  ];
}`;

  // 9. Nightingale Rose
  readonly roseHtml = `<div class="max-w-xl mx-auto w-full">
  <ol-chart
    type="rose"
    title="Mật độ phân bổ thời gian học tập theo tuần"
    subtitle="Hoa hồng Nightingale Rose"
    unit=" phút"
    [dataPoints]="roseData"
  ></ol-chart>
</div>`;

  readonly roseTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-rose-chart-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './rose-chart-demo.component.html',
})
export class RoseChartDemoComponent {
  readonly roseData: ChartDataPoint[] = [
    { label: 'Lý thuyết cơ bản', value: 25, color: '#2B4182' },
    { label: 'Bài tập áp dụng', value: 40, color: '#3AACFF' },
    { label: 'Luyện đề bấm giờ', value: 35, color: '#16A34A' },
    { label: 'Chữa câu sai', value: 20, color: '#F59E0B' },
    { label: 'Tổng kết sơ đồ tư duy', value: 15, color: '#ED589D' },
  ];
}`;

  // 10. Radar Chart
  readonly radarHtml = `<div class="max-w-2xl mx-auto w-full">
  <ol-chart
    type="radar"
    title="Đánh giá 6 trụ cột năng lực tư duy Toán học"
    subtitle="So sánh điểm năng lực cá nhân với chuẩn trung bình toàn quốc"
    unit=" điểm"
    [indicators]="radarIndicators"
    [series]="radarSeries"
  ></ol-chart>
</div>`;

  readonly radarTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-radar-chart-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './radar-chart-demo.component.html',
})
export class RadarChartDemoComponent {
  readonly radarIndicators: RadarIndicator[] = [
    { name: 'Tư duy logic', max: 100 },
    { name: 'Tính toán nhanh', max: 100 },
    { name: 'Hình học trực quan', max: 100 },
    { name: 'Vận dụng thực tế', max: 100 },
    { name: 'Kỹ năng suy luận', max: 100 },
    { name: 'Tốc độ giải đề', max: 100 },
  ];

  readonly radarSeries: ChartSeries[] = [
    { name: 'Điểm năng lực của bạn', data: [88, 75, 92, 65, 84, 90], color: '#2B4182' },
    {
      name: 'Chuẩn trung bình toàn quốc',
      data: [65, 60, 70, 58, 62, 68],
      color: '#ED589D',
      strokeDasharray: '3 3',
    },
  ];
}`;

  // 11. Gauge Chart
  readonly gaugeHtml = `<div class="max-w-xl mx-auto w-full">
  <ol-chart
    type="gauge"
    title="Mục tiêu điểm thi THPT 9+"
    subtitle="Đã hoàn thành 85/100 điểm mục tiêu"
    [value]="85"
    [max]="100"
  ></ol-chart>
</div>`;

  readonly gaugeTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-gauge-chart-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './gauge-chart-demo.component.html',
})
export class GaugeChartDemoComponent {
  readonly currentScore = 85;
  readonly maxScore = 100;
}`;

  // 12. Radial Progress
  readonly radialHtml = `<div class="max-w-xl mx-auto w-full">
  <ol-chart
    type="radial"
    title="Tiến độ lộ trình 30 ngày về đích"
    subtitle="Đã vượt qua 24 trên tổng số 30 ngày"
    [value]="24"
    [max]="30"
    unit=" ngày"
  ></ol-chart>
</div>`;

  readonly radialTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-radial-chart-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './radial-chart-demo.component.html',
})
export class RadialChartDemoComponent {
  readonly daysCompleted = 24;
  readonly totalDays = 30;
}`;

  // 13. Scatter Plot
  readonly scatterHtml = `<div class="w-full">
  <ol-chart
    type="scatter"
    title="Tương quan giữa Thời gian luyện tập và Điểm số đạt được"
    subtitle="So sánh dữ liệu học tập thực tế giữa 2 lớp 12A và 12B"
    xAxisTitle="Thời gian (phút)"
    yAxisTitle="Điểm số"
    [scatterSeries]="scatterSeries"
  ></ol-chart>
</div>`;

  readonly scatterTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-scatter-chart-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './scatter-chart-demo.component.html',
})
export class ScatterChartDemoComponent {
  readonly scatterSeries: ScatterSeries[] = [
    {
      name: 'Học sinh lớp 12A',
      color: '#2B4182',
      data: [
        { x: 25, y: 5.5, label: 'HS 01' },
        { x: 35, y: 6.8, label: 'HS 02' },
        { x: 45, y: 7.2, label: 'HS 03' },
        { x: 50, y: 8.0, label: 'HS 04' },
        { x: 60, y: 8.5, label: 'HS 05' },
        { x: 70, y: 9.2, label: 'HS 06' },
        { x: 80, y: 9.6, label: 'HS 07' },
        { x: 90, y: 9.8, label: 'HS 08' },
      ],
    },
    {
      name: 'Học sinh lớp 12B',
      color: '#ED589D',
      data: [
        { x: 20, y: 4.8, label: 'HS 09' },
        { x: 30, y: 5.6, label: 'HS 10' },
        { x: 40, y: 6.2, label: 'HS 11' },
        { x: 55, y: 7.0, label: 'HS 12' },
        { x: 65, y: 7.8, label: 'HS 13' },
        { x: 75, y: 8.2, label: 'HS 14' },
      ],
    },
  ];
}`;

  // 14. Heatmap
  readonly heatmapHtml = `<div class="w-full">
  <ol-chart
    type="heatmap"
    title="Bản đồ nhiệt tần suất học tập theo tuần"
    subtitle="Số lượng bài làm theo từng khung giờ trong 7 ngày"
    [heatmapData]="heatmapData"
  ></ol-chart>
</div>`;

  readonly heatmapTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-heatmap-chart-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './heatmap-chart-demo.component.html',
})
export class HeatmapChartDemoComponent {
  readonly heatmapData: HeatmapData = {
    xLabels: ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'],
    yLabels: ['06:00 - 08:00', '12:00 - 14:00', '18:00 - 20:00', '21:00 - 23:00'],
    unit: 'bài làm',
    matrix: [
      [5, 8, 4, 10, 12, 18, 25],
      [12, 15, 14, 18, 20, 32, 40],
      [28, 35, 30, 42, 45, 55, 60],
      [34, 40, 38, 50, 52, 68, 75],
    ],
  };
}`;

  // 15. Boxplot
  readonly boxplotHtml = `<div class="w-full">
  <ol-chart
    type="boxplot"
    title="Phổ điểm thi thử THPT Quốc gia các đợt thi (Boxplot)"
    subtitle="Thống kê 5 giá trị phân vị đặc trưng theo từng đợt đề thi"
    unit=" điểm"
    xAxisTitle="Đợt thi"
    yAxisTitle="Điểm số"
    [boxplotData]="boxplotData"
  ></ol-chart>
</div>`;

  readonly boxplotTs = `import { Component } from '@angular/core';
import { OlChart } from '@edmicro/olkit/chart';

@Component({
  selector: 'app-boxplot-chart-demo',
  standalone: true,
  imports: [OlChart],
  templateUrl: './boxplot-chart-demo.component.html',
})
export class BoxplotChartDemoComponent {
  readonly boxplotData: BoxplotDataPoint[] = [
    { label: 'Đề thi số 01', min: 4.0, q1: 6.2, median: 7.5, q3: 8.4, max: 9.8, color: '#2B4182' },
    { label: 'Đề thi số 02', min: 3.5, q1: 5.8, median: 7.0, q3: 8.0, max: 9.5, color: '#6C63F0' },
    { label: 'Đề thi số 03', min: 4.5, q1: 6.8, median: 8.0, q3: 8.8, max: 10.0, color: '#16A34A' },
    { label: 'Đề thi số 04', min: 3.0, q1: 5.2, median: 6.5, q3: 7.6, max: 9.0, color: '#ED589D' },
  ];
}`;

  // 16. Empty & Loading
  readonly emptyStateHtml = `<!-- Trạng thái RỖNG -->
<div class="max-w-md mx-auto flex flex-col items-center justify-center p-10 text-center bg-neutral-primary rounded-lg border border-default shadow-sm">
  <div class="w-14 h-14 mb-3 rounded-full bg-neutral-tertiary flex items-center justify-center">
    <ol-icon name="chart-bar" size="base" class="text-fg-disabled" />
  </div>
  <h3 class="text-base font-bold text-heading mb-1">Chưa có dữ liệu thống kê</h3>
  <p class="text-xs text-body-subtle mb-4">
    Dữ liệu biểu đồ sẽ xuất hiện sau khi học sinh hoàn thành bài thi.
  </p>
  <ol-button color="brand" size="sm">Bắt đầu làm bài</ol-button>
</div>

<!-- Trạng thái ĐANG TẢI -->
<!-- Khung chờ: dùng thẻ ol-skeleton, KHÔNG dựng div + animate-pulse.
     Component có sẵn role="status" + aria-busy nên trình đọc màn hình biết
     nội dung đang tải; khối div thô thì im lặng. -->
<ol-skeleton type="card" width="100%" height="14rem" rounded="md" />`;

  readonly emptyStateTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;
import { lucide_chart_bar, lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-chart-empty-demo',
  standalone: true,
  imports: [OlIcon, OlButton],
  templateUrl: './chart-empty-demo.component.html',
})
export class ChartEmptyDemoComponent {}`;

  // `skeletonStateHtml` đã GỘP vào `emptyStateHtml`: demo dựng CẢ HAI trạng thái
  // (rỗng + đang tải) nhưng `doc-example` nhận đúng MỘT `htmlCode`, nên
  // tách hai chuỗi thì nửa "đang tải" không bao giờ hiện cho người đọc.

  // API DOCUMENTATION TABLE
  readonly chartApiProperties: DocApiProperty[] = [
    {
      name: 'type',
      type: `'line' | 'smooth-line' | 'area' | 'smooth-area' | 'step-line' | 'bar' | 'stacked-bar' | 'horizontal-bar' | 'stacked-horizontal-bar' | 'diverging-bar' | 'pie' | 'donut' | 'rose' | 'radar' | 'gauge' | 'radial' | 'scatter' | 'heatmap' | 'boxplot'`,
      default: "'bar'",
      description: 'Chủng loại biểu đồ cần hiển thị (Chuẩn Figma #3304:2282).',
    },
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề chính phía trên khung biểu đồ.',
    },
    {
      name: 'subtitle',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề phụ / mô tả chi tiết ngữ cảnh dữ liệu.',
    },
    {
      name: 'unit',
      type: 'input<string>',
      default: "''",
      description: 'Đơn vị đo lường hiển thị kèm giá trị (ví dụ: " điểm", " câu", "%").',
    },
    {
      name: 'categories',
      type: 'input<string[]>',
      default: '[]',
      description:
        'Danh sách nhãn trục hoành (X) hoặc trục tung (Y) cho biểu đồ Cột, Đường, Thanh ngang.',
    },
    {
      name: 'series',
      type: 'input<ChartSeries[]>',
      default: '[]',
      description: 'Mảng các chuỗi số liệu (Line, Bar, Stacked, Area, Radar).',
    },
    {
      name: 'dataPoints',
      type: 'input<ChartDataPoint[]>',
      default: '[]',
      description: 'Mảng các phân đoạn giá trị độc lập (Pie, Donut, Nightingale Rose).',
    },
    {
      name: 'indicators',
      type: 'input<RadarIndicator[]>',
      default: '[]',
      description: 'Danh sách các chỉ số đa chiều cho biểu đồ mạng nhện Radar.',
    },
    {
      name: 'scatterSeries',
      type: 'input<ScatterSeries[]>',
      default: '[]',
      description: 'Chuỗi toạ độ điểm phân tán tương quan (X, Y) cho biểu đồ Scatter.',
    },
    {
      name: 'heatmapData',
      type: 'input<HeatmapData | null>',
      default: 'null',
      description: 'Ma trận dữ liệu 2 chiều kèm nhãn hàng & cột cho bản đồ nhiệt Heatmap.',
    },
    {
      name: 'boxplotData',
      type: 'input<BoxplotDataPoint[]>',
      default: '[]',
      description: 'Danh sách thông số phân vị (Min, Q1, Median, Q3, Max) cho biểu đồ hộp Boxplot.',
    },
    {
      name: 'value',
      type: 'input<number>',
      default: '75',
      description: 'Giá trị điểm đo lường cho Gauge / Radial.',
    },
    {
      name: 'max',
      type: 'input<number>',
      default: '100',
      description: 'Giá trị tối đa của thang đo Gauge / Radial.',
    },
    {
      name: 'headingLevel',
      type: 'input<1 | 2 | 3 | 4 | 5 | 6>',
      default: '4',
      description:
        'Bậc thẻ tiêu đề của `title`. Đặt đúng bậc theo cấu trúc trang để trình đọc màn hình đi đúng thứ tự.',
    },
    {
      name: 'height',
      type: 'input<number>',
      default: '260',
      description: 'Chiều cao vùng vẽ, tính bằng px.',
    },
    {
      name: 'showLegend',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiện chú giải các chuỗi dữ liệu.',
    },
    {
      name: 'showGrid',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiện lưới nền giúp đọc giá trị dễ hơn.',
    },
    {
      name: 'xAxisTitle',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn trục ngang. Bỏ trống thì không hiện.',
    },
    {
      name: 'yAxisTitle',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn trục dọc. Bỏ trống thì không hiện.',
    },
    {
      name: 'bare',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bỏ khung card, viền và đệm ngoài — dùng khi đặt biểu đồ trong card sẵn có.',
    },
    {
      name: 'expandable',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiện/ẩn nút phóng to biểu đồ ra hộp thoại toàn màn hình.',
    },
  ];

  readonly bareChartHtml = `<ol-chart
  type="bar"
  [categories]="categories"
  [series]="series"
  [height]="180"
  [bare]="true"
  [expandable]="false"
/>`;
}

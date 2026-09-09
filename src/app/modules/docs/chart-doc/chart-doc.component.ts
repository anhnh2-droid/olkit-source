import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ChartComponent,
  ChartSeries,
  ChartDataPoint,
  RadarIndicator,
  ScatterSeries,
  HeatmapData,
  BoxplotDataPoint,
  IconComponent,
} from '@edmicro/olkit';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-chart-doc',
  standalone: true,
  imports: [CommonModule, ChartComponent, IconComponent, DocApiTableComponent],
  templateUrl: './chart-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartDocComponent {
  // 1. LINE / SMOOTH AREA
  readonly lineCategories = ['Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12', 'Tháng 1', 'Tháng 2'];
  readonly lineSeries: ChartSeries[] = [
    { name: 'Toán học', data: [6.8, 7.2, 7.8, 8.4, 8.8, 9.2], color: '#2B4182' },
    { name: 'Vật lý', data: [6.0, 6.5, 7.2, 7.5, 8.0, 8.6], color: '#16A34A' },
    { name: 'Hoá học', data: [5.5, 6.2, 6.8, 7.4, 7.9, 8.5], color: '#ED589D', strokeDasharray: '4 4' },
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
      description: 'Danh sách nhãn trục hoành (X) hoặc trục tung (Y) cho biểu đồ Cột, Đường, Thanh ngang.',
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
      name: 'xAxisTitle',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề / nhãn định danh cho trục hoành (X-Axis).',
    },
    {
      name: 'yAxisTitle',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề / nhãn định danh cho trục tung (Y-Axis).',
    },
    {
      name: 'showLegend',
      type: 'input<boolean>',
      default: 'true',
      description: 'Bật/tắt thanh chú thích bảng màu các chuỗi dữ liệu.',
    },
    {
      name: 'showGrid',
      type: 'input<boolean>',
      default: 'true',
      description: 'Bật/tắt các đường gióng toạ độ đứt nét trên biểu đồ.',
    },
  ];
}


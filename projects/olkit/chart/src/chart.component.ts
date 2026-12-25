import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ChartType,
  ChartSeries,
  ChartDataPoint,
  RadarIndicator,
  ScatterSeries,
  HeatmapData,
  BoxplotDataPoint,
} from './chart.types';

@Component({
  selector: 'ol-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chart.component.html',
  styles: [
    `
      /* Vùng biểu đồ radar đậm lên khi rê chuột.
         KHÔNG dùng Tailwind được: fill-opacity là THUỘC TÍNH SVG, Tailwind
         không có tiện ích cho nó. Bản cũ viết hover:fill-opacity-40 — class
         đó không sinh luật CSS nào, đo trên Chrome ngày 2026-09-18 thấy
         fillOpacity đứng nguyên 0.25 khi hover, tức hiệu ứng CHƯA BAO GIỜ
         chạy. Guard check:class-vo-hieu nay bắt được lớp lỗi này.
         (Không dùng dấu backtick trong khối styles — nó đóng template literal
         sớm và lỗi hiện ở chỗ chẳng liên quan.) */
      .ol-radar-vung {
        transition: fill-opacity 300ms;
      }
      .ol-radar-vung:hover {
        fill-opacity: 0.4;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlChart {
  /** Chủng loại biểu đồ */
  readonly type = input<ChartType>('bar');
  /** Tiêu đề chính */
  readonly title = input<string>('');
  /**
   * Bậc thẻ tiêu đề (`<h1>`..`<h6>`). Mặc định **4** để giữ nguyên hành vi cũ.
   *
   * Trước đây `<h4>` bị khoá cứng, nên đặt component sau `<h2>` của trang là
   * nhảy bậc và nơi gọi không sửa được — đo DOM 10 trang docs ra 29 chỗ.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(4);

  /** Tiêu đề phụ / mô tả */
  readonly subtitle = input<string>('');
  /** Danh sách nhãn phân loại trục hoành */
  readonly categories = input<string[]>([]);
  /** Chuỗi dữ liệu số (Line, Bar, Stacked, Area, Radar) */
  readonly series = input<ChartSeries[]>([]);
  /** Dữ liệu phân đoạn (Pie, Donut, Rose) */
  readonly dataPoints = input<ChartDataPoint[]>([]);
  /** Chỉ số đa chiều (Radar) */
  readonly indicators = input<RadarIndicator[]>([]);
  /** Chuỗi dữ liệu phân tán (Scatter) */
  readonly scatterSeries = input<ScatterSeries[]>([]);
  /** Ma trận nhiệt độ dữ liệu (Heatmap) */
  readonly heatmapData = input<HeatmapData | null>(null);
  /** Dữ liệu biểu đồ hộp (Boxplot) */
  readonly boxplotData = input<BoxplotDataPoint[]>([]);
  /** Giá trị đo lường tiến độ (Gauge / Radial) */
  readonly value = input<number>(75);
  /** Giá trị tối đa (Gauge / Radial) */
  readonly max = input<number>(100);
  /** Chiều cao khung biểu đồ (px) */
  readonly height = input<number>(260);
  /** Hiển thị chú thích bảng màu (Legend) */
  readonly showLegend = input<boolean>(true);
  /** Hiển thị đường gióng toạ độ (Grid) */
  readonly showGrid = input<boolean>(true);
  /** Tiêu đề nhãn trục hoành (X-Axis) - ví dụ: "Thời gian", "Tháng", "Số phút" */
  readonly xAxisTitle = input<string>('');
  /** Tiêu đề nhãn trục tung (Y-Axis) - ví dụ: "Điểm số", "Số lượng (câu)", "Tỷ lệ (%)" */
  readonly yAxisTitle = input<string>('');
  /** Đơn vị hiển thị sau số liệu */
  readonly unit = input<string>('');
  /** Cho phép hiển thị nút phóng to/thu nhỏ trên góc biểu đồ */
  readonly expandable = input<boolean>(true);
  /** Bỏ khung card bọc ngoài (nền, viền, bóng, đệm) khi nhúng trong thẻ riêng */
  readonly bare = input<boolean>(false);

  /**
   * Bảng màu series mặc định — trỏ về primitive của design system thay vì
   * hardcode hex, nên đổi được theo theme/dark mode.
   * Ba màu đầu khớp đúng token Figma (bg-brand, bg-indigo, bg-pink); các màu
   * còn lại lấy bậc gần nhất trong thang primitive.
   */
  readonly defaultPalette = [
    'var(--color-brand-700)', // brand primary
    'var(--color-indigo-500)', // indigo
    'var(--color-sky-300)', // sky
    'var(--color-emerald-600)', // green
    'var(--color-pink-500)', // pink
    'var(--color-yellow-500)', // amber
    'var(--color-rose-500)', // red
    'var(--color-violet-500)', // violet
    'var(--color-cyan-500)', // cyan
  ];

  // Tooltip interactive state
  readonly activeTooltip = signal<{
    x: number;
    y: number;
    title: string;
    items: { label: string; value: string | number; color?: string }[];
  } | null>(null);

  // Filter / Toggle series visibility state (amCharts 4 feature)
  readonly hiddenItems = signal<Set<string>>(new Set());

  toggleLegendItem(name: string) {
    const next = new Set(this.hiddenItems());
    if (next.has(name)) {
      next.delete(name);
    } else {
      next.add(name);
    }
    this.hiddenItems.set(next);
  }

  isItemHidden(name: string): boolean {
    return this.hiddenItems().has(name);
  }

  // Zoom & Pan state for mobile/touch devices (amCharts 4 style)
  readonly zoomScale = signal<number>(1);
  readonly panX = signal<number>(0);
  readonly panY = signal<number>(0);
  private isPanning = false;
  private lastPanX = 0;
  private lastPanY = 0;

  readonly showZoomControls = computed(() => {
    if (!this.expandable()) return false;
    const chartType = this.type();
    // Hiển thị zoom controls cho tất cả biểu đồ có SVG plot area
    return (
      chartType === 'line' ||
      chartType === 'smooth-line' ||
      chartType === 'area' ||
      chartType === 'smooth-area' ||
      chartType === 'step-line' ||
      chartType === 'bar' ||
      chartType === 'stacked-bar' ||
      chartType === 'scatter' ||
      chartType === 'boxplot' ||
      chartType === 'radar' ||
      chartType === 'pie' ||
      chartType === 'donut' ||
      chartType === 'rose'
    );
  });

  readonly svgTransform = computed(() => {
    const scale = this.zoomScale();
    const x = this.panX();
    const y = this.panY();
    return `translate(${x}, ${y}) scale(${scale})`;
  });

  zoomIn() {
    const current = this.zoomScale();
    const newScale = Math.min(current + 0.3, 3);
    console.log('Zoom In:', current, '->', newScale);
    this.zoomScale.set(newScale);
  }

  zoomOut() {
    const current = this.zoomScale();
    const newScale = Math.max(current - 0.3, 1);
    console.log('Zoom Out:', current, '->', newScale);
    this.zoomScale.set(newScale);
    // Reset pan nếu zoom về 1
    if (newScale === 1) {
      this.panX.set(0);
      this.panY.set(0);
    }
  }

  resetZoom() {
    this.zoomScale.set(1);
    this.panX.set(0);
    this.panY.set(0);
  }

  onPanStart(event: MouseEvent | TouchEvent) {
    if (this.zoomScale() <= 1) return;
    this.isPanning = true;
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;
    this.lastPanX = clientX - this.panX();
    this.lastPanY = clientY - this.panY();
  }

  onPanMove(event: MouseEvent | TouchEvent) {
    if (!this.isPanning || this.zoomScale() <= 1) return;
    event.preventDefault();
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;
    this.panX.set(clientX - this.lastPanX);
    this.panY.set(clientY - this.lastPanY);
  }

  onPanEnd() {
    this.isPanning = false;
  }

  readonly seriesLegendList = computed(() => {
    return this.series().map((s, i) => ({
      name: s.name,
      color: s.color || this.defaultPalette[i % this.defaultPalette.length],
      hidden: this.hiddenItems().has(s.name),
    }));
  });

  readonly radarLegendList = computed(() => {
    return this.series().map((s, i) => ({
      name: s.name,
      color: s.color || this.defaultPalette[i % this.defaultPalette.length],
      hidden: this.hiddenItems().has(s.name),
    }));
  });

  readonly scatterLegendList = computed(() => {
    return this.scatterSeries().map((s, i) => ({
      name: s.name,
      color: s.color || this.defaultPalette[i % this.defaultPalette.length],
      hidden: this.hiddenItems().has(s.name),
    }));
  });

  // ---------- 1. LINE / AREA / COLUMN SCALING COMPUTED ----------
  readonly yAxisMin = computed(() => {
    const activeSeries = this.series().filter((s) => !this.hiddenItems().has(s.name));
    if (this.type() === 'diverging-bar') {
      const allVals = activeSeries.map((s) => s.data).reduce((a, b) => a.concat(b), []);
      const min = Math.min(...allVals, 0);
      return Math.floor(min / 10) * 10;
    }
    if (this.type() === 'boxplot') {
      const allMin = this.boxplotData().map((d) => d.min);
      return allMin.length ? Math.max(0, Math.floor(Math.min(...allMin) * 0.8)) : 0;
    }
    if (activeSeries.length > 0) {
      const allVals = activeSeries.map((s) => s.data).reduce((a, b) => a.concat(b), []);
      const min = Math.min(...allVals);
      return min < 0 ? Math.floor(min * 1.1) : 0;
    }
    return 0;
  });

  readonly yAxisMax = computed(() => {
    const activeSeries = this.series().filter((s) => !this.hiddenItems().has(s.name));
    if (this.type() === 'stacked-bar' || this.type() === 'stacked-horizontal-bar') {
      const catCount = this.categories().length;
      let maxStack = 0;
      for (let i = 0; i < catCount; i++) {
        const sum = activeSeries.reduce((acc, s) => acc + (s.data[i] || 0), 0);
        if (sum > maxStack) maxStack = sum;
      }
      return maxStack > 0 ? Math.ceil(maxStack * 1.15) : 100;
    }
    if (this.type() === 'boxplot') {
      const allMax = this.boxplotData().map((d) => d.max);
      return allMax.length ? Math.ceil(Math.max(...allMax) * 1.1) : 10;
    }
    if (activeSeries.length > 0) {
      const allVals = activeSeries.map((s) => s.data).reduce((a, b) => a.concat(b), []);
      const max = Math.max(...allVals, 10);
      return Math.ceil(max * 1.15);
    }
    if (this.dataPoints().length > 0) {
      const activePoints = this.dataPoints().filter((d) => !this.hiddenItems().has(d.label));
      const max = Math.max(...activePoints.map((d) => d.value), 10);
      return Math.ceil(max * 1.15);
    }
    return 100;
  });

  readonly yGridSteps = computed(() => {
    const min = this.yAxisMin();
    const max = this.yAxisMax();
    const steps = 4;
    const result: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const val = min + ((max - min) / steps) * i;
      result.push(Math.round(val * 10) / 10);
    }
    return result;
  });

  // SVG coordinate dimensions for Line/Area/Column
  readonly svgWidth = 560;
  readonly svgHeight = 230;
  readonly padding = { top: 28, right: 65, bottom: 44, left: 45 };

  readonly innerWidth = computed(() => this.svgWidth - this.padding.left - this.padding.right);
  readonly innerHeight = computed(() => this.svgHeight - this.padding.top - this.padding.bottom);

  // Line & Area Paths calculation
  readonly linePaths = computed(() => {
    const cats = this.categories();
    const count = cats.length;
    const visibleSeries = this.series().filter((s) => !this.hiddenItems().has(s.name));
    if (count === 0 || visibleSeries.length === 0) return [];

    const min = this.yAxisMin();
    const max = this.yAxisMax();
    const range = max - min || 1;
    const dx = count > 1 ? this.innerWidth() / (count - 1) : this.innerWidth() / 2;

    return visibleSeries.map((s) => {
      const sIdx = this.series().findIndex((orig) => orig.name === s.name);
      const points = s.data.map((val, i) => {
        const x = this.padding.left + (count > 1 ? i * dx : this.innerWidth() / 2);
        const y =
          this.padding.top + this.innerHeight() - ((val - min) / range) * this.innerHeight();
        return { x, y, value: val, category: cats[i] || `Mục ${i + 1}` };
      });

      const color = s.color || this.defaultPalette[sIdx % this.defaultPalette.length];
      const type = this.type();

      // Path generator
      let linePathD = '';
      let areaPathD = '';

      if (type === 'step-line') {
        linePathD = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
          const prev = points[i - 1];
          const curr = points[i];
          const midX = (prev.x + curr.x) / 2;
          linePathD += ` H ${midX} V ${curr.y} H ${curr.x}`;
        }
      } else if (type === 'smooth-line' || type === 'smooth-area') {
        linePathD = this.getSmoothSvgPath(points);
      } else {
        linePathD = points.reduce(
          (acc, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`),
          '',
        );
      }

      // Generate closed area path
      const bottomY = this.padding.top + this.innerHeight();
      if (type === 'area' || type === 'smooth-area') {
        const first = points[0];
        const last = points[points.length - 1];
        areaPathD = `${linePathD} L ${last.x} ${bottomY} L ${first.x} ${bottomY} Z`;
      }

      return {
        name: s.name,
        color,
        strokeWidth: s.strokeWidth || 2.5,
        strokeDasharray: s.strokeDasharray,
        linePathD,
        areaPathD,
        points,
      };
    });
  });

  private getSmoothSvgPath(points: { x: number; y: number }[]): string {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? i : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return path;
  }

  // ---------- 1.5 VERTICAL COLUMN & STACKED BAR COMPUTED ----------
  readonly columnsComputed = computed(() => {
    const cats = this.categories();
    const visibleSeries = this.series().filter((s) => !this.hiddenItems().has(s.name));
    if (cats.length === 0 || visibleSeries.length === 0) return { categories: [], bars: [] };

    const catCount = cats.length;
    const seriesCount = visibleSeries.length;
    const catWidth = this.innerWidth() / catCount;
    const min = this.yAxisMin();
    const max = this.yAxisMax();
    const range = max - min || 1;

    // Width of group of bars in 1 category
    const groupWidth = Math.min(catWidth * 0.75, seriesCount * 22);
    const barWidth = Math.max(4, (groupWidth - (seriesCount - 1) * 3) / seriesCount);

    const categoriesList = cats.map((cat, i) => {
      const centerX = this.padding.left + i * catWidth + catWidth / 2;
      const displayLabel = cat.length > 12 ? cat.slice(0, 10) + '...' : cat;
      return { label: cat, displayLabel, centerX };
    });

    const bars: {
      categoryIndex: number;
      seriesIndex: number;
      name: string;
      value: number;
      x: number;
      y: number;
      width: number;
      height: number;
      color: string;
    }[] = [];

    cats.forEach((cat, i) => {
      const groupStartX = this.padding.left + i * catWidth + (catWidth - groupWidth) / 2;
      visibleSeries.forEach((s, vIdx) => {
        const sIdx = this.series().findIndex((orig) => orig.name === s.name);
        const val = s.data[i] || 0;
        const barHeight = Math.max(0, ((val - min) / range) * this.innerHeight());
        const x = groupStartX + vIdx * (barWidth + 3);
        const y = this.padding.top + this.innerHeight() - barHeight;
        const color = s.color || this.defaultPalette[sIdx % this.defaultPalette.length];
        bars.push({
          categoryIndex: i,
          seriesIndex: sIdx,
          name: s.name,
          value: val,
          x,
          y,
          width: barWidth,
          height: barHeight,
          color,
        });
      });
    });

    return { categories: categoriesList, bars };
  });

  readonly stackedColumnsComputed = computed(() => {
    const cats = this.categories();
    const visibleSeries = this.series().filter((s) => !this.hiddenItems().has(s.name));
    if (cats.length === 0 || visibleSeries.length === 0) return { categories: [], segments: [] };

    const catCount = cats.length;
    const catWidth = this.innerWidth() / catCount;
    const barWidth = Math.min(catWidth * 0.5, 26);
    const min = this.yAxisMin();
    const max = this.yAxisMax();
    const range = max - min || 1;

    const categoriesList = cats.map((cat, i) => {
      const centerX = this.padding.left + i * catWidth + catWidth / 2;
      const displayLabel = cat.length > 12 ? cat.slice(0, 10) + '...' : cat;
      return { label: cat, displayLabel, centerX };
    });

    const segments: {
      categoryIndex: number;
      seriesIndex: number;
      name: string;
      value: number;
      x: number;
      y: number;
      width: number;
      height: number;
      color: string;
    }[] = [];

    cats.forEach((cat, i) => {
      const x = this.padding.left + i * catWidth + (catWidth - barWidth) / 2;
      let currentY = this.padding.top + this.innerHeight();

      visibleSeries.forEach((s) => {
        const sIdx = this.series().findIndex((orig) => orig.name === s.name);
        const val = s.data[i] || 0;
        const segHeight = (val / range) * this.innerHeight();
        const y = currentY - segHeight;
        currentY -= segHeight;
        const color = s.color || this.defaultPalette[sIdx % this.defaultPalette.length];
        segments.push({
          categoryIndex: i,
          seriesIndex: sIdx,
          name: s.name,
          value: val,
          x,
          y,
          width: barWidth,
          height: segHeight,
          color,
        });
      });
    });

    return { categories: categoriesList, segments };
  });

  // ---------- 2. PIE / DONUT / ROSE COMPUTED ----------
  readonly totalDonutValue = computed(() => {
    return this.dataPoints().reduce((acc, curr) => acc + curr.value, 0) || 1;
  });

  readonly donutSegments = computed(() => {
    const total = this.totalDonutValue();
    let accumulatedAngle = 0;
    const circumference = 2 * Math.PI * 45; // r=45 -> ~282.74

    return this.dataPoints().map((point, index) => {
      const percentage = point.value / total;
      const strokeDasharray = `${percentage * circumference} ${circumference}`;
      const strokeDashoffset = -accumulatedAngle * circumference;
      accumulatedAngle += percentage;
      const color = point.color || this.defaultPalette[index % this.defaultPalette.length];

      return {
        label: point.label,
        value: point.value,
        percentage: Math.round(percentage * 100),
        color,
        strokeDasharray,
        strokeDashoffset,
      };
    });
  });

  // Pie & Rose (Nightingale) SVG path slices
  readonly pieSlices = computed(() => {
    const total = this.totalDonutValue();
    const data = this.dataPoints().filter((d) => !this.hiddenItems().has(d.label));
    if (data.length === 0) return [];

    const isRose = this.type() === 'rose';
    const maxVal = Math.max(...data.map((d) => d.value), 1);
    const cx = 100;
    const cy = 100;
    let startAngle = -Math.PI / 2; // Start from 12 o'clock

    return data.map((d) => {
      const origIdx = this.dataPoints().findIndex((orig) => orig.label === d.label);
      const sliceAngle = (d.value / total) * (2 * Math.PI);
      const endAngle = startAngle + sliceAngle;
      const r = isRose ? 30 + (d.value / maxVal) * 55 : 75; // dynamic radius for rose

      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArcFlag = sliceAngle > Math.PI ? 1 : 0;

      const pathD = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
      startAngle = endAngle;

      const color = d.color || this.defaultPalette[origIdx % this.defaultPalette.length];
      const percentage = Math.round((d.value / total) * 100);

      return {
        label: d.label,
        value: d.value,
        percentage,
        color,
        pathD,
      };
    });
  });

  readonly pieBreakdownItems = computed(() => {
    const total = this.totalDonutValue();
    return this.dataPoints().map((point, index) => {
      const percentage = Math.round((point.value / total) * 100);
      const color = point.color || this.defaultPalette[index % this.defaultPalette.length];
      return {
        label: point.label,
        value: point.value,
        percentage,
        color,
        hidden: this.hiddenItems().has(point.label),
      };
    });
  });

  // ---------- 3. GAUGE / RADIAL COMPUTED ----------
  readonly gaugePercentage = computed(() => {
    return Math.min(100, Math.max(0, Math.round((this.value() / this.max()) * 100)));
  });

  readonly gaugeOffset = computed(() => {
    const circumference = Math.PI * 45; // half circle ~ 141.37
    return circumference * (1 - this.gaugePercentage() / 100);
  });

  readonly radialOffset = computed(() => {
    const circumference = 2 * Math.PI * 45; // full circle ~ 282.74
    return circumference * (1 - this.gaugePercentage() / 100);
  });

  // ---------- 4. RADAR CHART COMPUTED ----------
  readonly radarIndicatorsList = computed(() => {
    if (this.indicators().length > 0) return this.indicators();
    if (this.categories().length > 0) {
      return this.categories().map((c) => ({ name: c, max: 100 }));
    }
    return [
      { name: 'Toán', max: 100 },
      { name: 'Lý', max: 100 },
      { name: 'Hoá', max: 100 },
      { name: 'Sinh', max: 100 },
      { name: 'Anh', max: 100 },
      { name: 'Văn', max: 100 },
    ];
  });

  readonly radarGridRings = computed(() => {
    const cx = 150;
    const cy = 150;
    const rings = [0.25, 0.5, 0.75, 1.0];
    const total = this.radarIndicatorsList().length;
    const maxR = 100;

    return rings.map((ratio) => {
      const r = maxR * ratio;
      const points = this.radarIndicatorsList().map((_, i) => {
        const angle = -Math.PI / 2 + (i / total) * (2 * Math.PI);
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        return `${x},${y}`;
      });
      return points.join(' ');
    });
  });

  readonly radarAxes = computed(() => {
    const cx = 150;
    const cy = 150;
    const maxR = 100;
    const indicators = this.radarIndicatorsList();
    const total = indicators.length;

    return indicators.map((ind, i) => {
      const angle = -Math.PI / 2 + (i / total) * (2 * Math.PI);
      const x2 = cx + maxR * Math.cos(angle);
      const y2 = cy + maxR * Math.sin(angle);
      const labelX = cx + (maxR + 18) * Math.cos(angle);
      const labelY = cy + (maxR + 18) * Math.sin(angle) + 4;

      return {
        name: ind.name,
        x1: cx,
        y1: cy,
        x2,
        y2,
        labelX,
        labelY,
        anchor: Math.abs(Math.cos(angle)) < 0.2 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end',
      };
    });
  });

  readonly radarSeriesPolygons = computed(() => {
    const cx = 150;
    const cy = 150;
    const maxR = 100;
    const indicators = this.radarIndicatorsList();
    const total = indicators.length;
    const visibleSeries = this.series().filter((s) => !this.hiddenItems().has(s.name));

    return visibleSeries.map((s) => {
      const sIdx = this.series().findIndex((orig) => orig.name === s.name);
      const pointsArr = indicators.map((ind, i) => {
        const val = s.data[i] || 0;
        const maxVal = ind.max || 100;
        const ratio = Math.min(1, Math.max(0, val / maxVal));
        const r = maxR * ratio;
        const angle = -Math.PI / 2 + (i / total) * (2 * Math.PI);
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        return { x, y, value: val, name: ind.name };
      });

      const polygonStr = pointsArr.map((p) => `${p.x},${p.y}`).join(' ');
      const color = s.color || this.defaultPalette[sIdx % this.defaultPalette.length];

      return {
        name: s.name,
        color,
        points: pointsArr,
        polygonStr,
      };
    });
  });

  // ---------- 5. SCATTER PLOT COMPUTED ----------
  readonly scatterDataComputed = computed(() => {
    const visibleSeries = this.scatterSeries().filter((s) => !this.hiddenItems().has(s.name));
    if (visibleSeries.length === 0)
      return { seriesList: [], xMin: 0, xMax: 100, yMin: 0, yMax: 10, xTicks: [], yTicks: [] };

    const allPoints = visibleSeries.map((s) => s.data).reduce((a, b) => a.concat(b), []);
    const xMin = 0;
    const rawXMax = Math.max(...allPoints.map((p) => p.x), 10);
    const xMax = Math.ceil((rawXMax * 1.1) / 10) * 10 || 100;
    const yMin = 0;
    const rawYMax = Math.max(...allPoints.map((p) => p.y), 10);
    const yMax = Math.ceil((rawYMax * 1.1) / 2) * 2 || 10;

    const seriesList = visibleSeries.map((s) => {
      const sIdx = this.scatterSeries().findIndex((orig) => orig.name === s.name);
      const color = s.color || this.defaultPalette[sIdx % this.defaultPalette.length];
      const points = s.data.map((p) => {
        const cx = this.padding.left + (p.x / xMax) * this.innerWidth();
        const cy = this.padding.top + this.innerHeight() - (p.y / yMax) * this.innerHeight();
        return {
          ...p,
          cx,
          cy,
          r: p.size || 6,
          color: p.color || color,
        };
      });
      return { name: s.name, color, points };
    });

    const steps = 4;
    const yTicks: { val: number; y: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      const val = Math.round((yMin + (yMax - yMin) * ratio) * 10) / 10;
      const y = this.padding.top + this.innerHeight() - ratio * this.innerHeight();
      yTicks.push({ val, y });
    }

    const xTicks: { val: number; x: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      const val = Math.round((xMin + (xMax - xMin) * ratio) * 10) / 10;
      const x = this.padding.left + ratio * this.innerWidth();
      xTicks.push({ val, x });
    }

    return { seriesList, xMin, xMax, yMin, yMax, xTicks, yTicks };
  });

  // ---------- 6. HEATMAP COMPUTED ----------
  readonly heatmapComputed = computed(() => {
    const hm = this.heatmapData();
    if (!hm) return null;

    const flat = hm.matrix.reduce((a, b) => a.concat(b), []);
    const min = hm.min ?? Math.min(...flat, 0);
    const max = hm.max ?? Math.max(...flat, 100);
    const range = max - min || 1;

    return {
      xLabels: hm.xLabels,
      yLabels: hm.yLabels,
      unit: hm.unit || '',
      cells: hm.matrix
        .map((row, rIdx) =>
          row.map((val, cIdx) => {
            const ratio = Math.min(1, Math.max(0, (val - min) / range));
            return {
              row: rIdx,
              col: cIdx,
              yLabel: hm.yLabels[rIdx],
              xLabel: hm.xLabels[cIdx],
              value: val,
              ratio,
              opacity: 0.15 + ratio * 0.85,
            };
          }),
        )
        .reduce((a, b) => a.concat(b), []),
    };
  });

  // ---------- 7. BOXPLOT COMPUTED ----------
  readonly boxplotComputed = computed(() => {
    const data = this.boxplotData();
    if (data.length === 0) return [];

    const min = this.yAxisMin();
    const max = this.yAxisMax();
    const range = max - min || 1;
    const count = data.length;
    const colWidth = this.innerWidth() / count;

    return data.map((d, i) => {
      const centerX = this.padding.left + i * colWidth + colWidth / 2;
      const boxWidth = Math.min(36, colWidth * 0.6);

      const getY = (v: number) =>
        this.padding.top + this.innerHeight() - ((v - min) / range) * this.innerHeight();

      const yMin = getY(d.min);
      const yQ1 = getY(d.q1);
      const yMedian = getY(d.median);
      const yQ3 = getY(d.q3);
      const yMax = getY(d.max);

      const color = d.color || this.defaultPalette[i % this.defaultPalette.length];

      return {
        label: d.label,
        color,
        centerX,
        boxX: centerX - boxWidth / 2,
        boxWidth,
        yMin,
        yQ1,
        yMedian,
        yQ3,
        yMax,
        raw: d,
      };
    });
  });

  // ---------- 8. HORIZONTAL BAR / DIVERGING COMPUTED ----------
  readonly horizontalBarsComputed = computed(() => {
    const cats = this.categories();
    const series = this.series();
    if (cats.length === 0 || series.length === 0) return [];

    const isStacked = this.type() === 'stacked-horizontal-bar';
    const isDiverging = this.type() === 'diverging-bar';
    const maxVal = this.yAxisMax();
    const minVal = isDiverging ? this.yAxisMin() : 0;
    const range = maxVal - minVal || 1;

    return cats.map((cat, cIdx) => {
      if (isStacked) {
        const total = series.reduce((sum, s) => sum + (s.data[cIdx] || 0), 0);
        let accumulated = 0;
        const segments = series.map((s, sIdx) => {
          const val = s.data[cIdx] || 0;
          const widthPct = (val / maxVal) * 100;
          const leftPct = (accumulated / maxVal) * 100;
          accumulated += val;
          const color = s.color || this.defaultPalette[sIdx % this.defaultPalette.length];
          return { name: s.name, value: val, widthPct, leftPct, color };
        });
        return { category: cat, total, segments, isStacked: true };
      }

      if (isDiverging) {
        const zeroPct = (Math.abs(minVal) / range) * 100;
        const items = series.map((s, sIdx) => {
          const val = s.data[cIdx] || 0;
          const color = val >= 0 ? s.color || 'var(--color-emerald-600)' : 'var(--color-rose-600)';
          const widthPct = (Math.abs(val) / range) * 100;
          const leftPct = val >= 0 ? zeroPct : zeroPct - widthPct;
          return { name: s.name, value: val, widthPct, leftPct, color };
        });
        return { category: cat, items, zeroPct, isDiverging: true };
      }

      const items = series.map((s, sIdx) => {
        const val = s.data[cIdx] || 0;
        const widthPct = (val / maxVal) * 100;
        const color = s.color || this.defaultPalette[sIdx % this.defaultPalette.length];
        return { name: s.name, value: val, widthPct, color };
      });
      return { category: cat, items, isGrouped: true };
    });
  });
}

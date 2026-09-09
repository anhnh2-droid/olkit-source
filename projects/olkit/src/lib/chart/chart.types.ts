export type ChartType =
  | 'line'
  | 'smooth-line'
  | 'area'
  | 'smooth-area'
  | 'step-line'
  | 'bar'
  | 'stacked-bar'
  | 'horizontal-bar'
  | 'stacked-horizontal-bar'
  | 'diverging-bar'
  | 'pie'
  | 'donut'
  | 'rose'
  | 'radar'
  | 'gauge'
  | 'radial'
  | 'scatter'
  | 'heatmap'
  | 'boxplot';

/** Cấu hình chuỗi dữ liệu (Dành cho Line, Bar, Stacked Bar, Area, Radar) */
export interface ChartSeries {
  /** Tên chuỗi hiển thị trên Legend và Tooltip */
  name: string;
  /** Mảng giá trị tương ứng từng danh mục (categories) */
  data: number[];
  /** Màu sắc đặc trưng cho chuỗi (mã HEX, HSL hoặc tên biến CSS) */
  color?: string;
  /** Độ dày nét vẽ cho biểu đồ đường (mặc định 2.5) */
  strokeWidth?: number;
  /** Nét đứt (ví dụ: '4 4') */
  strokeDasharray?: string;
}

/** Cấu hình phân đoạn điểm dữ liệu (Dành cho Pie, Donut, Rose, Gauge) */
export interface ChartDataPoint {
  /** Nhãn mô tả phân đoạn */
  label: string;
  /** Giá trị số của phân đoạn */
  value: number;
  /** Màu sắc phân đoạn (nếu không cung cấp sẽ lấy theo bảng màu mặc định) */
  color?: string;
  /** Chú thích bổ sung hiển thị trên tooltip hoặc legend */
  subLabel?: string;
}

/** Cấu hình trục đánh giá đa chiều cho biểu đồ Radar */
export interface RadarIndicator {
  /** Tên tiêu chí đánh giá (ví dụ: 'Tư duy logic', 'Tính toán nhanh') */
  name: string;
  /** Giá trị tối đa của thang điểm (mặc định: 100) */
  max?: number;
}

/** Điểm dữ liệu toạ độ cho biểu đồ phân tán Scatter */
export interface ScatterDataPoint {
  /** Toạ độ trục hoành (X) */
  x: number;
  /** Toạ độ trục tung (Y) */
  y: number;
  /** Kích thước điểm tròn (mặc định 6) */
  size?: number;
  /** Nhãn tên của đối tượng dữ liệu */
  label?: string;
  /** Màu sắc riêng của điểm */
  color?: string;
}

/** Chuỗi dữ liệu phân tán */
export interface ScatterSeries {
  /** Tên nhóm phân tán */
  name: string;
  /** Danh sách các điểm toạ độ */
  data: ScatterDataPoint[];
  /** Màu mặc định của nhóm */
  color?: string;
}

/** Dữ liệu bản đồ nhiệt Heatmap theo ma trận 2 chiều */
export interface HeatmapData {
  /** Danh sách nhãn cột (Trục X: ví dụ thứ trong tuần T2 -> CN) */
  xLabels: string[];
  /** Danh sách nhãn hàng (Trục Y: ví dụ khung giờ 08:00, 12:00, 18:00...) */
  yLabels: string[];
  /** Ma trận giá trị [hàng][cột] tương ứng yLabels x xLabels */
  matrix: number[][];
  /** Giá trị nhỏ nhất thang đo nhiệt (mặc định: 0) */
  min?: number;
  /** Giá trị lớn nhất thang đo nhiệt (mặc định: tự động tính) */
  max?: number;
  /** Đơn vị đo hiển thị khi hover tooltip (ví dụ: 'lượt', 'câu', 'phút') */
  unit?: string;
}

/** Điểm dữ liệu biểu đồ hộp Boxplot (Thống kê phân vị điểm số) */
export interface BoxplotDataPoint {
  /** Nhãn nhóm (ví dụ: 'Lớp 12A1', 'Đề số 01') */
  label: string;
  /** Giá trị nhỏ nhất */
  min: number;
  /** Tứ phân vị thứ nhất (Q1 - 25%) */
  q1: number;
  /** Trung vị (Median - 50%) */
  median: number;
  /** Tứ phân vị thứ ba (Q3 - 75%) */
  q3: number;
  /** Giá trị lớn nhất */
  max: number;
  /** Các điểm ngoại lai (nếu có) */
  outliers?: number[];
  /** Màu sắc biểu diễn hộp */
  color?: string;
}


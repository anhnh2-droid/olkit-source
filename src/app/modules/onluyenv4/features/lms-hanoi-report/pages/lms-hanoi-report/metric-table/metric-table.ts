import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlTable, OlTableRow } from '@edmicro/olkit/table';
import { LMS_METRIC_GROUPS } from '../../../../../shared/models/lms-hanoi-report.types';
import type {
  LmsBadge,
  LmsMetric,
  LmsMetricGroupId,
} from '../../../../../shared/models/lms-hanoi-report.types';
import { metricBadge, metricValueText } from '../../../../../shared/utils/lms-hanoi-report-format';

/** Một dòng bảng, đã tính sẵn mọi chuỗi. */
interface MetricRow {
  id: string;
  label: string;
  description: string;
  note: string;
  /** Cột *Dữ liệu* — một badge, kiểu giá trị nào cũng vậy. */
  badge: LmsBadge;
  /** Chuỗi đầy đủ KÈM đơn vị, cho trình đọc màn hình. */
  valueText: string;
}

/** Một nhóm kèm các dòng của nó — mỗi nhóm một hàng tiêu đề trong thân bảng. */
interface MetricSection {
  id: LmsMetricGroupId;
  label: string;
  rows: MetricRow[];
}

/**
 * Bảng 23 chỉ số của màn Trục LMS Hà Nội —
 * `docs/pages/lms-hanoi-report.md` mục 4.
 *
 * Bốn cột **Tên chỉ số · Diễn giải · Dữ liệu · Ghi chú**, 23 dòng chia 7 nhóm,
 * **không phân trang**: số dòng cố định, phân trang sẽ cắt nhóm làm đôi.
 *
 * ## Cột Dữ liệu: 23 ô, 23 badge
 *
 * Bản đầu cột này trộn badge, thanh `ol-progress` và chữ kèm đơn vị — sáu
 * kiểu giá trị ra sáu kiểu ô, nhìn dọc xuống 23 dòng không dò được. Bản sau
 * rút về con số trần, nhưng hai dòng cờ vẫn phải là badge nên cột còn hai
 * hình dạng. Nay (2026-11-12) **mọi ô đều là `ol-badge`**: một hình dạng duy
 * nhất, không còn chỗ nào gãy nhịp.
 *
 * Nội dung bên trong badge vẫn là MỘT con số — mẫu số, đơn vị và phút lẻ bỏ
 * khỏi màn nhưng còn nguyên ở `aria-label`. Ô vẫn canh phải và `tabular-nums`
 * đặt ở `<td>` để chữ số trong badge thẳng cột khi dò dọc.
 *
 * ## Vì sao ngưỡng theo khối chứ không theo cửa sổ
 *
 * Bốn cột cần ≈ 680px. Ở cửa sổ 768px khung app đã hiện menu trái nên cột nội
 * dung chỉ còn ~434–690px — lấy `md:` của cửa sổ làm ngưỡng thì bảng vỡ đúng
 * lúc máy tính bảng vừa đủ rộng. Dưới `@[680px]` bảng rút về HAI cột: *Diễn
 * giải* và *Ghi chú* xếp xuống dưới tên chỉ số trong ô đầu.
 */
@Component({
  selector: 'app-metric-table',
  standalone: true,
  imports: [OlBadge, OlTable, OlTableRow],
  templateUrl: './metric-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MetricTable {
  readonly metrics = input.required<LmsMetric[]>();

  /**
   * Gom theo `LMS_METRIC_GROUPS` chứ không theo thứ tự gặp trong mảng: thứ tự
   * nhóm là thứ tự hiện trên bảng, và nhóm rỗng thì biến mất thay vì để lại
   * một hàng tiêu đề trống.
   */
  protected readonly sections = computed<MetricSection[]>(() => {
    const metrics = this.metrics();
    return LMS_METRIC_GROUPS.map((group) => ({
      id: group.id,
      label: group.label,
      rows: metrics
        .filter((m) => m.group === group.id)
        .map((m) => ({
          id: m.id,
          label: m.label,
          description: m.description,
          // Ghi chú chỉ lấy từ JSON; mẫu hiện để trống hết nên cột này trắng
          note: m.note ?? '',
          badge: metricBadge(m.value),
          valueText: metricValueText(m.value),
        })),
    })).filter((section) => section.rows.length > 0);
  });
}

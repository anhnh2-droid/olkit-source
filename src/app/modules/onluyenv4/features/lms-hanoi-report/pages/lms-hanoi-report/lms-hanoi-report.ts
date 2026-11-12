import { ChangeDetectionStrategy, Component } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_refresh_linear } from '@edmicro/olkit-icons/solar';
import { buildLmsReport } from '../../../../core/data/lms-hanoi-report-builder';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { PageState } from '../../../../shared/components/page-state/page-state';
import {
  formatSnapshotTime,
  isLmsConnected,
} from '../../../../shared/utils/lms-hanoi-report-format';
import { MetricTable } from './metric-table/metric-table';

/**
 * Trục LMS Hà Nội — `/onluyenv4/lms-hanoi-report`, vai Quản trị trường.
 *
 * Tài liệu màn: `docs/pages/lms-hanoi-report.md`.
 *
 * Bảng 23 chỉ số mà RIÊNG trường đang đăng nhập đẩy lên Trục — mỗi dòng một
 * chỉ số, không phải một trường. Bốn cột **Tên chỉ số · Diễn giải · Dữ liệu ·
 * Ghi chú**.
 *
 * ## Một ảnh chụp, không phải số liệu thời gian thực
 *
 * Trục chụp 23 chỉ số tại một thời điểm rồi đẩy sang. Màn hiện đúng ảnh đó,
 * nên **mốc cập nhật phải nằm ngay trên bảng**: con số không kèm mốc thời gian
 * thì người xem mặc định là "bây giờ", và sẽ đi hỏi tại sao số trên màn khác
 * số họ vừa đếm tay.
 *
 * Dải cập nhật hiện **mốc tuyệt đối có GIỜ** (`Cập nhật 18:31 · 11/11/2026`):
 * Trục chụp mỗi giờ nên chỉ ghi ngày là không biết đang xem ảnh nào.
 *
 * `snapshot.windowDays` và `snapshot.everyMinutes` vẫn về từ tầng dữ liệu
 * nhưng **không hiện trên màn** — người dùng bỏ hàng phụ ngày 2026-11-11. Hệ
 * quả còn nợ: 14/23 diễn giải nói "trong kỳ" mà màn không nói kỳ là bao lâu
 * (xem `docs/pages/lms-hanoi-report.md` mục 6).
 *
 * ## Không signal
 *
 * Dữ liệu đọc JSON đồng bộ và màn không có gì đổi được sau khi dựng, nên tính
 * MỘT lần lúc khởi tạo. Không `signal()`/`computed()` cho có.
 */
@Component({
  selector: 'app-lms-hanoi-report',
  standalone: true,
  imports: [OlBadge, OlIcon, PageHeader, PageState, MetricTable],
  templateUrl: './lms-hanoi-report.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ solar_refresh_linear })],
})
export class LmsHanoiReport {
  private readonly report = buildLmsReport();

  protected readonly school = this.report.school;

  protected readonly metrics = this.report.metrics;

  /** Chưa kết nối Trục thì cả bảng thay bằng `app-page-state`. */
  protected readonly connected = isLmsConnected(this.metrics);

  /** "14:32 · 11/11/2026" — mốc tuyệt đối, đối chiếu được với báo cáo khác. */
  protected readonly snapshotAt = formatSnapshotTime(this.report.snapshot.takenAtEpochSec);
}

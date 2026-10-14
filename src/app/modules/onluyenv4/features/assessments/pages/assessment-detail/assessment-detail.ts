import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { OlButton, OlButtonGroup } from '@edmicro/olkit';
import { OlIcon } from '@edmicro/olkit-icons';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { HeaderActionsDirective } from '../../../../shared/directives/header-actions.directive';
import { answerBreakdown, assessmentStudents } from '../../../../core/data/assessments-data';
import { AssessmentStore } from '../../../../core/services/assessment.store';
import { DialogService } from '../../../../core/services/dialog.service';
import { NotifyService } from '../../../../core/services/notify.service';
import { ASSESSMENT_ICON_NAMES } from '../../../../shared/models/assessment.icons';
import { formatDurationShort, formatTimeFirst } from '../../../../shared/utils/assessment-format';
import { ExtendModal } from '../../components/extend-modal/extend-modal';
import { ResultCharts } from './result-charts/result-charts';
import { StudentResults } from './student-results/student-results';

/**
 * Quản lý bài — `/onluyenv4/assessments/:taskId`, Figma `347:4911`. Mở từ
 * "Báo cáo" / "Chấm bài" trên thẻ kanban và menu Tác vụ của dạng bảng.
 *
 * Thẻ "Thông tin bài kiểm tra" (Figma `801:13406`, người dùng 2026-10-14): tên
 * bài + hàng ô Lớp · Loại đề · Thời gian làm bài · Bắt đầu · Hạn nộp, cuối hàng
 * là nút Gia hạn · Cập nhật điểm · Nhắc HS chưa làm · Xoá (cùng trong thẻ).
 * "Trợ lý AI" nằm trên header thay chip chuỗi ngày (`appHeaderActions`). Khối dưới: nhóm nút Báo cáo (đang xem) · Xem câu
 * hỏi · Làm thử, bảng học sinh và ba biểu đồ.
 *
 * Bài lấy từ `AssessmentStore` → gia hạn ở đây thì kanban / bảng cũng đổi.
 * Id lạ → trạng thái rỗng. Các nút chưa có màn đích báo "đang xây dựng".
 */
@Component({
  selector: 'app-assessment-detail',
  standalone: true,
  imports: [
    ExtendModal,
    HeaderActionsDirective,
    OlButton,
    OlButtonGroup,
    OlIcon,
    PageState,
    ResultCharts,
    StudentResults,
  ],
  templateUrl: './assessment-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssessmentDetail {
  private readonly store = inject(AssessmentStore);
  private readonly notify = inject(NotifyService);
  private readonly dialog = inject(DialogService);

  private readonly taskId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('taskId') ?? '')),
    { initialValue: '' },
  );

  readonly ref = computed(() => this.store.find(this.taskId()));
  readonly students = computed(() => {
    const r = this.ref();
    return r ? assessmentStudents(r.task) : [];
  });
  readonly breakdown = computed(() => {
    const r = this.ref();
    return r ? answerBreakdown(r.task) : null;
  });
  readonly notSubmitted = computed(() => this.students().filter((s) => !s.submitted).length);

  readonly icons = ASSESSMENT_ICON_NAMES;

  /** Hàng ô thông tin của thẻ "Thông tin bài kiểm tra" (Figma `801:13411`). */
  readonly infoFields = computed(() => {
    const r = this.ref();
    if (!r) return [];
    return [
      { label: 'Lớp', value: r.klass.name },
      { label: 'Loại đề', value: r.task.sourceLabel },
      { label: 'Thời gian làm bài', value: formatDurationShort(r.task.durationMinutes) },
      { label: 'Bắt đầu', value: formatTimeFirst(r.task.assignedAt) },
      { label: 'Hạn nộp', value: formatTimeFirst(r.task.dueAt) },
    ];
  });

  readonly extendOpen = signal(false);

  aiAssistant(): void {
    this.notify.info('Trợ lý AI cho bài tập đang xây dựng.');
  }

  refreshScores(): void {
    this.notify.success('Đã cập nhật điểm mới nhất.');
  }

  remind(): void {
    const n = this.notSubmitted();
    if (!n) {
      this.notify.info('Cả lớp đã nộp bài, không còn ai để nhắc.');
      return;
    }
    this.notify.success(`Đã gửi nhắc nhở tới ${n} học sinh chưa làm.`);
  }

  async remove(): Promise<void> {
    const r = this.ref();
    if (!r) return;
    const ok = await this.dialog.confirm({
      heading: 'Xoá bài tập?',
      description: `"${r.task.title}" của lớp ${r.klass.name} sẽ bị xoá cùng toàn bộ bài làm của học sinh.`,
      confirmText: 'Xoá bài',
    });
    if (ok) this.notify.info('Bản mẫu chưa nối xoá bài tập.');
  }

  comingSoon(what: string): void {
    this.notify.info(`${what} đang xây dựng.`);
  }
}

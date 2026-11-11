import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { OlButton, OlDatepicker, OlModal, OlSelect, OlTimepicker, OlToggle } from '@edmicro/olkit';
import { AssessmentStore } from '../../../../core/services/assessment.store';
import { NotifyService } from '../../../../core/services/notify.service';
import {
  ASSESSMENT_AUDIENCE_OPTIONS,
  ASSESSMENT_RESULT_OPTIONS,
  type AssessmentAudience,
  type AssessmentResultMode,
  type AssessmentTaskRef,
} from '../../../../shared/models/assessment.types';
import {
  formatAssessmentTime,
  formatClockTime,
  withClockTime,
} from '../../../../shared/utils/assessment-format';

/**
 * Popup Gia hạn — Figma `543:6915` (mở từ nút đồng hồ trên thẻ, mục "Gia hạn"
 * của menu Tác vụ, nút "Gia hạn" ở màn Quản lý bài).
 *
 * Tiêu đề "<lớp> - <MÔN>". Sửa ngày bắt đầu, ngày kết thúc, học sinh được
 * giao, chế độ xem kết quả, cho làm lại. "Giao bài" khoá (Figma tô xám) tới khi
 * có thay đổi và ngày kết thúc sau ngày bắt đầu; bấm thì ghi vào
 * `AssessmentStore` — kanban, bảng, màn Quản lý bài đều thấy ngay.
 *
 * `ol-datepicker` không có giờ → mỗi mốc ghép một datepicker + một timepicker.
 */
@Component({
  selector: 'app-extend-modal',
  standalone: true,
  imports: [OlButton, OlDatepicker, OlModal, OlSelect, OlTimepicker, OlToggle],
  templateUrl: './extend-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExtendModal {
  private readonly store = inject(AssessmentStore);
  private readonly notify = inject(NotifyService);

  readonly isOpen = model(false);
  readonly target = input<AssessmentTaskRef | null>(null);
  readonly saved = output<void>();

  readonly audienceOptions = ASSESSMENT_AUDIENCE_OPTIONS;
  readonly resultOptions = ASSESSMENT_RESULT_OPTIONS;

  readonly title = computed(() => {
    const t = this.target();
    return t ? `${t.klass.name} - ${t.klass.subject.toUpperCase()}` : 'Gia hạn';
  });

  readonly startDay = signal<Date | null>(null);
  readonly startTime = signal('00:00');
  readonly endDay = signal<Date | null>(null);
  readonly endTime = signal('00:00');
  readonly audience = signal<AssessmentAudience>('all');
  readonly showResult = signal<AssessmentResultMode>('after-submit');
  readonly retake = signal(false);

  /** Mở popup (hoặc đổi bài) → nạp lại giá trị đang có của bài. */
  constructor() {
    effect(() => {
      const t = this.target();
      if (!this.isOpen() || !t) return;
      this.startDay.set(t.task.assignedAt);
      this.startTime.set(formatClockTime(t.task.assignedAt));
      this.endDay.set(t.task.dueAt);
      this.endTime.set(formatClockTime(t.task.dueAt));
      this.audience.set(t.task.audience);
      this.showResult.set(t.task.showResult);
      this.retake.set(t.task.retake);
    });
  }

  private readonly start = computed(() => {
    const d = this.startDay();
    return d ? withClockTime(d, this.startTime()) : null;
  });
  private readonly end = computed(() => {
    const d = this.endDay();
    return d ? withClockTime(d, this.endTime()) : null;
  });

  /** Lỗi ngày — hiện dưới ô "Ngày kết thúc". */
  readonly endError = computed(() => {
    const s = this.start();
    const e = this.end();
    if (!s || !e) return 'Chọn đủ ngày bắt đầu và ngày kết thúc.';
    return e.getTime() > s.getTime() ? '' : 'Ngày kết thúc phải sau ngày bắt đầu.';
  });

  private readonly changed = computed(() => {
    const t = this.target()?.task;
    if (!t) return false;
    return (
      this.start()?.getTime() !== t.assignedAt.getTime() ||
      this.end()?.getTime() !== t.dueAt.getTime() ||
      this.audience() !== t.audience ||
      this.showResult() !== t.showResult ||
      this.retake() !== t.retake
    );
  });

  readonly canSave = computed(() => this.changed() && !this.endError());

  save(): void {
    const t = this.target();
    const start = this.start();
    const end = this.end();
    if (!t || !start || !end || !this.canSave()) return;
    this.store.reschedule(t.task.id, {
      assignedAt: start,
      dueAt: end,
      audience: this.audience(),
      showResult: this.showResult(),
      retake: this.retake(),
    });
    this.notify.success(`Đã gia hạn "${t.task.title}" tới ${formatAssessmentTime(end)}.`);
    this.isOpen.set(false);
    this.saved.emit();
  }
}

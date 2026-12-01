import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  signal,
} from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlDatepicker } from '@edmicro/olkit/datepicker';
import { OlTimepicker } from '@edmicro/olkit/forms-timepicker';
import { OlToggle } from '@edmicro/olkit/forms-toggle';
import { OlInput } from '@edmicro/olkit/input';
import { OlModal } from '@edmicro/olkit/modal';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlIcon } from '@edmicro/olkit-icons';
import { DeadlineExtensionStore } from '../../../../core/services/deadline-extension.store';
import {
  RESULT_VISIBILITY_LABELS,
  STUDENT_TEST_URL,
  type ExtensionNotice,
  type ReportAssignment,
  type ResultVisibility,
} from '../../../../shared/models/assignment-report.types';
import { dateTimeComma } from '../../../../shared/utils/assignment-report-format';
import { ExtendSuccessModal } from '../extend-success-modal/extend-success-modal';
import { extensionError, timeOf, withTime } from '../../../../shared/utils/deadline-extension';

const VISIBILITY_OPTIONS: SelectOption[] = (
  Object.keys(RESULT_VISIBILITY_LABELS) as ResultVisibility[]
).map((v) => ({ label: RESULT_VISIBILITY_LABELS[v], value: v }));

/**
 * Popup "Gia hạn bài tập toàn lớp" — Figma `160:5974`. Mở từ menu ⋯ của Báo cáo bài tập
 * và từ nút "Gia hạn toàn lớp" của Chi tiết bài tập (người dùng 2026-11-11).
 *
 * Khác Figma có chủ ý:
 * - "Ngày kết thúc" tách ô ngày + ô giờ 140px (Figma vẽ một ô; người dùng chốt tách 2026-11-11).
 * - Nút chính ghi "Gia hạn" thay "Giao bài" (Figma chép nhầm nhãn màn giao bài).
 * - Ngày ghi "26/09/2026, 20:44" như cả module, không "26-09-2026".
 *
 * Nút chính khoá tới khi có thay đổi hợp lệ (Figma vẽ trạng thái khoá). Lưu vào
 * `DeadlineExtensionStore` — bản mẫu, chưa gọi API. Lưu xong mở popup "Gia hạn thành công"
 * (`ExtendSuccessModal`, trượt từ dưới lên) thay cho toast.
 */
@Component({
  selector: 'app-extend-deadline-modal',
  standalone: true,
  imports: [
    OlButton,
    OlDatepicker,
    OlIcon,
    OlInput,
    OlModal,
    OlSelect,
    OlTimepicker,
    OlToggle,
    ExtendSuccessModal,
  ],
  templateUrl: './extend-deadline-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExtendDeadlineModal {
  private readonly store = inject(DeadlineExtensionStore);

  readonly isOpen = model(false);
  readonly assignment = input<ReportAssignment | null>(null);
  /** Thời điểm "bây giờ" — truyền từ trang để khớp dữ liệu mẫu và để test. */
  readonly now = input<Date>(new Date());
  /** Lớp và môn cho câu mở đầu tin nhắn "Gia hạn thành công" (Figma `217:3326`). */
  readonly className = input('');
  readonly subjectName = input('');

  /** Popup "Gia hạn thành công" mở sau khi lưu — Figma `217:3308`. */
  readonly successOpen = signal(false);
  readonly notice = signal<ExtensionNotice | null>(null);

  readonly visibilityOptions = VISIBILITY_OPTIONS;

  /** Mỗi lần mở (hoặc đổi bài) nạp lại giá trị đang có — đóng giữa chừng thì bỏ phần sửa. */
  private readonly source = computed(() => (this.isOpen() ? this.assignment() : null));
  readonly dueDate = linkedSignal<Date | null>(() => {
    const a = this.source();
    return a ? new Date(a.dueAt) : null;
  });
  readonly dueTime = linkedSignal(() => {
    const a = this.source();
    return a ? timeOf(new Date(a.dueAt)) : '';
  });
  readonly visibility = linkedSignal<ResultVisibility>(
    () => this.source()?.resultVisibility ?? 'after-submit',
  );
  readonly retake = linkedSignal(() => this.source()?.retakeAllowed ?? false);

  readonly startText = computed(() => {
    const a = this.assignment();
    return a ? dateTimeComma(a.assignedAt) : '';
  });

  readonly due = computed(() => {
    const d = this.dueDate();
    return d ? withTime(d, this.dueTime()) : new Date(NaN);
  });

  readonly error = computed(() => {
    const a = this.assignment();
    return a ? extensionError(this.due(), a, this.now()) : null;
  });

  readonly dirty = computed(() => {
    const a = this.assignment();
    if (!a) return false;
    return (
      this.due().getTime() !== new Date(a.dueAt).getTime() ||
      this.visibility() !== (a.resultVisibility ?? 'after-submit') ||
      this.retake() !== a.retakeAllowed
    );
  });

  readonly canSave = computed(() => this.dirty() && !this.error());

  onVisibility(v: unknown): void {
    if (typeof v === 'string' && v in RESULT_VISIBILITY_LABELS) {
      this.visibility.set(v as ResultVisibility);
    }
  }

  save(): void {
    const a = this.assignment();
    if (!a || !this.canSave()) return;
    const dueAt = this.due().toISOString();
    this.store.save({
      assignmentId: a.id,
      dueAt,
      resultVisibility: this.visibility(),
      retakeAllowed: this.retake(),
    });
    this.notice.set({
      className: this.className(),
      subjectName: this.subjectName(),
      title: a.title,
      dueAt,
      link: STUDENT_TEST_URL + a.id,
    });
    this.isOpen.set(false);
    this.successOpen.set(true);
  }
}

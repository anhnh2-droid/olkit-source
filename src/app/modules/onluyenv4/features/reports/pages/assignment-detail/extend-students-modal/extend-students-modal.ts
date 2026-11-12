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
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlButton } from '@edmicro/olkit/button';
import { OlCheckbox } from '@edmicro/olkit/checkbox';
import { OlDatepicker } from '@edmicro/olkit/datepicker';
import { OlTimepicker } from '@edmicro/olkit/forms-timepicker';
import { OlInput } from '@edmicro/olkit/input';
import { OlModal } from '@edmicro/olkit/modal';
import { OlIcon } from '@edmicro/olkit-icons';
import { DeadlineExtensionStore } from '../../../../../core/services/deadline-extension.store';
import {
  STUDENT_TEST_URL,
  type AssignmentDetailRow,
  type ExtensionNotice,
  type ReportAssignment,
} from '../../../../../shared/models/assignment-report.types';
import { ExtendSuccessModal } from '../../../components/extend-success-modal/extend-success-modal';
import {
  studentExtensionError,
  timeOf,
  withTime,
} from '../../../../../shared/utils/deadline-extension';

const pad = (n: number) => String(n).padStart(2, '0');

/** Chữ viết tắt trên avatar — hai từ cuối của tên ("Mark Lee" → "ML", Figma `181:2474`). */
function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');
}

/**
 * Popup "Gia hạn cho học sinh quá hạn" — Figma `181:2460`, mở từ nút "Gia hạn cho HS chưa làm"
 * của bảng học sinh (người dùng 2026-11-11).
 *
 * - Danh sách = các em CHƯA làm của bài; mặc định chọn hết, có "Chọn tất cả".
 * - Ngày giao bài chỉ xem, không đổi. Hạn mới: ô ngày + ô giờ 140px như Figma.
 * - Hạn mới phải sau hiện tại; phải chọn ít nhất một em. Lưu vào `DeadlineExtensionStore`
 *   (bản mẫu, chưa API) rồi báo số em được gia hạn.
 */
@Component({
  selector: 'app-extend-students-modal',
  standalone: true,
  imports: [
    OlAvatar,
    OlButton,
    OlCheckbox,
    OlDatepicker,
    OlIcon,
    OlInput,
    OlModal,
    OlTimepicker,
    ExtendSuccessModal,
  ],
  templateUrl: './extend-students-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExtendStudentsModal {
  private readonly store = inject(DeadlineExtensionStore);

  readonly isOpen = model(false);
  readonly assignment = input<ReportAssignment | null>(null);
  /** Các em chưa làm bài. */
  readonly students = input<AssignmentDetailRow[]>([]);
  readonly now = input<Date>(new Date());
  readonly className = input('');
  readonly subjectName = input('');

  /** Popup "Gia hạn thành công" kiểu gia hạn riêng — Figma `259:1013`. */
  readonly successOpen = signal(false);
  readonly notice = signal<ExtensionNotice | null>(null);

  /** Mỗi lần mở: chọn lại tất cả, hạn mới mặc định 23:59 ngày mai. */
  private readonly opened = computed(() => (this.isOpen() ? this.students() : null));
  readonly selected = linkedSignal<Set<string>>(
    () => new Set((this.opened() ?? []).map((r) => r.student.id)),
  );
  readonly dueDate = linkedSignal<Date | null>(() => {
    this.opened();
    const d = new Date(this.now());
    d.setDate(d.getDate() + 1);
    return d;
  });
  readonly dueTime = linkedSignal(() => (this.opened(), '23:59'));

  readonly view = computed(() =>
    this.students().map((r) => ({
      id: r.student.id,
      name: r.student.name,
      initials: initialsOf(r.student.name),
      checked: this.selected().has(r.student.id),
    })),
  );
  readonly allChecked = computed(
    () => this.students().length > 0 && this.selected().size === this.students().length,
  );

  readonly assignedDate = computed(() => {
    const a = this.assignment();
    if (!a) return '';
    const d = new Date(a.assignedAt);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  });
  readonly assignedTime = computed(() => {
    const a = this.assignment();
    return a ? timeOf(new Date(a.assignedAt)) : '';
  });

  readonly due = computed(() => {
    const d = this.dueDate();
    return d ? withTime(d, this.dueTime()) : new Date(NaN);
  });
  readonly error = computed(() =>
    studentExtensionError(this.due(), this.selected().size, this.now()),
  );

  toggleAll(checked: boolean): void {
    this.selected.set(new Set(checked ? this.students().map((r) => r.student.id) : []));
  }

  toggle(id: string, checked: boolean): void {
    const next = new Set(this.selected());
    if (checked) next.add(id);
    else next.delete(id);
    this.selected.set(next);
  }

  confirm(): void {
    const a = this.assignment();
    if (!a || this.error()) return;
    const dueAt = this.due().toISOString();
    const ids = this.selected();
    this.store.saveStudents({ assignmentId: a.id, studentIds: [...ids], dueAt });
    this.notice.set({
      className: this.className(),
      subjectName: this.subjectName(),
      title: a.title,
      dueAt,
      link: STUDENT_TEST_URL + a.id,
      students: this.students()
        .filter((r) => ids.has(r.student.id))
        .map((r) => r.student.name),
    });
    this.successOpen.set(true);
    this.isOpen.set(false);
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { OlAvatar, OlButton, OlIcon, OlInput, OlPagination } from '@edmicro/olkit';
import { PageStateComponent } from '../../../components/page-state/page-state.component';
import { HOMEROOM_CLASSES, homeroomStudents } from '../../../common/data/homeroom-builder';
import { accountSlug, formatDateKey } from '../../../common/functions/homeroom-format';
import { readClassId } from '../../../common/functions/homeroom-query';
import { pageOf } from '../../../common/functions/homeroom-stats';
import type { HomeroomStudent } from '../../../common/models/homeroom.types';
import { NotifyService } from '../../../common/services/notify.service';
import { ChangePasswordModalComponent } from './change-password-modal/change-password-modal.component';

const PAGE_SIZE = 10;
const MASK = '••••••••';

/**
 * Tab Danh sách học sinh — Figma `28:5933`.
 *
 * Bảng tài khoản học sinh của lớp chủ nhiệm: sao chép tài khoản / mã phụ
 * huynh, hiện/ẩn mật khẩu, đổi mật khẩu (popup `72:8680`).
 *
 * Bản mẫu chưa nối backend: đổi mật khẩu chỉ đổi trong bộ nhớ của màn (tải lại
 * là về mật khẩu mẫu), Xuất file báo "chưa nối".
 */
@Component({
  selector: 'app-students',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    OlAvatar,
    OlButton,
    OlIcon,
    OlInput,
    OlPagination,
    PageStateComponent,
    ChangePasswordModalComponent,
  ],
  templateUrl: './students.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudentsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly notify = inject(NotifyService);

  readonly pageSize = PAGE_SIZE;
  readonly mask = MASK;
  readonly formatDate = formatDateKey;

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  readonly classId = computed(() =>
    readClassId(
      this.params(),
      HOMEROOM_CLASSES.map((c) => c.id),
    ),
  );

  readonly students = computed(() => homeroomStudents(this.classId()));

  /** Ô tìm: theo tài khoản HOẶC tên, không phân biệt dấu. */
  readonly query = signal('');

  readonly filtered = computed(() => {
    const q = accountSlug(this.query());
    if (!q) return this.students();
    return this.students().filter(
      (s) => accountSlug(s.account).includes(q) || accountSlug(s.name).includes(q),
    );
  });

  /** Đổi lớp hoặc đổi từ khoá → về trang 1. */
  readonly page = linkedSignal({
    source: () => [this.classId(), this.query()] as const,
    computation: () => 1,
  });

  readonly rows = computed(() => pageOf(this.filtered(), this.page(), PAGE_SIZE));

  /** STT của dòng đầu trang. */
  readonly offset = computed(() => (this.page() - 1) * PAGE_SIZE);

  /** Học sinh đang hiện mật khẩu. */
  readonly revealed = signal<ReadonlySet<string>>(new Set());

  /** Mật khẩu đã đổi trong phiên — đè mật khẩu mẫu. */
  private readonly changedPasswords = signal<ReadonlyMap<string, string>>(new Map());

  readonly editing = signal<HomeroomStudent | null>(null);
  readonly modalOpen = signal(false);

  passwordOf(student: HomeroomStudent): string {
    return this.changedPasswords().get(student.id) ?? student.password;
  }

  isRevealed(student: HomeroomStudent): boolean {
    return this.revealed().has(student.id);
  }

  toggleReveal(student: HomeroomStudent): void {
    this.revealed.update((set) => {
      const next = new Set(set);
      if (next.has(student.id)) next.delete(student.id);
      else next.add(student.id);
      return next;
    });
  }

  async copy(text: string, what: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.notify.success(`Đã sao chép ${what}: ${text}`);
    } catch {
      this.notify.error(`Không sao chép được ${what}. Hãy chọn và sao chép bằng tay.`);
    }
  }

  exportFile(): void {
    this.notify.info('Bản mẫu chưa nối xuất file danh sách học sinh.');
  }

  openChangePassword(student: HomeroomStudent): void {
    this.editing.set(student);
    this.modalOpen.set(true);
  }

  onPasswordChanged(password: string): void {
    const student = this.editing();
    if (!student) return;
    this.changedPasswords.update((map) => new Map(map).set(student.id, password));
    this.notify.success(`Đã đổi mật khẩu cho ${student.name}.`);
  }
}

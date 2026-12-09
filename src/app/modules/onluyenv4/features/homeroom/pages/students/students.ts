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
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlButton } from '@edmicro/olkit/button';
import { OlInput } from '@edmicro/olkit/input';
import { OlPagination } from '@edmicro/olkit/pagination';
import { OlIcon } from '@edmicro/olkit-icons';
import { PageState } from '../../../../shared/components/page-state/page-state';
import { HOMEROOM_CLASSES, homeroomStudents } from '../../../../core/data/homeroom-builder';
import {
  accountSlug,
  formatDateKey,
  formatLastLogin,
} from '../../../../shared/utils/homeroom-format';
import { readClassId } from '../../../../shared/utils/homeroom-query';
import { pageOf } from '../../../../shared/utils/homeroom-stats';
import type { HomeroomStudent } from '../../../../shared/models/homeroom.types';
import { NotifyService } from '../../../../core/services/notify.service';
import { ChangePasswordModal } from './change-password-modal/change-password-modal';

const PAGE_SIZE = 10;

/**
 * Tab Danh sách học sinh — Figma `28:5933`.
 *
 * Bảng tài khoản học sinh của lớp chủ nhiệm: sao chép tài khoản / mã phụ
 * huynh, lần đăng nhập gần nhất, đổi mật khẩu (popup `72:8680`).
 *
 * Không hiện mật khẩu đang dùng (người dùng 2026-10-05): giáo viên chỉ cần
 * cấp mật khẩu MỚI — popup đề xuất sẵn và sao chép tin nhắn gửi Zalo.
 *
 * Bản mẫu chưa nối backend: đổi mật khẩu chỉ báo thành công, Xuất file báo
 * "chưa nối".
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
    PageState,
    ChangePasswordModal,
  ],
  templateUrl: './students.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Students {
  private readonly route = inject(ActivatedRoute);
  private readonly notify = inject(NotifyService);

  readonly pageSize = PAGE_SIZE;
  readonly formatDate = formatDateKey;

  /** Mốc "bây giờ" cố định lúc mở màn — mọi dòng tính "x phút trước" cùng một gốc. */
  private readonly now = new Date();
  lastLogin(student: HomeroomStudent): string {
    return formatLastLogin(student.lastLoginMinutesAgo, this.now);
  }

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

  readonly editing = signal<HomeroomStudent | null>(null);
  readonly modalOpen = signal(false);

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

  onPasswordChanged(): void {
    const student = this.editing();
    if (!student) return;
    this.notify.success(`Đã đổi mật khẩu cho ${student.name}.`);
  }
}

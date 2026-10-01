import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlCard, OlSelect, OlSidebarItem, OlSkeleton, type SelectOption } from '@edmicro/olkit';
import type { TestSubject } from '../../../../data/api.types';
import { subjectIconName } from '../../models/subject-key';

/**
 * Cột "MÔN HỌC" — Figma `458:35096`, hàng `448:3375`.
 *
 * Hai hình dạng, trang chọn qua `layout`:
 * - `list`: cột dọc `ol-sidebar-item`, mỗi môn là một liên kết (Tab tới được,
 *   mở tab mới được). Số đề là `badge` xám.
 * - `select`: `ol-select` một dòng cho màn hẹp — cột 238px ăn mất nửa bề ngang.
 *
 * LỆCH FIGMA: `ol-sidebar-item` cắt tên môn một dòng (`truncate`), Figma cho
 * xuống hai dòng. Hai môn tên dài ("Giáo dục kinh tế và Pháp luật", "Giáo dục
 * quốc phòng và an ninh") bị cắt — tên đầy đủ nằm trong `title` để rê chuột
 * đọc được. Số đề là badge xám thay vì chữ xám trơn.
 */
@Component({
  selector: 'app-subject-list',
  standalone: true,
  imports: [OlCard, OlSidebarItem, OlSelect, OlSkeleton],
  template: `
    @if (layout() === 'select') {
      <ol-select
        size="sm"
        ariaLabel="Chọn môn học"
        [options]="options()"
        [value]="activeId()"
        [searchable]="false"
        [clearable]="false"
        [loading]="loading()"
        (valueChange)="pick($event)"
      />
    } @else {
      <ol-card padding="sm" rounded="lg" shadow="none">
        <p
          class="pb-2 pt-1 text-center text-xs font-bold uppercase tracking-wider text-body-subtle"
        >
          Môn học
        </p>
        @if (loading()) {
          @for (i of skeletonRows; track i) {
            <ol-skeleton type="custom" width="100%" height="40px" rounded="md" class="mb-1 flex" />
          }
        } @else {
          <nav aria-label="Môn học" class="flex flex-col gap-0.5">
            @for (subject of subjects(); track subject.id) {
              <ol-sidebar-item
                [routerLink]="linkOf(subject.id)"
                [icon]="iconOf(subject.id)"
                [badge]="subject.count"
                badgeColor="gray"
                [active]="subject.id === activeId()"
                [attr.title]="subject.name"
              >
                {{ subject.name }}
              </ol-sidebar-item>
            }
          </nav>
        }
      </ol-card>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubjectListComponent {
  readonly subjects = input<TestSubject[]>([]);
  readonly activeId = input<string>('');
  readonly loading = input<boolean>(false);
  readonly layout = input<'list' | 'select'>('list');
  /** Chọn môn ở `ol-select` — trang điều hướng. Dạng `list` tự đi bằng liên kết. */
  readonly subjectChange = output<string>();

  protected readonly skeletonRows = [1, 2, 3, 4, 5, 6, 7, 8];

  protected readonly options = computed<SelectOption[]>(() =>
    this.subjects().map((s) => ({ label: `${s.name} (${s.count})`, value: s.id })),
  );

  protected linkOf(subjectId: string): string {
    return `/onluyenv4/tu-hoc/kiem-tra/${subjectId}`;
  }

  protected iconOf(subjectId: string): string {
    return subjectIconName(subjectId);
  }

  protected pick(value: unknown): void {
    if (typeof value === 'string' && value !== this.activeId()) this.subjectChange.emit(value);
  }
}

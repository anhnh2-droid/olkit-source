import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlCard } from '@edmicro/olkit/card'
import { OlSelect, type SelectOption } from '@edmicro/olkit/select'
import { OlSidebarItem } from '@edmicro/olkit/sidebar';
import { OlInput } from '@edmicro/olkit/input';
import type { TestSubject } from '../../../../../shared/models/subject.types';
import { subjectIconName } from '../../../../../shared/utils/subject-key';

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
  imports: [OlCard, OlSidebarItem, OlSelect],
  templateUrl: './subject-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubjectList {
  readonly subjects = input<TestSubject[]>([]);
  readonly activeId = input<string>('');
  readonly layout = input<'list' | 'select'>('list');
  /** Chọn môn ở `ol-select` — trang điều hướng. Dạng `list` tự đi bằng liên kết. */
  readonly subjectChange = output<string>();

  protected readonly options = computed<SelectOption[]>(() =>
    this.subjects().map((s) => ({ label: `${s.name} (${s.count})`, value: s.id })),
  );

  protected linkOf(subjectId: string): string {
    return `/onluyenv4/self-study/tests/${subjectId}`;
  }

  protected iconOf(subjectId: string): string {
    return subjectIconName(subjectId);
  }

  protected pick(value: unknown): void {
    if (typeof value === 'string' && value !== this.activeId()) this.subjectChange.emit(value);
  }
}

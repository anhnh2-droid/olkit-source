import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { OlIcon } from '@edmicro/olkit-icons';;

/** Một khối demo trên trang Blocks. `id` phải trùng thuộc tính neo của khối. */
export interface DocBlockEntry {
  id: string;
  group: string;
  label: string;
  icon?: string;
}

/**
 * Mục lục cho trang Blocks: lưới thẻ + lọc theo nhóm + đếm số lượng.
 *
 * Học từ reui `/blocks` (6 nhóm lớn, 56 danh mục, mỗi mục hiện số đếm). Khác
 * một điểm có chủ đích: reui dùng **224 ảnh thumbnail tĩnh**, ở đây KHÔNG dùng
 * ảnh — thẻ chỉ là liên kết neo tới khối demo thật nằm cùng trang. Ảnh tĩnh sẽ
 * lệch khỏi thứ đang chạy ngay lần đầu component đổi giao diện, mà không ai
 * biết; liên kết neo thì không bao giờ lệch.
 *
 * Trang blocks hiện có 15 khối cuộn một mạch, không lọc được.
 */
@Component({
  selector: 'app-doc-block-index',
  standalone: true,
  imports: [OlIcon],
  templateUrl: './doc-block-index.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block w-full' },
})
export class DocBlockIndexComponent {
  readonly entries = input<DocBlockEntry[]>([]);

  /** Nhóm đang lọc. Rỗng nghĩa là hiện tất cả. */
  readonly selectedGroup = signal<string>('');

  /** Danh sách nhóm theo đúng thứ tự xuất hiện, kèm số đếm. */
  readonly groups = computed(() => {
    const counts = new Map<string, number>();
    for (const e of this.entries()) counts.set(e.group, (counts.get(e.group) ?? 0) + 1);
    return [...counts.entries()].map(([label, count]) => ({ label, count }));
  });

  readonly visibleEntries = computed(() => {
    const group = this.selectedGroup();
    return group ? this.entries().filter((e) => e.group === group) : this.entries();
  });

  selectGroup(group: string): void {
    this.selectedGroup.set(group);
  }
}

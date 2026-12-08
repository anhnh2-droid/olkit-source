import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlTable, OlTableRow } from '@edmicro/olkit/table';
import { OlIcon } from '@edmicro/olkit-icons';
import type { TestGroup, TestItem } from '../../../../../shared/models/test.types';
import { testStatusView } from '../../../../../shared/utils/test-status';

type SortKey = 'title' | 'group' | 'duration' | 'status';

interface Row {
  test: TestItem;
  group: string;
  statusLabel: string;
  badge: ReturnType<typeof testStatusView>['badge'];
  actionLabel: string;
}

/**
 * Bảng đề — Figma `438:13582`, hàng `448:3412`.
 *
 * Sắp xếp TRONG TRANG hiện tại (không sắp trên toàn bộ đề). Bấm lại cùng cột
 * thì đảo chiều.
 *
 * Bảng rộng hơn khối thì cuộn ngang TRONG khối (`overflow-x-auto`), trang
 * không cuộn ngang.
 */
@Component({
  selector: 'app-test-table',
  standalone: true,
  imports: [OlTable, OlTableRow, OlBadge, OlButton, OlIcon],
  templateUrl: './test-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestTable {
  readonly tests = input<TestItem[]>([]);
  readonly groups = input<TestGroup[]>([]);
  readonly open = output<TestItem>();

  protected readonly columns: ReadonlyArray<{ key: SortKey; label: string }> = [
    { key: 'title', label: 'Tên đề thi' },
    { key: 'group', label: 'Nhóm đề' },
    { key: 'duration', label: 'Thời gian' },
    { key: 'status', label: 'Trạng thái' },
  ];

  private readonly sort = signal<{ key: SortKey; dir: 1 | -1 } | null>(null);

  protected readonly rows = computed<Row[]>(() => {
    // "Đề giữa học kì 1" → "Giữa học kì 1": cột đã tên "Nhóm đề", chữ "Đề" thừa.
    const short = (name: string) => {
      const rest = name.replace(/^Đề /, '');
      return rest.charAt(0).toUpperCase() + rest.slice(1);
    };
    const groupName = new Map(this.groups().map((g) => [g.code, short(g.name)]));
    const rows = this.tests().map((test) => {
      const view = testStatusView(test.status);
      const code = test.hashtags.find((h) => h.startsWith('nhom:'))?.slice(5) ?? '';
      return {
        test,
        group: groupName.get(code) ?? '—',
        statusLabel: view.label,
        badge: view.badge,
        actionLabel: view.actionLabel,
      };
    });
    const sort = this.sort();
    if (!sort) return rows;
    const value = (r: Row): string | number =>
      sort.key === 'title'
        ? r.test.title
        : sort.key === 'group'
          ? r.group
          : sort.key === 'duration'
            ? r.test.duration
            : r.test.status;
    // Sắp trên BẢN SAO — `rows` là mảng mới mỗi lần tính nên an toàn, nhưng
    // viết rõ để không ai đổi thành sắp tại chỗ trên `tests()`.
    return [...rows].sort((a, b) => {
      const va = value(a);
      const vb = value(b);
      const cmp =
        typeof va === 'number' ? va - (vb as number) : va.localeCompare(vb as string, 'vi');
      return cmp * sort.dir;
    });
  });

  protected sortBy(key: SortKey): void {
    const current = this.sort();
    this.sort.set({ key, dir: current?.key === key && current.dir === 1 ? -1 : 1 });
  }

  protected ariaSort(key: SortKey): 'ascending' | 'descending' | 'none' {
    const current = this.sort();
    if (current?.key !== key) return 'none';
    return current.dir === 1 ? 'ascending' : 'descending';
  }
}

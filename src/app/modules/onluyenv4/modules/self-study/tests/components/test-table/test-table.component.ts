import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { OlBadge, OlButton, OlIcon, OlTable, OlTableRow } from '@edmicro/olkit';
import type { TestGroup, TestItem } from '../../../../../data/api.types';
import { testStatusView } from '../../models/test-status';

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
 * Sắp xếp TRONG TRANG hiện tại: API chưa có tham số sắp (`api-contract.md` mục
 * 7). Bấm lại cùng cột thì đảo chiều.
 *
 * Bảng rộng hơn khối thì cuộn ngang TRONG khối (`overflow-x-auto`), trang
 * không cuộn ngang.
 */
@Component({
  selector: 'app-test-table',
  standalone: true,
  imports: [OlTable, OlTableRow, OlBadge, OlButton, OlIcon],
  template: `
    <div
      class="overflow-x-auto rounded-lg border border-default bg-neutral-primary"
      role="region"
      aria-label="Danh sách đề kiểm tra"
      tabindex="0"
    >
      <ol-table [hoverable]="true" class="block min-w-[640px]">
        <thead>
          <tr class="border-b border-default">
            @for (col of columns; track col.key) {
              <th scope="col" class="px-3 py-2 text-left" [attr.aria-sort]="ariaSort(col.key)">
                <ol-button color="ghost" size="xs" (btnClick)="sortBy(col.key)">
                  <span class="text-xs font-semibold uppercase tracking-wide text-body-subtle">{{
                    col.label
                  }}</span>
                  <ol-icon
                    rightIcon
                    name="solar:sort-vertical-linear"
                    size="xs"
                    class="text-body-subtle"
                  />
                </ol-button>
              </th>
            }
            <th scope="col" class="w-12"><span class="sr-only">Mở đề</span></th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.test.testId) {
            <ol-table-row>
              <td class="px-4 py-3 text-sm font-semibold text-heading">{{ row.test.title }}</td>
              <td class="px-4 py-3 text-xs whitespace-nowrap text-body-subtle">{{ row.group }}</td>
              <td class="px-4 py-3 text-xs whitespace-nowrap text-body-subtle">
                <span class="inline-flex items-center gap-1.5">
                  <ol-icon name="solar:clock-circle-linear" size="xs" />{{ row.test.duration }}′
                </span>
              </td>
              <td class="px-4 py-3">
                <ol-badge size="sm" [color]="row.badge">{{ row.statusLabel }}</ol-badge>
              </td>
              <td class="px-2 py-3 text-right">
                <ol-button
                  color="ghost"
                  size="sm"
                  [iconOnly]="true"
                  [ariaLabel]="row.actionLabel + ': ' + row.test.title"
                  (btnClick)="open.emit(row.test)"
                >
                  <ol-icon
                    leftIcon
                    name="solar:arrow-right-linear"
                    size="sm"
                    class="text-fg-brand"
                  />
                </ol-button>
              </td>
            </ol-table-row>
          }
        </tbody>
      </ol-table>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestTableComponent {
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

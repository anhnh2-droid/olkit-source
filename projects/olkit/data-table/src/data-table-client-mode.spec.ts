import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlDataTable } from './data-table.component';
import { OL_DATA_TABLE_TEMPLATES } from './data-table-templates';
import type {
  DataTableColumn,
  DataTableExportEvent,
  DataTableFilters,
  DataTableMode,
  DataTablePageEvent,
  DataTableRowKey,
  DataTableSort,
} from './data-table.types';

interface Student {
  id: number;
  name: string;
  className: string;
  gender: 'Nam' | 'Nữ';
  score: number | null;
}

const FAMILY = ['Nguyễn', 'Trần', 'Đặng', 'Dương', 'Lê'];
const CLASSES = ['Lớp 10', 'Lớp 2', 'Lớp 11'];

/** 45 học sinh tất định: 9 dòng mỗi họ, lớp xoay vòng 3, giới tính xen kẽ. */
const makeStudents = (count = 45): Student[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${FAMILY[i % FAMILY.length]} Học Sinh ${i + 1}`,
    className: CLASSES[i % CLASSES.length],
    gender: i % 2 === 0 ? 'Nam' : 'Nữ',
    score: i % 7 === 3 ? null : (i * 13) % 10,
  }));

const COLUMNS: DataTableColumn<Student>[] = [
  { key: 'name', label: 'Họ tên', required: true, sortKey: 'name' },
  { key: 'className', label: 'Lớp', width: 90, sortKey: 'class' },
  { key: 'gender', label: 'Giới tính', width: 90 },
  { key: 'score', label: 'Điểm', width: 80, sortKey: 'score' },
];

const oracle = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });

@Component({
  standalone: true,
  imports: [OlDataTable, ...OL_DATA_TABLE_TEMPLATES],
  template: `
    <ol-data-table
      [columns]="columns"
      [rows]="rows()"
      [mode]="mode()"
      [paginated]="paginated()"
      [loading]="loading()"
      [(pageIndex)]="pageIndex"
      [(pageSize)]="pageSize"
      [(sort)]="sort"
      [(search)]="search"
      [(filters)]="filters"
      [(hiddenColumns)]="hiddenColumns"
      [selectable]="true"
      [(selectedKeys)]="selectedKeys"
      (pageChange)="pages.push($event)"
      (exportRequest)="exports.push($event)"
    >
      <ng-template
        olDataTableFilter="className"
        let-values
        let-options="options"
        let-setValues="setValues"
        let-clear="clear"
        let-close="close"
      >
        <div class="class-filter">
          @for (option of options; track option) {
            <button
              type="button"
              class="class-option"
              [attr.data-value]="option"
              [attr.aria-pressed]="values.includes(option)"
              (click)="setValues(values.includes(option) ? [] : [option])"
            >
              {{ option }}
            </button>
          }
          <button type="button" class="class-clear" (click)="clear()">Xoá</button>
          <button type="button" class="class-close" (click)="close()">Đóng</button>
        </div>
      </ng-template>
      <ng-template olDataTableFilter="name" let-values>
        <span class="name-filter">{{ values.length }}</span>
      </ng-template>
    </ol-data-table>
  `,
})
class Host {
  readonly columns = COLUMNS;
  readonly rows = signal<Student[]>(makeStudents());
  readonly mode = signal<DataTableMode>('client');
  readonly paginated = signal(true);
  readonly loading = signal(false);
  readonly pageIndex = signal(1);
  readonly pageSize = signal(10);
  readonly sort = signal<DataTableSort | null>(null);
  readonly search = signal('');
  readonly filters = signal<DataTableFilters>({});
  readonly hiddenColumns = signal<string[] | null>(null);
  readonly selectedKeys = signal<DataTableRowKey[]>([]);
  pages: DataTablePageEvent[] = [];
  exports: DataTableExportEvent<Student>[] = [];
}

describe('OlDataTable — mode client', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const table = (): OlDataTable<Student> =>
    fixture.debugElement.children[0].componentInstance as OlDataTable<Student>;
  const rowKeys = () =>
    [...el.querySelectorAll('tbody ol-table-row')].map((r) =>
      Number(r.getAttribute('data-row-key')),
    );
  const shownNames = () =>
    [...el.querySelectorAll('tbody ol-table-row')].map(
      (r) => r.querySelectorAll('td')[1]?.textContent?.trim() ?? '',
    );
  const filterButton = (key: string) =>
    el.querySelector<HTMLButtonElement>(
      `[data-ol-data-table-filter="${key}"] ol-popover > div > button`,
    );
  const sortButton = (label: string) =>
    [...el.querySelectorAll<HTMLButtonElement>('thead button')].find((b) =>
      b.textContent?.includes(label),
    )!;
  const all = makeStudents();

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    await render();
  });

  afterEach(() => {
    fixture.destroy();
    document.querySelectorAll('.ol-overlay-container').forEach((n) => n.remove());
  });

  it('cắt trang trên toàn bộ dữ liệu; totalCount = số dòng', () => {
    expect(rowKeys()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(table().totalCount()).toBe(45);
  });

  it('tìm không dấu: về trang 1, totalCount = số dòng khớp, phát pageChange một lần', async () => {
    host.pageIndex.set(3);
    await render();
    expect(rowKeys()[0]).toBe(21);
    host.pages = [];

    host.search.set('nguyen');
    await render();
    const expected = all.filter((s) => s.name.startsWith('Nguyễn')).map((s) => s.id);
    expect(table().totalCount()).toBe(expected.length);
    expect(host.pageIndex()).toBe(1);
    expect(rowKeys()).toEqual(expected.slice(0, 10));
    expect(host.pages).toEqual([{ pageIndex: 1, pageSize: 10 }]);
  });

  it('"dang" khớp "Đặng" (đ → d)', async () => {
    host.search.set('DANG');
    await render();
    expect(table().totalCount()).toBe(9);
    expect(shownNames().every((n) => n.startsWith('Đặng'))).toBe(true);
  });

  it('lọc nhiều giá trị + kẹp pageIndex về trang cuối hợp lệ', async () => {
    host.pageIndex.set(5);
    await render();
    expect(rowKeys()[0]).toBe(41);

    // Đổi bộ lọc → trang 1 (không phải trang 5 rỗng).
    host.filters.set({ className: ['Lớp 2'], gender: ['Nam'] });
    await render();
    const expected = all.filter((s) => s.className === 'Lớp 2' && s.gender === 'Nam');
    expect(table().totalCount()).toBe(expected.length);
    expect(host.pageIndex()).toBe(1);
    expect(table().filterCount()).toBe(2);

    // App đặt trang vượt số trang (không qua tìm/lọc) → kẹp về trang cuối.
    host.pageIndex.set(9);
    await render();
    expect(host.pageIndex()).toBe(1);
    expect(rowKeys()).toEqual(expected.map((s) => s.id).slice(0, 10));
  });

  it('kẹp khi dữ liệu ngắn lại (không qua tìm/lọc), không kẹp khi đang tải', async () => {
    host.pageIndex.set(5);
    await render();
    host.loading.set(true);
    host.rows.set([]);
    await render();
    expect(host.pageIndex(), 'đang tải: giữ trang').toBe(5);
    host.rows.set(makeStudents(25));
    host.loading.set(false);
    await render();
    expect(host.pageIndex()).toBe(3);
    expect(rowKeys()).toEqual([21, 22, 23, 24, 25]);
    expect(host.pages.at(-1)).toEqual({ pageIndex: 3, pageSize: 10 });
  });

  it('không còn dòng nào khớp → trạng thái rỗng, trang 1', async () => {
    host.search.set('không ai tên này');
    await render();
    expect(table().totalCount()).toBe(0);
    expect(el.querySelector('[data-ol-data-table-empty]')).not.toBeNull();
    expect(el.querySelector('[data-ol-data-table-footer]')).toBeNull();
  });

  it('sắp xếp chu kỳ trên client: tăng (Collator vi) → giảm → bỏ', async () => {
    host.paginated.set(false);
    await render();
    const button = sortButton('Họ tên');
    const sortedNames = all.map((s) => s.name).sort(oracle.compare);

    button.click();
    await render();
    expect(host.sort()).toEqual({ key: 'name', direction: 'asc' });
    expect(shownNames()).toEqual(sortedNames);

    button.click();
    await render();
    expect(shownNames()).toEqual([...sortedNames].reverse());

    button.click();
    await render();
    expect(host.sort()).toBeNull();
    expect(shownNames()).toEqual(all.map((s) => s.name));
  });

  it('sắp theo số: ô trống cuối cả hai chiều', async () => {
    host.paginated.set(false);
    host.sort.set({ key: 'score', direction: 'desc' });
    await render();
    const blanks = all.filter((s) => s.score === null).length;
    const keys = rowKeys();
    const tail = keys.slice(-blanks).map((k) => all[k - 1].score);
    expect(tail.every((v) => v === null)).toBe(true);
    host.sort.set({ key: 'score', direction: 'asc' });
    await render();
    expect(
      rowKeys()
        .slice(-blanks)
        .every((k) => all[k - 1].score === null),
    ).toBe(true);
  });

  it('paginated=false: hiện mọi dòng sau lọc', async () => {
    host.paginated.set(false);
    host.filters.set({ gender: ['Nữ'] });
    await render();
    expect(rowKeys()).toHaveLength(all.filter((s) => s.gender === 'Nữ').length);
  });

  it('"Chọn tất cả N" chọn đúng số dòng sau lọc; lựa chọn giữ qua lọc', async () => {
    host.filters.set({ className: ['Lớp 11'] });
    await render();
    const matching = all.filter((s) => s.className === 'Lớp 11').map((s) => s.id);

    // Chọn dòng đầu trang → thanh hiện "Chọn tất cả 15".
    (el.querySelector('tbody [data-ol-data-table-select-row] input') as HTMLInputElement).click();
    await render();
    const selectAll = el.querySelector('[data-ol-data-table-select-all]') as HTMLElement;
    expect(selectAll.textContent).toContain(`Chọn tất cả ${matching.length}`);

    await table().selectAllMatching();
    await render();
    expect(new Set(host.selectedKeys())).toEqual(new Set(matching));
    expect(el.querySelector('[data-ol-data-table-select-all]')).toBeNull();

    // Bỏ lọc: lựa chọn vẫn còn nguyên, giờ lại có dòng chưa chọn.
    host.filters.set({});
    await render();
    expect(host.selectedKeys()).toHaveLength(matching.length);
    expect(el.querySelector('[data-ol-data-table-select-all]')).not.toBeNull();
    expect(
      table()
        .selectedRows()
        .map((r) => r.id),
    ).toEqual(host.selectedKeys());
  });

  it('dòng đã chọn bị lọc mất vẫn nằm trong lựa chọn', async () => {
    host.selectedKeys.set([1, 2]);
    host.search.set('Trần');
    await render();
    expect(rowKeys()).not.toContain(1);
    expect(host.selectedKeys()).toEqual([1, 2]);
    expect(
      table()
        .selectedRows()
        .map((r) => r.id),
    ).toEqual([1, 2]);
  });

  it('xuất "all" = mọi dòng sau lọc + sắp; "page" = trang hiện tại sau lọc', async () => {
    host.filters.set({ gender: ['Nam'] });
    host.sort.set({ key: 'name', direction: 'asc' });
    await render();
    const expected = all
      .filter((s) => s.gender === 'Nam')
      .sort((a, b) => oracle.compare(a.name, b.name))
      .map((s) => s.id);

    await table().requestExport('all');
    expect(host.exports.at(-1)!.scope).toBe('all');
    expect(host.exports.at(-1)!.rows.map((r) => r.id)).toEqual(expected);

    host.pageIndex.set(2);
    await render();
    await table().requestExport('page');
    expect(host.exports.at(-1)!.rows.map((r) => r.id)).toEqual(expected.slice(10, 20));
  });

  it('"Chọn tất cả N" đang chờ bị bỏ khi từ khoá đổi', async () => {
    const pending = table().selectAllMatching();
    host.search.set('Lê');
    fixture.detectChanges();
    await pending;
    await render();
    expect(host.selectedKeys()).toEqual([]);
  });

  it('đổi từ khoá về trang 1 kể cả khi trang cũ vẫn hợp lệ (không chỉ nhờ kẹp)', async () => {
    host.pageIndex.set(3);
    await render();
    host.pages = [];

    // "hoc sinh" khớp cả 45 dòng → vẫn 5 trang, trang 3 không vượt.
    host.search.set('hoc sinh');
    await render();
    expect(table().totalCount()).toBe(45);
    expect(host.pageIndex()).toBe(1);
    expect(rowKeys()[0]).toBe(1);
    expect(host.pages).toEqual([{ pageIndex: 1, pageSize: 10 }]);
  });

  it('app đặt search + pageIndex CÙNG lượt: giữ trang app đặt, không phát pageChange(1)', async () => {
    host.pages = [];
    // "hoc sinh" khớp cả 45 dòng → 5 trang, trang 3 hợp lệ.
    host.search.set('hoc sinh');
    host.pageIndex.set(3);
    await render();
    expect(host.pageIndex()).toBe(3);
    expect(rowKeys()[0]).toBe(21);
    expect(host.pages).toEqual([]);
  });

  it('"Chọn tất cả N" đang chờ bị bỏ khi từ khoá đổi rồi đổi lại như cũ', async () => {
    const pending = table().selectAllMatching();
    // A → B → A: so giá trị trước/sau thì bằng nhau, chỉ thế hệ chọn bắt được.
    host.search.set('Lê');
    fixture.detectChanges();
    host.search.set('');
    fixture.detectChanges();
    await pending;
    await render();
    expect(host.selectedKeys()).toEqual([]);
  });

  describe('lọc trong tiêu đề', () => {
    it('chỉ cột có template lọc mới có nút phễu, aria-label đúng', () => {
      expect(filterButton('className')?.getAttribute('aria-label')).toBe('Lọc cột Lớp');
      expect(filterButton('name')?.getAttribute('aria-label')).toBe('Lọc cột Họ tên');
      expect(filterButton('gender')).toBeNull();
      // Nút mở bảng nổi: có aria-expanded, KHÔNG aria-pressed; chưa lọc → không mô tả.
      expect(filterButton('className')?.getAttribute('aria-expanded')).toBe('false');
      expect(filterButton('className')?.hasAttribute('aria-pressed')).toBe(false);
      expect(filterButton('className')?.hasAttribute('aria-description')).toBe(false);
      expect(el.querySelector('[data-ol-data-table-filter-dot]')).toBeNull();
    });

    it('đang lọc: aria-description + chấm brand, không aria-pressed; filterCount', async () => {
      host.filters.set({ className: ['Lớp 2'], gender: [] });
      await render();
      const button = filterButton('className')!;
      expect(button.hasAttribute('aria-pressed')).toBe(false);
      expect(button.getAttribute('aria-description')).toBe('Đang lọc 1 giá trị');
      const dot = el.querySelector(
        '[data-ol-data-table-filter="className"] [data-ol-data-table-filter-dot]',
      );
      expect(dot?.className).toContain('bg-brand');
      expect(filterButton('name')!.hasAttribute('aria-description')).toBe(false);
      // Mảng rỗng không tính là đang lọc.
      expect(table().filterCount()).toBe(1);
    });

    it('mở popover thấy template; options đã sắp vi; setValues ghi filters; clear xoá', async () => {
      filterButton('className')!.click();
      await render();
      const options = [...document.querySelectorAll<HTMLButtonElement>('.class-option')];
      expect(options.map((o) => o.dataset['value'])).toEqual(['Lớp 2', 'Lớp 10', 'Lớp 11']);
      expect(filterButton('className')!.getAttribute('aria-expanded')).toBe('true');

      options[1].click();
      await render();
      expect(host.filters()).toEqual({ className: ['Lớp 10'] });
      expect(table().totalCount()).toBe(15);
      // Options lấy từ TOÀN BỘ dòng: lọc rồi vẫn còn đủ 3 lựa chọn.
      expect(document.querySelectorAll('.class-option')).toHaveLength(3);
      expect(
        document.querySelector('.class-option[data-value="Lớp 10"]')!.getAttribute('aria-pressed'),
      ).toBe('true');

      (document.querySelector('.class-clear') as HTMLButtonElement).click();
      await render();
      expect(host.filters()).toEqual({});
      expect(table().totalCount()).toBe(45);
    });

    it('$implicit là giá trị đang lọc; close() đóng popover', async () => {
      host.filters.set({ name: ['a', 'b'] });
      await render();
      filterButton('name')!.click();
      await render();
      expect(document.querySelector('.name-filter')?.textContent).toBe('2');

      filterButton('className')!.click();
      await render();
      (document.querySelector('.class-close') as HTMLButtonElement).click();
      await render();
      expect(document.querySelector('.class-filter')).toBeNull();
      expect(document.activeElement).toBe(filterButton('className'));
    });

    it('"Ẩn cột" chỉ có ở cột không required và ẩn cột đó', async () => {
      filterButton('name')!.click();
      await render();
      expect(document.querySelector('[data-ol-data-table-hide-column]')).toBeNull();
      filterButton('name')!.click();
      await render();

      filterButton('className')!.click();
      await render();
      (document.querySelector('[data-ol-data-table-hide-column]') as HTMLButtonElement).click();
      await render();
      expect(host.hiddenColumns()).toEqual(['className']);
      expect(filterButton('className')).toBeNull();
      expect(document.querySelector('.class-filter')).toBeNull();
    });

    it('Escape đóng popover lọc và trả tiêu điểm về nút phễu', async () => {
      const button = filterButton('className')!;
      button.focus();
      button.click();
      await render();
      expect(document.querySelector('.class-filter')).not.toBeNull();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await render();
      expect(document.querySelector('.class-filter')).toBeNull();
      expect(document.activeElement).toBe(button);
    });
  });

  describe('mode server', () => {
    beforeEach(async () => {
      host.mode.set('server');
      host.rows.set(makeStudents(10));
      await render();
    });

    it('KHÔNG tự lọc/sắp dù có search, filters, sort; options rỗng', async () => {
      host.search.set('nguyen');
      host.filters.set({ className: ['Lớp 2'] });
      host.sort.set({ key: 'name', direction: 'desc' });
      await render();
      expect(rowKeys()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      expect(table().totalCount()).toBe(10);
      expect(table().filterCount()).toBe(1);
      expect(filterButton('className')!.getAttribute('aria-description')).toBe(
        'Đang lọc 1 giá trị',
      );
      filterButton('className')!.click();
      await render();
      expect(document.querySelectorAll('.class-option')).toHaveLength(0);
    });

    it('đổi search vẫn về trang 1 (app gọi lại API theo trang 1)', async () => {
      host.pageIndex.set(4);
      await render();
      host.search.set('x');
      await render();
      expect(host.pageIndex()).toBe(1);
    });

    it('app đặt search + pageIndex CÙNG lượt (khôi phục URL): giữ trang, không phát pageChange', async () => {
      host.pages = [];
      host.search.set('nguyen');
      host.filters.set({ className: ['Lớp 2'] });
      host.pageIndex.set(3);
      await render();
      expect(host.pageIndex()).toBe(3);
      expect(host.pages).toEqual([]);
      // Lượt sau chỉ đổi từ khoá → vẫn về trang 1.
      host.search.set('tran');
      await render();
      expect(host.pageIndex()).toBe(1);
      expect(host.pages).toEqual([{ pageIndex: 1, pageSize: 10 }]);
    });
  });
});

@Component({
  standalone: true,
  imports: [OlDataTable],
  template: `
    <p class="before">{{ t.totalCount() }} / {{ t.filterCount() }}</p>
    <ol-data-table #t mode="client" [columns]="columns" [rows]="rows" search="nguyen" />
  `,
})
class ReadBeforeHost {
  readonly columns = COLUMNS;
  readonly rows = makeStudents();
}

describe('OlDataTable — mode client, đọc signal trước khi input về', () => {
  it('template ref đọc totalCount() ở chỗ đứng TRƯỚC thẻ bảng: không NG0950, số đúng', async () => {
    TestBed.configureTestingModule({ imports: [ReadBeforeHost] });
    const fixture = TestBed.createComponent(ReadBeforeHost);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const expected = makeStudents().filter((s) => s.name.startsWith('Nguyễn')).length;
    expect(fixture.nativeElement.querySelector('.before').textContent.trim()).toBe(
      `${expected} / 0`,
    );
    fixture.destroy();
  });
});

/** Đếm số lần bảng đọc giá trị ô của cột (qua `value()`). */
let tagReads = 0;
let rankReads = 0;

@Component({
  standalone: true,
  imports: [OlDataTable],
  template: `
    <ol-data-table
      mode="client"
      [columns]="columns"
      [rows]="rows"
      [hiddenColumns]="hidden"
      [(pageIndex)]="pageIndex"
      [pageSize]="10"
      [(search)]="search"
      [filters]="filters()"
      [sort]="sort"
    />
  `,
})
class CountingHost {
  readonly rows = makeStudents();
  // Hai cột ĐẾM bị ẩn: ô đang vẽ không đọc chúng, mọi lần đọc là của tìm/lọc/sắp.
  readonly hidden = ['tag', 'rank'];
  readonly columns: DataTableColumn<Student>[] = [
    ...COLUMNS,
    {
      key: 'tag',
      label: 'Nhãn',
      value: (s) => {
        tagReads++;
        return `${s.gender} ${s.className}`;
      },
    },
    {
      key: 'rank',
      label: 'Hạng',
      searchable: false,
      sortKey: 'rank',
      value: (s) => {
        rankReads++;
        return s.id % 4;
      },
    },
  ];
  readonly pageIndex = signal(1);
  readonly search = signal('hoc sinh');
  readonly filters = signal<DataTableFilters>({ rank: [0, 1, 2] });
  readonly sort: DataTableSort = { key: 'rank', direction: 'desc' };
}

describe('OlDataTable — mode client, tính lại theo tầng', () => {
  let fixture: ComponentFixture<CountingHost>;
  const table = (): OlDataTable<Student> =>
    fixture.debugElement.children[0].componentInstance as OlDataTable<Student>;
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [CountingHost] });
    fixture = TestBed.createComponent(CountingHost);
    await render();
  });

  afterEach(() => fixture.destroy());

  it('chỉ đổi trang: KHÔNG tìm/lọc/sắp lại (0 lần đọc ô)', async () => {
    // rank ∈ {0,1,2} → 34 / 45 dòng, 4 trang.
    expect(table().totalCount()).toBe(34);
    tagReads = 0;
    rankReads = 0;
    fixture.componentInstance.pageIndex.set(2);
    await render();
    fixture.componentInstance.pageIndex.set(4);
    await render();
    expect(fixture.componentInstance.pageIndex()).toBe(4);
    expect(tagReads).toBe(0);
    expect(rankReads).toBe(0);
  });

  it('gõ thêm từ khoá: chuỗi tìm của dòng lấy từ cache (0 lần đọc cột tìm được)', async () => {
    tagReads = 0;
    fixture.componentInstance.search.set('hoc sinh 1');
    await render();
    expect(table().totalCount()).toBeGreaterThan(0);
    expect(tagReads).toBe(0);
  });

  it('matchingRows: mọi dòng sau tìm + lọc + sắp, chưa cắt trang', () => {
    const rows = table().matchingRows();
    expect(rows).toHaveLength(34);
    expect(rows.every((s) => s.id % 4 !== 3)).toBe(true);
    expect(rows.map((s) => s.id % 4)).toEqual([...rows.map((s) => s.id % 4)].sort((a, b) => b - a));
  });
});

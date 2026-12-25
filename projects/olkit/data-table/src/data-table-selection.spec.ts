import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlDataTable } from './data-table.component';
import { OL_DATA_TABLE_TEMPLATES } from './data-table-templates';
import type {
  DataTableColumn,
  DataTableMode,
  DataTableRowClickEvent,
  DataTableRowKey,
} from './data-table.types';

interface Student {
  id: number;
  name: string;
  score: number;
}

const makeRows = (count: number, start = 1): Student[] =>
  Array.from({ length: count }, (_, i) => ({
    id: start + i,
    name: `Học sinh ${start + i}`,
    score: 5 + (i % 5),
  }));

const COLUMNS: DataTableColumn<Student>[] = [
  { key: 'name', label: 'Họ tên', required: true },
  { key: 'score', label: 'Điểm', width: 80 },
];

/** Promise điều khiển được từ test: kiểm trạng thái giữa lúc chờ. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

@Component({
  standalone: true,
  imports: [OlDataTable, ...OL_DATA_TABLE_TEMPLATES],
  template: `
    <!-- cardBreakpoint 0: các ca ở đây đo HÀNH VI BẢNG trên khối hẹp (tự ẩn cột, vùng chạm 44px); dạng thẻ có spec riêng. -->
    <ol-data-table
      [columns]="columns"
      [rows]="rows()"
      [total]="total()"
      [cardBreakpoint]="0"
      [mode]="mode()"
      [selectable]="selectable()"
      [(selectedKeys)]="selectedKeys"
      [fetchAll]="fetchAll()"
      (selectionChange)="changes.push($event)"
      (rowClick)="clicks.push($event)"
    >
      <ng-template olDataTableBulkActions let-rows let-keys="keys" let-count="count">
        <button type="button" class="bulk-delete">
          Xoá {{ count }} / {{ rows.length }} / {{ keys.join(',') }}
        </button>
      </ng-template>
    </ol-data-table>
  `,
})
class Host {
  readonly columns = COLUMNS;
  readonly rows = signal<Student[]>(makeRows(3));
  readonly total = signal<number | null>(6);
  readonly mode = signal<DataTableMode>('server');
  readonly selectable = signal(true);
  readonly selectedKeys = signal<DataTableRowKey[]>([]);
  readonly fetchAll = signal<(() => Promise<Student[]>) | null>(null);
  changes: Student[][] = [];
  clicks: DataTableRowClickEvent<Student>[] = [];
}

describe('OlDataTable — chọn nhiều', () => {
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
  const bodyRows = () => [...el.querySelectorAll('tbody ol-table-row')] as HTMLElement[];
  const rowCheckbox = (i: number) =>
    bodyRows()[i].querySelector('[data-ol-data-table-select-row] input') as HTMLInputElement;
  const pageCheckbox = () =>
    el.querySelector('[data-ol-data-table-select-page] input') as HTMLInputElement;
  const bulkBar = () => el.querySelector('[data-ol-data-table-bulk]') as HTMLElement | null;
  const selectAllButton = () =>
    el.querySelector('[data-ol-data-table-select-all] button') as HTMLButtonElement | null;
  const live = () => el.querySelector('[data-ol-data-table-live]')!.textContent!.trim();
  const bulkDelete = () =>
    el.querySelector('.bulk-delete')!.textContent!.replace(/\s+/g, ' ').trim();
  const setContainerWidth = async (width: number) => {
    (table() as unknown as { containerWidth: { set(v: number): void } }).containerWidth.set(width);
    await render();
  };
  const clickRowCell = (i: number) =>
    (bodyRows()[i].querySelectorAll('td')[1] as HTMLElement).click();

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    await render();
  });

  afterEach(() => fixture.destroy());

  it('không selectable thì không có cột chọn và thanh hàng loạt', async () => {
    host.selectable.set(false);
    await render();
    expect(el.querySelector('[data-ol-data-table-select-page]')).toBeNull();
    expect(el.querySelectorAll('colgroup col').length).toBe(2);
  });

  it('cột chọn 44px đứng đầu, ô có nhãn đọc màn hình theo tên dòng', () => {
    const cols = [...el.querySelectorAll('colgroup col')] as HTMLElement[];
    expect(cols.length).toBe(3);
    expect(cols[0].style.width).toBe('44px');
    expect(rowCheckbox(0).getAttribute('aria-label')).toBe('Chọn dòng Học sinh 1');
    expect(pageCheckbox().getAttribute('aria-label')).toBe('Chọn cả trang');
  });

  it('tick một dòng: selectedKeys + selectionChange + nền dòng + thanh "Đã chọn 1"', async () => {
    rowCheckbox(1).click();
    await render();
    expect(host.selectedKeys()).toEqual([2]);
    expect(host.changes.at(-1)!.map((r) => r.id)).toEqual([2]);
    expect(
      table()
        .selectedRows()
        .map((r) => r.id),
    ).toEqual([2]);
    expect(bodyRows()[1].hasAttribute('data-selected')).toBe(true);
    expect(bodyRows()[1].className).toContain('bg-brand-softer!');
    // Bảng không phải grid: KHÔNG gắn aria-selected lên dòng.
    expect(bodyRows()[1].hasAttribute('aria-selected')).toBe(false);
    expect(bulkBar()).not.toBeNull();
    expect(bulkBar()!.getAttribute('role')).toBe('region');
    expect(bulkBar()!.getAttribute('aria-label')).toBe('Thao tác hàng loạt');
    expect(bulkBar()!.textContent).toContain('Đã chọn 1');
    expect(live()).toBe('Đã chọn 1 dòng');
    // Template hàng loạt nhận rows + count.
    expect(el.querySelector('.bulk-delete')!.textContent!.trim()).toBe('Xoá 1 / 1 / 2');
  });

  it('bấm ô chọn KHÔNG phát rowClick', async () => {
    rowCheckbox(0).closest('label')!.click();
    await render();
    expect(host.clicks.length).toBe(0);
    expect(host.selectedKeys()).toEqual([1]);
  });

  it('bấm vùng ô chọn ngoài nhãn cũng bật/tắt (vùng chạm cả ô)', async () => {
    (bodyRows()[2].querySelector('td') as HTMLElement).click();
    await render();
    expect(host.selectedKeys()).toEqual([3]);
    expect(host.clicks.length).toBe(0);
  });

  it('chọn cả trang: indeterminate khi chọn một phần, tick hết khi chọn đủ', async () => {
    rowCheckbox(0).click();
    await render();
    expect(pageCheckbox().indeterminate).toBe(true);
    expect(pageCheckbox().checked).toBe(false);

    pageCheckbox().click();
    await render();
    expect(host.selectedKeys()).toEqual([1, 2, 3]);
    expect(pageCheckbox().indeterminate).toBe(false);
    expect(pageCheckbox().checked).toBe(true);

    pageCheckbox().click();
    await render();
    expect(host.selectedKeys()).toEqual([]);
    expect(bulkBar()).toBeNull();
    expect(live()).toBe('Đã bỏ chọn tất cả dòng');
  });

  it('giữ chọn qua trang server: sang trang 2 vẫn còn dòng trang 1, về trang 1 vẫn tick', async () => {
    rowCheckbox(0).click();
    await render();
    host.rows.set(makeRows(3, 4));
    await render();
    expect(
      table()
        .selectedRows()
        .map((r) => r.name),
    ).toEqual(['Học sinh 1']);
    expect(pageCheckbox().checked).toBe(false);
    expect(pageCheckbox().indeterminate).toBe(false);

    rowCheckbox(1).click();
    await render();
    expect(host.selectedKeys()).toEqual([1, 5]);
    expect(host.changes.at(-1)!.map((r) => r.id)).toEqual([1, 5]);

    host.rows.set(makeRows(3));
    await render();
    expect(rowCheckbox(0).checked).toBe(true);
    expect(
      table()
        .selectedRows()
        .map((r) => r.id),
    ).toEqual([1, 5]);
  });

  it('selectedKeys đặt từ app vẫn nhớ được dòng khi sang trang', async () => {
    host.selectedKeys.set([2]);
    await render();
    expect(rowCheckbox(1).checked).toBe(true);
    host.rows.set(makeRows(3, 4));
    await render();
    expect(
      table()
        .selectedRows()
        .map((r) => r.id),
    ).toEqual([2]);
    // App đặt khoá thì KHÔNG phát selectionChange.
    expect(host.changes.length).toBe(0);
  });

  it('đang có dòng chọn: bấm dòng = chọn/bỏ, KHÔNG phát rowClick', async () => {
    clickRowCell(0);
    await render();
    expect(host.clicks.length).toBe(1);

    rowCheckbox(0).click();
    await render();
    clickRowCell(1);
    await render();
    expect(host.selectedKeys()).toEqual([1, 2]);
    clickRowCell(0);
    await render();
    expect(host.selectedKeys()).toEqual([2]);
    expect(host.clicks.length).toBe(1);
  });

  it('đang chọn: Enter/Space trên dòng = chọn/bỏ, không phát rowClick', async () => {
    rowCheckbox(0).click();
    await render();
    const row = bodyRows()[2];
    row.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    await render();
    expect(host.selectedKeys()).toEqual([1, 3]);
    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await render();
    expect(host.selectedKeys()).toEqual([1]);
    expect(host.clicks.length).toBe(0);
  });

  it('"Bỏ chọn" xoá mọi dòng mọi trang', async () => {
    rowCheckbox(0).click();
    await render();
    host.rows.set(makeRows(3, 4));
    await render();
    rowCheckbox(0).click();
    await render();
    (el.querySelector('[data-ol-data-table-clear-selection] button') as HTMLElement).click();
    await render();
    expect(host.selectedKeys()).toEqual([]);
    expect(host.changes.at(-1)).toEqual([]);
    expect(table().selectedRows()).toEqual([]);
  });

  describe('"Chọn tất cả N"', () => {
    it('server không fetchAll: không có nút', async () => {
      rowCheckbox(0).click();
      await render();
      expect(selectAllButton()).toBeNull();
    });

    it('server có fetchAll: gọi đúng 1 lần, nút loading trong lúc chờ, chọn hết', async () => {
      const pending = deferred<Student[]>();
      let calls = 0;
      host.fetchAll.set(() => {
        calls++;
        return pending.promise;
      });
      rowCheckbox(0).click();
      await render();
      expect(selectAllButton()!.textContent).toContain('Chọn tất cả 6');

      selectAllButton()!.click();
      // Bấm lần hai lúc đang chờ: không gọi lại.
      void table().selectAllMatching();
      await render();
      expect(calls).toBe(1);
      expect(table().selectingAll()).toBe(true);
      expect(selectAllButton()!.disabled).toBe(true);

      pending.resolve(makeRows(6));
      // Chuỗi await trong selectAllMatching dài hơn một lượt whenStable.
      await render();
      await render();
      expect(table().selectingAll()).toBe(false);
      expect(host.selectedKeys()).toEqual([1, 2, 3, 4, 5, 6]);
      expect(host.changes.at(-1)!.length).toBe(6);
      expect(bulkBar()!.textContent).toContain('Đã chọn 6');
      // Đã chọn đủ tổng → hết nút.
      expect(selectAllButton()).toBeNull();
      // Dòng trang khác vẫn có trong selectedRows.
      expect(
        table()
          .selectedRows()
          .map((r) => r.id),
      ).toEqual([1, 2, 3, 4, 5, 6]);
    });

    it('fetchAll lỗi: giữ nguyên chọn, báo vùng live, Promise bị từ chối', async () => {
      host.fetchAll.set(() => Promise.reject(new Error('mạng')));
      rowCheckbox(0).click();
      await render();
      await expect(table().selectAllMatching()).rejects.toThrow('mạng');
      await render();
      expect(host.selectedKeys()).toEqual([1]);
      expect(table().selectingAll()).toBe(false);
      expect(live()).toBe('Không chọn được tất cả. Vui lòng thử lại.');
    });

    it('nút trên thanh khi fetchAll lỗi không để lọt lỗi chưa bắt', async () => {
      host.fetchAll.set(() => Promise.reject(new Error('mạng')));
      rowCheckbox(0).click();
      await render();
      selectAllButton()!.click();
      await render();
      await render();
      expect(host.selectedKeys()).toEqual([1]);
      expect(live()).toBe('Không chọn được tất cả. Vui lòng thử lại.');
    });

    it('client mode: chọn mọi dòng đang có, không cần fetchAll', async () => {
      host.mode.set('client');
      host.total.set(null);
      host.rows.set(makeRows(5));
      await render();
      rowCheckbox(0).click();
      await render();
      expect(selectAllButton()!.textContent).toContain('Chọn tất cả 5');
      selectAllButton()!.click();
      await render();
      await render();
      expect(host.selectedKeys()).toEqual([1, 2, 3, 4, 5]);
    });

    it('định dạng số theo vi-VN', async () => {
      host.total.set(12345);
      host.fetchAll.set(() => Promise.resolve([]));
      rowCheckbox(0).click();
      await render();
      expect(selectAllButton()!.textContent).toContain('Chọn tất cả 12.345');
    });
  });

  it('fetchAll có trần: chọn đủ phần lấy được thì nút "Chọn tất cả" ẩn, bỏ bớt thì hiện lại', async () => {
    host.fetchAll.set(() => Promise.resolve(makeRows(4)));
    rowCheckbox(0).click();
    await render();
    await table().selectAllMatching();
    await render();
    expect(host.selectedKeys().length).toBe(4);
    expect(selectAllButton()).toBeNull();
    rowCheckbox(0).click();
    await render();
    expect(selectAllButton()).not.toBeNull();
  });

  describe('"Chọn tất cả N" — chờ fetchAll', () => {
    const startSelectAll = async () => {
      const pending = deferred<Student[]>();
      let calls = 0;
      host.fetchAll.set(() => {
        calls++;
        return pending.promise;
      });
      rowCheckbox(0).click();
      await render();
      const done = table().selectAllMatching();
      await render();
      return { pending, done, calls: () => calls };
    };

    it('bấm "Bỏ chọn" lúc đang chờ: kết quả về KHÔNG chọn lại hết', async () => {
      const { pending, done } = await startSelectAll();
      table().clearSelection();
      await render();
      const emits = host.changes.length;
      pending.resolve(makeRows(6));
      await done;
      await render();
      expect(host.selectedKeys()).toEqual([]);
      expect(host.changes.length).toBe(emits);
      expect(bulkBar()).toBeNull();
    });

    it('chọn thêm dòng lúc đang chờ: giữ thao tác mới, bỏ kết quả', async () => {
      const { pending, done } = await startSelectAll();
      rowCheckbox(1).click();
      await render();
      pending.resolve(makeRows(6));
      await done;
      await render();
      expect(host.selectedKeys()).toEqual([1, 2]);
    });

    it('sang trang (rows đổi) lúc đang chờ: bỏ kết quả', async () => {
      const { pending, done } = await startSelectAll();
      host.rows.set(makeRows(3, 4));
      await render();
      pending.resolve(makeRows(6));
      await done;
      await render();
      expect(host.selectedKeys()).toEqual([1]);
    });

    it('gọi lại khi đang chạy: trả CHÍNH Promise đang chạy, fetchAll một lần', async () => {
      const { pending, done, calls } = await startSelectAll();
      const again = table().selectAllMatching();
      expect(again).toBe(done);
      expect(calls()).toBe(1);
      pending.resolve(makeRows(6));
      await again;
      await render();
      expect(host.selectedKeys()).toEqual([1, 2, 3, 4, 5, 6]);
      // Xong rồi thì lần gọi sau chạy mới.
      expect(table().selectAllMatching()).not.toBe(done);
    });

    it('bảng huỷ lúc đang chờ: không phát, không cảnh báo (NG0953)', async () => {
      const warn = vi.spyOn(console, 'warn');
      const { pending, done } = await startSelectAll();
      const emits = host.changes.length;
      fixture.destroy();
      pending.resolve(makeRows(6));
      await done;
      expect(host.changes.length).toBe(emits);
      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });
  });

  describe('khoá', () => {
    it('selectedKeys có khoá chưa từng thấy dòng: count/keys theo khoá, rows chỉ dòng đã thấy', async () => {
      host.selectedKeys.set([1, 99]);
      await render();
      expect(el.querySelector('[data-ol-data-table-bulk-count]')!.textContent).toContain(
        'Đã chọn 2',
      );
      expect(bulkDelete()).toBe('Xoá 2 / 1 / 1,99');
    });

    it('rowKey trùng: chọn cả trang chỉ thêm mỗi khoá một lần, "Đã chọn 2"', async () => {
      host.total.set(null);
      host.rows.set([
        { id: 1, name: 'A', score: 5 },
        { id: 1, name: 'B', score: 6 },
        { id: 2, name: 'C', score: 7 },
      ]);
      await render();
      pageCheckbox().click();
      await render();
      expect(host.selectedKeys()).toEqual([1, 2]);
      expect(live()).toBe('Đã chọn 2 dòng');
      expect(el.querySelector('[data-ol-data-table-bulk-count]')!.textContent).toContain(
        'Đã chọn 2',
      );
      expect(pageCheckbox().checked).toBe(true);
    });

    it('dòng thiếu khoá: ô chọn bị khoá, cảnh báo một lần, chọn cả trang / tất cả bỏ qua', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const noKey = (name: string) => ({ name, score: 5 }) as unknown as Student;
      host.total.set(null);
      host.mode.set('client');
      host.rows.set([{ id: 1, name: 'A', score: 5 }, noKey('X'), noKey('Y')]);
      await render();
      await render();
      expect(rowCheckbox(0).disabled).toBe(false);
      expect(rowCheckbox(1).disabled).toBe(true);
      expect(rowCheckbox(2).disabled).toBe(true);
      const missingWarnings = warn.mock.calls.filter((c) => String(c[0]).includes('rowKey'));
      expect(missingWarnings.length).toBe(1);

      pageCheckbox().click();
      await render();
      expect(host.selectedKeys()).toEqual([1]);
      expect(pageCheckbox().checked).toBe(true);

      // Bấm dòng thiếu khoá khi đang chọn: không chọn được.
      clickRowCell(1);
      await render();
      expect(host.selectedKeys()).toEqual([1]);

      await table().selectAllMatching();
      await render();
      expect(host.selectedKeys()).toEqual([1]);

      // Đổi rows vẫn chỉ cảnh báo một lần.
      host.rows.set([noKey('Z')]);
      await render();
      expect(warn.mock.calls.filter((c) => String(c[0]).includes('rowKey')).length).toBe(1);
      warn.mockRestore();
    });
  });

  describe('thanh hàng loạt khối hẹp', () => {
    it('375px: hàng 1 có "Chọn tất cả" (chữ ngắn, số ở sr-only) + ✕; hàng 2 chỉ nút app, cuộn ngang', async () => {
      host.fetchAll.set(() => Promise.resolve(makeRows(6)));
      await setContainerWidth(375);
      rowCheckbox(0).click();
      await render();
      const bar = bulkBar()!;
      const rowsOfBar = [...bar.children] as HTMLElement[];
      expect(rowsOfBar.length).toBe(2);
      const [summary, actions] = rowsOfBar;
      expect(summary.querySelector('[data-ol-data-table-select-all]')).not.toBeNull();
      expect(summary.querySelector('[data-ol-data-table-clear-selection]')).not.toBeNull();
      const selectAll = selectAllButton()!;
      expect(selectAll.textContent!.replace(/\s+/g, ' ').trim()).toBe('Chọn tất cả 6');
      expect(selectAll.querySelector('.sr-only')!.textContent!.trim()).toBe('6');
      expect(actions.hasAttribute('data-ol-data-table-bulk-actions')).toBe(true);
      expect(actions.querySelector('[data-ol-data-table-select-all]')).toBeNull();
      expect(actions.className).toContain('overflow-x-auto');
      expect(actions.className).not.toContain('flex-wrap');
    });

    it('600px: chữ đủ "Chọn tất cả N" (không sr-only)', async () => {
      host.fetchAll.set(() => Promise.resolve(makeRows(6)));
      await setContainerWidth(600);
      rowCheckbox(0).click();
      await render();
      expect(selectAllButton()!.querySelector('.sr-only')).toBeNull();
      expect(selectAllButton()!.textContent).toContain('Chọn tất cả 6');
    });

    it('690px dùng chuột: một hàng, nút nhỏ, ✕ cuối thanh', async () => {
      host.fetchAll.set(() => Promise.resolve(makeRows(6)));
      await setContainerWidth(690);
      rowCheckbox(0).click();
      await render();
      const [summary, actions] = [...bulkBar()!.children] as HTMLElement[];
      expect(bulkBar()!.className).toContain('flex-nowrap');
      expect(summary.classList.contains('contents')).toBe(true);
      expect(summary.className).toContain('clear-selection]]:order-last');
      expect(actions.className).toContain('flex-1');
      expect(selectAllButton()!.className).toContain('h-9');
    });

    it('thanh dính đáy theo --ol-data-table-sticky-bottom (mặc định 0px)', async () => {
      rowCheckbox(0).click();
      await render();
      expect(bulkBar()!.getAttribute('style') ?? '').toContain(
        'var(--ol-data-table-sticky-bottom, 0px)',
      );
      expect(bulkBar()!.className).not.toContain('bottom-0');
    });

    it('690px cảm ứng: giữ hai hàng, nút to cho ngón tay', async () => {
      (table() as unknown as { coarsePointer: { set(v: boolean): void } }).coarsePointer.set(true);
      host.fetchAll.set(() => Promise.resolve(makeRows(6)));
      await setContainerWidth(690);
      rowCheckbox(0).click();
      await render();
      const [summary, actions] = [...bulkBar()!.children] as HTMLElement[];
      expect(bulkBar()!.className).toContain('flex-wrap');
      expect(summary.className).toContain('w-full');
      expect(actions.className).toContain('w-full');
      expect(selectAllButton()!.className).toContain('h-12');
    });
  });
});

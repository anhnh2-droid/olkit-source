import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlDataTable } from './data-table.component';
import { buildExportTable, normalizeExportValue } from './data-table-export';
import type {
  DataTableColumn,
  DataTableExportEvent,
  DataTableMode,
  DataTableRowKey,
} from './data-table.types';

interface Student {
  id: number;
  name: string;
  score: number | null;
  joinedAt: Date;
  tags: string[];
}

const makeRows = (count: number, start = 1): Student[] =>
  Array.from({ length: count }, (_, i) => ({
    id: start + i,
    name: `Học sinh ${start + i}`,
    score: i === 1 ? null : 5 + i,
    joinedAt: new Date(Date.UTC(2026, 0, start + i)),
    tags: ['a', 'b'],
  }));

const COLUMNS: DataTableColumn<Student>[] = [
  { key: 'name', label: 'Họ tên', required: true },
  // Tự ẩn khi khối hẹp — file xuất vẫn phải có.
  { key: 'score', label: 'Điểm', width: 80, hidePriority: 1 },
  { key: 'joinedAt', label: 'Ngày vào', width: 120 },
  {
    key: 'grade',
    label: 'Xếp loại',
    width: 100,
    value: (r) => ((r.score ?? 0) >= 6 ? 'Khá' : 'TB'),
    exportValue: (r) => ((r.score ?? 0) >= 6 ? 'K' : undefined),
  },
  { key: 'tags', label: 'Nhãn', width: 100 },
  // Người dùng tắt → không xuất.
  { key: 'secret', label: 'Ẩn', width: 100, defaultHidden: true, value: () => 'x' },
];

@Component({
  standalone: true,
  imports: [OlDataTable],
  template: `
    <ol-data-table
      [columns]="columns()"
      [rows]="rows()"
      [total]="20"
      [mode]="mode()"
      [selectable]="true"
      [showIndex]="true"
      [rowMenu]="menu"
      [(selectedKeys)]="selectedKeys"
      [fetchAll]="fetchAll()"
      [filters]="filters()"
      (exportRequest)="exports.push($event)"
      (exportCancel)="cancelled = cancelled + 1"
    />
  `,
})
class Host {
  readonly columns = signal(COLUMNS);
  readonly rows = signal<Student[]>(makeRows(3));
  readonly mode = signal<DataTableMode>('server');
  readonly selectedKeys = signal<DataTableRowKey[]>([]);
  readonly fetchAll = signal<(() => Promise<Student[]>) | null>(null);
  readonly menu = () => [{ id: 'edit', label: 'Sửa' }];
  readonly filters = signal<Record<string, unknown[]>>({});
  cancelled = 0;
  exports: DataTableExportEvent<Student>[] = [];
}

describe('normalizeExportValue', () => {
  it('giữ kiểu nguyên thuỷ, undefined/null → null, Date → ISO, object → String', () => {
    expect(normalizeExportValue('a')).toBe('a');
    expect(normalizeExportValue(0)).toBe(0);
    expect(normalizeExportValue(false)).toBe(false);
    expect(normalizeExportValue(undefined)).toBeNull();
    expect(normalizeExportValue(null)).toBeNull();
    expect(normalizeExportValue(new Date(Date.UTC(2026, 11, 8)))).toBe('2026-12-08T00:00:00.000Z');
    expect(normalizeExportValue(new Date('hỏng'))).toBeNull();
    expect(normalizeExportValue(['a', 'b'])).toBe('a,b');
    expect(normalizeExportValue(10n)).toBe('10');
  });

  it('buildExportTable: exportValue → value → row[key]', () => {
    const { headers, values } = buildExportTable(makeRows(1), COLUMNS.slice(0, 4));
    expect(headers).toEqual(['Họ tên', 'Điểm', 'Ngày vào', 'Xếp loại']);
    expect(values).toEqual([['Học sinh 1', 5, '2026-01-01T00:00:00.000Z', null]]);
  });
});

describe('OlDataTable — xuất', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const table = (): OlDataTable<Student> =>
    fixture.debugElement.children[0].componentInstance as OlDataTable<Student>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    await render();
  });

  afterEach(() => fixture.destroy());

  const EXPECTED_HEADERS = ['Họ tên', 'Điểm', 'Ngày vào', 'Xếp loại', 'Nhãn'];

  it("'page': dòng đang hiện, cột người dùng bật (bỏ cột hệ thống + cột tắt)", async () => {
    await table().requestExport('page');
    const event = host.exports.at(-1)!;
    expect(event.scope).toBe('page');
    expect(event.rows.map((r) => r.id)).toEqual([1, 2, 3]);
    expect(event.headers).toEqual(EXPECTED_HEADERS);
    expect(event.values[0]).toEqual(['Học sinh 1', 5, '2026-01-01T00:00:00.000Z', null, 'a,b']);
    expect(event.values[1][1]).toBeNull();
    expect(event.values[2][3]).toBe('K');
  });

  it("'page': cột tự ẩn vì khối hẹp vẫn được xuất", async () => {
    // Giả lập khối hẹp: cột Điểm có hidePriority nên bị tự ẩn.
    (table() as unknown as { containerWidth: { set(v: number): void } }).containerWidth.set(500);
    await render();
    expect(
      table()
        .autoHiddenColumns()
        .map((c) => c.key),
    ).toContain('score');
    await table().requestExport('page');
    expect(host.exports.at(-1)!.headers).toEqual(EXPECTED_HEADERS);
  });

  it("'selected': dòng đã chọn, kể cả dòng trang khác", async () => {
    host.selectedKeys.set([2]);
    await render();
    host.rows.set(makeRows(3, 4));
    host.selectedKeys.set([2, 5]);
    await render();
    await table().requestExport('selected');
    const event = host.exports.at(-1)!;
    expect(event.scope).toBe('selected');
    expect(event.rows.map((r) => r.id)).toEqual([2, 5]);
    expect(event.values.map((v) => v[0])).toEqual(['Học sinh 2', 'Học sinh 5']);
  });

  it("'all' server: gọi fetchAll, bật cờ exporting trong lúc chờ", async () => {
    let resolve!: (rows: Student[]) => void;
    host.fetchAll.set(() => new Promise((r) => (resolve = r)));
    await render();
    const done = table().requestExport('all');
    expect(table().exporting()).toBe(true);
    resolve(makeRows(20));
    await done;
    expect(table().exporting()).toBe(false);
    const event = host.exports.at(-1)!;
    expect(event.scope).toBe('all');
    expect(event.rows.length).toBe(20);
    expect(event.values.length).toBe(20);
  });

  it("'all': cột đổi trong lúc chờ thì file vẫn theo cột lúc bấm xuất", async () => {
    let resolve!: (rows: Student[]) => void;
    host.fetchAll.set(() => new Promise((r) => (resolve = r)));
    await render();
    const done = table().requestExport('all');
    host.columns.set([{ key: 'id', label: 'Mã' }]);
    await render();
    resolve(makeRows(1));
    await done;
    expect(host.exports.at(-1)!.headers).toEqual([
      'Họ tên',
      'Điểm',
      'Ngày vào',
      'Xếp loại',
      'Nhãn',
    ]);
  });

  it("'all': bộ lọc đổi trong lúc chờ thì bỏ kết quả cũ và báo cho app", async () => {
    let resolve!: (rows: Student[]) => void;
    host.fetchAll.set(() => new Promise((r) => (resolve = r)));
    await render();
    const done = table().requestExport('all');
    host.filters.set({ grade: ['K'] });
    await render();
    resolve(makeRows(20));
    await done;
    expect(host.exports).toEqual([]);
    expect(host.cancelled).toBe(1);
    expect(table().exporting()).toBe(false);
  });

  it("'all' fetchAll lỗi: không phát, Promise bị từ chối, báo vùng live", async () => {
    host.fetchAll.set(() => Promise.reject(new Error('hết giờ')));
    await render();
    await expect(table().requestExport('all')).rejects.toThrow('hết giờ');
    await render();
    expect(host.exports.length).toBe(0);
    expect(table().exporting()).toBe(false);
    expect(
      fixture.nativeElement.querySelector('[data-ol-data-table-live]').textContent.trim(),
    ).toBe('Không xuất được dữ liệu. Vui lòng thử lại.');
  });

  it("'all' server không fetchAll: từ chối, không phát", async () => {
    await expect(table().requestExport('all')).rejects.toThrow(/fetchAll/);
    expect(host.exports.length).toBe(0);
  });

  it("'all' client không fetchAll: mọi dòng đang có", async () => {
    host.mode.set('client');
    host.rows.set(makeRows(7));
    await render();
    await table().requestExport('all');
    expect(host.exports.at(-1)!.rows.length).toBe(7);
  });

  it("'all' gọi lại khi đang chạy: trả chính Promise, một lần phát, exporting giữ tới khi xong", async () => {
    let resolve!: (rows: Student[]) => void;
    let calls = 0;
    host.fetchAll.set(() => {
      calls++;
      return new Promise((r) => (resolve = r));
    });
    await render();
    const first = table().requestExport('all');
    const second = table().requestExport('all');
    expect(second).toBe(first);
    expect(calls).toBe(1);
    expect(table().exporting()).toBe(true);
    resolve(makeRows(4));
    await second;
    expect(table().exporting()).toBe(false);
    expect(host.exports.filter((e) => e.scope === 'all').length).toBe(1);
  });

  it("'all' bảng huỷ lúc đang chờ: không phát, không cảnh báo (NG0953)", async () => {
    const warn = vi.spyOn(console, 'warn');
    let resolve!: (rows: Student[]) => void;
    host.fetchAll.set(() => new Promise((r) => (resolve = r)));
    await render();
    const done = table().requestExport('all');
    fixture.destroy();
    resolve(makeRows(4));
    await done;
    expect(host.exports.length).toBe(0);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});

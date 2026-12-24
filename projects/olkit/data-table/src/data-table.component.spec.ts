import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlDataTable } from './data-table.component';
import { OL_DATA_TABLE_TEMPLATES } from './data-table-templates';
import type {
  DataTableColumn,
  DataTableDensity,
  DataTablePageEvent,
  DataTableRowClickEvent,
  DataTableRowKey,
  DataTableSort,
} from './data-table.types';

interface Student {
  id: number;
  name: string;
  className: string;
  email: string | null;
  score: number;
}

const makeRows = (count: number, start = 1): Student[] =>
  Array.from({ length: count }, (_, i) => ({
    id: start + i,
    name: `Học sinh ${start + i}`,
    className: `10A${(i % 3) + 1}`,
    email: i === 1 ? null : `hs${start + i}@truong.vn`,
    score: 5 + (i % 5),
  }));

const COLUMNS: DataTableColumn<Student>[] = [
  { key: 'name', label: 'Họ tên', required: true },
  { key: 'className', label: 'Lớp', width: 100, sortKey: 'class_name' },
  { key: 'email', label: 'Email', width: 220, hidePriority: 2 },
  { key: 'score', label: 'Điểm', width: 80, align: 'end', sortKey: 'score', hidePriority: 1 },
  { key: 'note', label: 'Ghi chú', width: 160, defaultHidden: true, value: () => 'ghi chú' },
];

@Component({
  standalone: true,
  imports: [OlDataTable, ...OL_DATA_TABLE_TEMPLATES],
  template: `
    <!-- cardBreakpoint 0: các ca ở đây đo HÀNH VI BẢNG trên khối hẹp (tự ẩn cột, vùng chạm 44px); dạng thẻ có spec riêng. -->
    <ol-data-table
      [columns]="columns()"
      [cardBreakpoint]="0"
      [rows]="rows()"
      [total]="total()"
      [(pageIndex)]="pageIndex"
      [(pageSize)]="pageSize"
      [(sort)]="sort"
      [(hiddenColumns)]="hiddenColumns"
      [loading]="loading()"
      [loadingMode]="loadingMode()"
      [error]="error()"
      [activeKey]="activeKey()"
      [showIndex]="showIndex()"
      [indexOffset]="indexOffset()"
      [density]="density()"
      [height]="height()"
      emptyTitle="Chưa có học sinh"
      ariaLabel="Danh sách học sinh"
      (rowClick)="clicks.push($event)"
      (pageChange)="pages.push($event)"
      (retry)="retries = retries + 1"
    >
      <ng-template olDataTableCell="className" let-row let-value="value" let-index="index">
        <span class="class-chip">{{ value }}#{{ index }}</span>
        <button type="button" class="edit-btn">Sửa {{ row.name }}</button>
        <div role="combobox" class="fake-select"><span class="inner">Chọn</span></div>
        <a href="#" class="row-link" (click)="$event.preventDefault()">Xem</a>
        <input class="row-input" />
      </ng-template>
      <ng-template olDataTableHeader="score"><b class="score-head">Điểm TB</b></ng-template>
      @if (customStates()) {
        <ng-template olDataTableEmpty><p class="custom-empty">Trống trơn</p></ng-template>
        <ng-template olDataTableError let-err
          ><p class="custom-error">Lỗi: {{ err }}</p></ng-template
        >
      }
    </ol-data-table>
  `,
})
class Host {
  readonly columns = signal<DataTableColumn<Student>[]>(COLUMNS);
  readonly rows = signal<Student[]>(makeRows(3));
  readonly total = signal<number | null>(120);
  readonly pageIndex = signal(1);
  readonly pageSize = signal(20);
  readonly sort = signal<DataTableSort | null>(null);
  readonly hiddenColumns = signal<string[] | null>(null);
  readonly loading = signal(false);
  readonly loadingMode = signal<'keep' | 'skeleton'>('keep');
  readonly error = signal<string | null>(null);
  readonly activeKey = signal<DataTableRowKey | null>(null);
  readonly showIndex = signal(false);
  readonly indexOffset = signal<number | null>(null);
  readonly density = signal<DataTableDensity>('default');
  readonly height = signal<number | null>(null);
  readonly customStates = signal(false);
  clicks: DataTableRowClickEvent<Student>[] = [];
  pages: DataTablePageEvent[] = [];
  retries = 0;
}

@Component({
  standalone: true,
  imports: [OlDataTable],
  template: `<ol-data-table [columns]="columns" [rows]="rows" />`,
})
class PlainHost {
  readonly columns = COLUMNS;
  readonly rows = makeRows(2);
}

/** ResizeObserver giả: giữ callback để test tự "đổi bề rộng" khối. */
class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  observed: Element[] = [];
  disconnected = false;
  constructor(private readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }
  observe(el: Element): void {
    this.observed.push(el);
  }
  unobserve(): void {}
  disconnect(): void {
    this.disconnected = true;
  }
  resize(width: number): void {
    this.callback(
      [{ contentRect: { width } } as unknown as ResizeObserverEntry],
      this as unknown as ResizeObserver,
    );
  }
}

describe('OlDataTable', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const headers = () => [...el.querySelectorAll('thead th')].map((th) => th.textContent!.trim());
  const bodyRows = () => [...el.querySelectorAll('tbody ol-table-row')] as HTMLElement[];
  const table = (): OlDataTable<Student> =>
    fixture.debugElement.children[0].componentInstance as OlDataTable<Student>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    await render();
  });

  describe('cột và ô', () => {
    it('vẽ tiêu đề theo cột đang hiện, bỏ cột defaultHidden', () => {
      expect(headers()).toEqual(['Họ tên', 'Lớp', 'Email', 'Điểm TB']);
      expect(el.querySelectorAll('colgroup col').length).toBe(4);
      expect(
        [...el.querySelectorAll('thead th')].every((th) => th.getAttribute('scope') === 'col'),
      ).toBe(true);
    });

    it('table có aria-label', () => {
      expect(el.querySelector('table')!.getAttribute('aria-label')).toBe('Danh sách học sinh');
    });

    it('ô mặc định in row[key]; rỗng → "–" chữ mờ', () => {
      const cells = bodyRows()[1].querySelectorAll('td');
      expect(cells[0].textContent!.trim()).toBe('Học sinh 2');
      const blank = cells[2].querySelector('.text-fg-disabled');
      expect(blank?.textContent).toBe('–');
    });

    it('value() thắng row[key]', async () => {
      host.hiddenColumns.set([]);
      await render();
      const cells = bodyRows()[0].querySelectorAll('td');
      expect(cells[4].textContent!.trim()).toBe('ghi chú');
    });

    it('template ô nhận row, value, index', () => {
      const chips = [...el.querySelectorAll('.class-chip')].map((n) => n.textContent);
      expect(chips).toEqual(['10A1#0', '10A2#1', '10A3#2']);
      expect(el.querySelector('.edit-btn')!.textContent).toContain('Học sinh 1');
    });

    it('căn phải theo align: end', () => {
      expect(bodyRows()[0].querySelectorAll('td')[3].className).toContain('text-end');
    });
  });

  describe('hiddenColumns', () => {
    it('danh sách tường minh thắng defaultHidden, required không ẩn được', async () => {
      host.hiddenColumns.set(['name', 'email']);
      await render();
      expect(headers()).toEqual(['Họ tên', 'Lớp', 'Điểm TB', 'Ghi chú']);
    });

    it('toggleColumn ghi danh sách tường minh vào model', async () => {
      table().toggleColumn('note');
      await render();
      expect(host.hiddenColumns()).toEqual([]);
      expect(headers()).toContain('Ghi chú');
      table().toggleColumn('name'); // required: không đổi
      expect(host.hiddenColumns()).toEqual([]);
      table().toggleColumn('email');
      expect(host.hiddenColumns()).toEqual(['email']);
    });
  });

  describe('sắp xếp', () => {
    const sortButton = (label: string) =>
      ([...el.querySelectorAll('thead th button')] as HTMLButtonElement[]).find(
        (b) => b.textContent!.trim() === label,
      ) ?? null;
    const thOf = (label: string) => sortButton(label)!.closest('th')!;

    it('tên nút sắp xếp lấy từ nội dung (không aria-label đè), gợi ý qua aria-describedby dùng chung', () => {
      const buttons = [...el.querySelectorAll('thead th button')];
      expect(buttons.length).toBe(2);
      const ids = new Set(buttons.map((b) => b.getAttribute('aria-describedby')));
      expect(ids.size).toBe(1);
      for (const b of buttons) expect(b.hasAttribute('aria-label')).toBe(false);
      const hints = el.querySelectorAll(`[id="${[...ids][0]}"]`);
      expect(hints.length).toBe(1);
      expect(hints[0].className).toContain('sr-only');
    });

    it('vòng focus nút sắp xếp dùng outline brand như dòng (không ring nhạt)', () => {
      const cls = sortButton('Lớp')!.className;
      expect(cls).toContain('focus-visible:outline-brand');
      expect(cls).not.toContain('ring-brand-subtle');
    });

    it('chỉ cột có sortKey mới có nút và aria-sort', () => {
      expect(sortButton('Lớp')).toBeTruthy();
      expect(sortButton('Họ tên')).toBeNull();
      const nameTh = el.querySelectorAll('thead th')[0];
      expect(nameTh.hasAttribute('aria-sort')).toBe(false);
      expect(thOf('Lớp').getAttribute('aria-sort')).toBe('none');
    });

    it('chu kỳ tăng → giảm → bỏ, aria-sort theo', async () => {
      sortButton('Lớp')!.click();
      await render();
      expect(host.sort()).toEqual({ key: 'class_name', direction: 'asc' });
      expect(thOf('Lớp').getAttribute('aria-sort')).toBe('ascending');

      sortButton('Lớp')!.click();
      await render();
      expect(host.sort()).toEqual({ key: 'class_name', direction: 'desc' });
      expect(thOf('Lớp').getAttribute('aria-sort')).toBe('descending');

      sortButton('Lớp')!.click();
      await render();
      expect(host.sort()).toBeNull();
      expect(thOf('Lớp').getAttribute('aria-sort')).toBe('none');
    });

    it('bấm cột khác đang sắp bắt đầu lại từ tăng; server không tự sắp dòng', async () => {
      host.sort.set({ key: 'class_name', direction: 'desc' });
      await render();
      sortButton('Điểm TB')!.click();
      await render();
      expect(host.sort()).toEqual({ key: 'score', direction: 'asc' });
      expect(thOf('Lớp').getAttribute('aria-sort')).toBe('none');
      // Dòng giữ nguyên thứ tự truyền vào.
      expect(bodyRows().map((r) => r.querySelector('td')!.textContent!.trim())).toEqual([
        'Học sinh 1',
        'Học sinh 2',
        'Học sinh 3',
      ]);
    });

    it('nút sắp xếp vẫn dùng template tiêu đề', () => {
      expect(sortButton('Điểm TB')!.querySelector('.score-head')).toBeTruthy();
    });
  });

  describe('phân trang', () => {
    const pageButton = (n: number) =>
      el.querySelector(`ol-pagination button[aria-label="Trang ${n}"]`) as HTMLButtonElement;

    it('bấm số trang: đổi pageIndex và phát pageChange một lần', async () => {
      pageButton(3).click();
      await render();
      expect(host.pageIndex()).toBe(3);
      expect(host.pages).toEqual([{ pageIndex: 3, pageSize: 20 }]);
    });

    it('đổi cỡ trang: về trang 1, pageChange chỉ phát MỘT lần', async () => {
      host.pageIndex.set(4);
      await render();
      const select = el.querySelector(
        'ol-pagination select[aria-label="Số dòng mỗi trang"]',
      ) as HTMLSelectElement;
      select.value = select.options[1].value; // 50
      select.dispatchEvent(new Event('change'));
      await render();
      expect(host.pageSize()).toBe(50);
      expect(host.pageIndex()).toBe(1);
      expect(host.pages).toEqual([{ pageIndex: 1, pageSize: 50 }]);
    });

    it('hiện tổng bản ghi từ total', () => {
      expect(el.querySelector('ol-pagination')!.textContent).toContain('120');
    });

    it('không có dòng (total 0) thì không có chân trang', async () => {
      host.rows.set([]);
      host.total.set(0);
      await render();
      expect(el.querySelector('ol-pagination')).toBeNull();
    });
  });

  describe('STT', () => {
    const numbers = () => bodyRows().map((r) => r.querySelector('td')!.textContent!.trim());

    it('theo (pageIndex − 1) × pageSize', async () => {
      host.showIndex.set(true);
      host.pageIndex.set(3);
      await render();
      expect(el.querySelector('thead th')!.textContent!.trim()).toBe('STT');
      expect(numbers()).toEqual(['41', '42', '43']);
      expect(bodyRows()[0].querySelector('td')!.className).toContain('tabular-nums');
    });

    it('indexOffset thắng công thức trang', async () => {
      host.showIndex.set(true);
      host.pageIndex.set(3);
      host.indexOffset.set(5);
      await render();
      expect(numbers()).toEqual(['6', '7', '8']);
    });
  });

  describe('rowClick', () => {
    it('dòng có tabindex khi có người nghe', () => {
      expect(bodyRows()[0].getAttribute('tabindex')).toBe('0');
      expect(bodyRows()[0].className).toContain('cursor-pointer');
    });

    it('bấm chuột vào ô phát rowClick kèm row + index', async () => {
      (bodyRows()[1].querySelector('td') as HTMLElement).click();
      expect(host.clicks.length).toBe(1);
      expect(host.clicks[0].row.id).toBe(2);
      expect(host.clicks[0].index).toBe(1);
    });

    it('bấm nút trong ô KHÔNG phát rowClick', () => {
      (bodyRows()[0].querySelector('.edit-btn') as HTMLElement).click();
      expect(host.clicks.length).toBe(0);
    });

    it('bấm combobox (ol-select), liên kết, ô nhập trong ô KHÔNG phát rowClick', () => {
      const row = bodyRows()[0];
      (row.querySelector('.fake-select .inner') as HTMLElement).click();
      (row.querySelector('.row-link') as HTMLElement).click();
      (row.querySelector('.row-input') as HTMLElement).click();
      expect(host.clicks.length).toBe(0);
      // Dòng tự có tabindex=0 nhưng không vì thế mà chặn chính nó.
      (row.querySelector('.class-chip') as HTMLElement).click();
      expect(host.clicks.length).toBe(1);
    });

    it('đang bôi chọn chữ trong dòng thì bấm không phát rowClick', () => {
      const cell = bodyRows()[0].querySelector('td') as HTMLElement;
      const selection = window.getSelection()!;
      const range = document.createRange();
      range.selectNodeContents(cell);
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        expect(selection.toString()).toContain('Học sinh 1');
        cell.click();
        expect(host.clicks.length).toBe(0);
      } finally {
        selection.removeAllRanges();
      }
      cell.click();
      expect(host.clicks.length).toBe(1);
    });

    it('vùng chọn chữ nằm NGOÀI dòng không chặn rowClick', () => {
      const outside = document.createElement('p');
      outside.textContent = 'chữ ngoài bảng';
      document.body.appendChild(outside);
      const selection = window.getSelection()!;
      const range = document.createRange();
      range.selectNodeContents(outside);
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        (bodyRows()[0].querySelector('td') as HTMLElement).click();
        expect(host.clicks.length).toBe(1);
      } finally {
        selection.removeAllRanges();
        outside.remove();
      }
    });

    it('Enter và Space trên dòng phát rowClick; Space chặn cuộn trang', () => {
      const row = bodyRows()[2];
      row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
      row.dispatchEvent(space);
      expect(host.clicks.map((c) => c.row.id)).toEqual([3, 3]);
      expect(space.defaultPrevented).toBe(true);
    });

    it('phím trên phần tử con (nút trong ô) không phát rowClick', () => {
      const btn = bodyRows()[0].querySelector('.edit-btn') as HTMLElement;
      btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(host.clicks.length).toBe(0);
    });

    it('không ai nghe rowClick: dòng không nhận focus, không con trỏ tay', async () => {
      const plain = TestBed.createComponent(PlainHost);
      plain.detectChanges();
      await plain.whenStable();
      const row = plain.nativeElement.querySelector('tbody ol-table-row') as HTMLElement;
      expect(row.hasAttribute('tabindex')).toBe(false);
      expect(row.className).not.toContain('cursor-pointer');
    });
  });

  describe('activeKey', () => {
    it('tô dòng đang xem bằng nền token + aria-current, KHÔNG aria-selected', async () => {
      host.activeKey.set(2);
      await render();
      const rows = bodyRows();
      expect(rows[1].className).toContain('bg-brand-softer');
      expect(rows[1].getAttribute('aria-current')).toBe('true');
      expect(rows[1].hasAttribute('aria-selected')).toBe(false);
      // Dòng đang xem không bật nền rê chuột (đè nền brand).
      expect(rows[1].className).not.toContain('hover:bg-neutral-tertiary');
      expect(rows[0].className).not.toContain('bg-brand-softer');
      expect(rows[0].hasAttribute('aria-current')).toBe(false);
      for (const r of rows) expect(r.hasAttribute('aria-selected')).toBe(false);
    });

    it('dòng mang role="row" tường minh', async () => {
      for (const r of bodyRows()) expect(r.getAttribute('role')).toBe('row');
      host.loading.set(true);
      await render();
      for (const r of bodyRows()) expect(r.getAttribute('role')).toBe('row');
    });

    it('so khoá dạng chuỗi với số', async () => {
      host.activeKey.set('3');
      await render();
      expect(bodyRows()[2].getAttribute('aria-current')).toBe('true');
    });
  });

  describe('mật độ', () => {
    it('đệm dọc của ô đổi theo density', async () => {
      const firstCell = () => bodyRows()[0].querySelector('td')!.className;
      expect(firstCell()).toContain('py-3.5');
      host.density.set('comfortable');
      await render();
      // 18 + 20 + 18 = 56px; `py-4` cũ chỉ ra 52px.
      expect(firstCell().split(' ')).toContain('py-4.5');
      host.density.set('compact');
      await render();
      expect(firstCell()).toContain('py-2.5');
    });
  });

  describe('trạng thái', () => {
    it('loading: xương đúng số cột đang hiện, aria-busy, không có dòng thật', async () => {
      host.showIndex.set(true);
      host.rows.set([]);
      host.loading.set(true);
      await render();
      expect(el.querySelector('table')!.getAttribute('aria-busy')).toBe('true');
      const rows = bodyRows();
      expect(rows.length).toBe(20);
      expect(rows[0].querySelectorAll('td').length).toBe(5);
      expect(rows[0].querySelectorAll('ol-skeleton').length).toBe(5);
      expect(el.querySelector('.class-chip')).toBeNull();
      expect(el.querySelector('[role="status"]')!.textContent).toContain('Đang tải');
      // Tiêu đề và colgroup vẫn giữ — bề rộng cột không đổi khi dữ liệu về.
      expect(el.querySelectorAll('colgroup col').length).toBe(5);
    });

    it('tải lại khi đang có dòng: giữ nguyên dòng cũ, khóa bấm, có vạch chạy', async () => {
      const before = bodyRows();
      host.loading.set(true);
      await render();
      expect(bodyRows()).toEqual(before);
      expect(el.querySelector('tbody ol-skeleton')).toBeNull();
      expect(el.querySelector('tbody')!.hasAttribute('inert')).toBe(true);
      expect(el.querySelector('table')!.getAttribute('aria-busy')).toBe('true');
      expect(el.querySelector('[data-ol-data-table-progress]')).toBeTruthy();
      expect(el.querySelector('[role="status"]')!.textContent).toContain('Đang tải');

      host.loading.set(false);
      await render();
      expect(el.querySelector('tbody')!.hasAttribute('inert')).toBe(false);
      expect(el.querySelector('[data-ol-data-table-progress]')).toBeNull();
    });

    it("`loadingMode='skeleton'`: thay bằng khung xương dù đang có dòng", async () => {
      host.loadingMode.set('skeleton');
      host.loading.set(true);
      await render();
      expect(bodyRows().length).toBe(3);
      expect(el.querySelector('tbody ol-skeleton')).toBeTruthy();
      expect(el.querySelector('[data-ol-data-table-progress]')).toBeNull();
    });

    it('vùng live luôn có trong DOM, chỉ đổi chữ khi tải', async () => {
      const live = () => el.querySelector('[data-ol-data-table-live]') as HTMLElement;
      const before = live();
      expect(before).toBeTruthy();
      expect(before.getAttribute('role')).toBe('status');
      expect(before.getAttribute('aria-live')).toBe('polite');
      expect(before.textContent!.trim()).toBe('');
      host.loading.set(true);
      await render();
      // Cùng một phần tử — không chèn mới.
      expect(live()).toBe(before);
      expect(before.textContent!.trim()).toBe('Đang tải dữ liệu');
      host.loading.set(false);
      await render();
      expect(live()).toBe(before);
      expect(before.textContent!.trim()).toBe('');
    });

    it('rỗng: ol-empty với emptyTitle', async () => {
      host.rows.set([]);
      host.total.set(0);
      await render();
      const empty = el.querySelector('[data-ol-data-table-empty] ol-empty');
      expect(empty).toBeTruthy();
      expect(empty!.textContent).toContain('Chưa có học sinh');
      expect(bodyRows().length).toBe(0);
    });

    it('lỗi: khối role=alert, nút "Thử lại" phát retry', async () => {
      host.error.set('Mất kết nối máy chủ');
      await render();
      const alert = el.querySelector('[role="alert"]')!;
      expect(alert.textContent).toContain('Mất kết nối máy chủ');
      expect(el.querySelector('ol-pagination')).toBeNull();
      const retry = [...alert.querySelectorAll('button')].find((b) =>
        b.textContent!.includes('Thử lại'),
      )!;
      retry.click();
      expect(host.retries).toBe(1);
    });

    it('template rỗng / lỗi thay khối mặc định', async () => {
      host.customStates.set(true);
      host.rows.set([]);
      await render();
      expect(el.querySelector('.custom-empty')).toBeTruthy();
      expect(el.querySelector('ol-empty')).toBeNull();

      host.error.set('500');
      await render();
      expect(el.querySelector('.custom-error')!.textContent).toContain('Lỗi: 500');
      expect(el.querySelector('[role="alert"]')).toBeNull();
    });
  });

  describe('tiêu đề dính', () => {
    it('không height: top theo biến --ol-data-table-sticky-top (mặc định 0px)', async () => {
      host.showIndex.set(true);
      await render();
      for (const th of [...el.querySelectorAll('thead th')] as HTMLElement[]) {
        expect(th.getAttribute('style') ?? '').toContain('var(--ol-data-table-sticky-top');
      }
    });

    it('khối hẹp hơn bảng (khung cuộn ngang): top 0, không theo biến trang', async () => {
      // Khung `overflow-x: auto` là khung cuộn — thead dính theo khung; giữ
      // biến trang (vd 57px) thì thead tụt xuống đè dòng đầu.
      (table() as unknown as { containerWidth: { set(v: number): void } }).containerWidth.set(300);
      await render();
      const th = el.querySelector('thead th') as HTMLElement;
      expect(th.style.top).toBe('0px');

      (table() as unknown as { containerWidth: { set(v: number): void } }).containerWidth.set(2000);
      await render();
      expect(th.getAttribute('style') ?? '').toContain('var(--ol-data-table-sticky-top');
    });

    it('có height: dính đầu khung cuộn, top 0', async () => {
      host.height.set(330);
      await render();
      const th = el.querySelector('thead th') as HTMLElement;
      expect(th.style.top).toBe('0px');
    });
  });

  describe('height', () => {
    it('có height: khung cao cố định, thân cuộn, tiêu đề dính', async () => {
      host.height.set(330);
      await render();
      const box = el.querySelector('ol-data-table > div') as HTMLElement;
      expect(box.style.height).toBe('330px');
      const scroller = el.querySelector('[data-ol-data-table-scroller]')!;
      expect(scroller.className).toContain('overflow-auto');
      expect(el.querySelector('thead th')!.className).toContain('sticky');
      // Chân trang nằm NGOÀI vùng cuộn.
      expect(scroller.querySelector('ol-pagination')).toBeNull();
      expect(box.querySelector('[data-ol-data-table-footer] ol-pagination')).toBeTruthy();
    });
  });
});

describe('OlDataTable — tự ẩn cột theo ResizeObserver', () => {
  const original = globalThis.ResizeObserver;

  beforeEach(() => {
    FakeResizeObserver.instances = [];
    (globalThis as { ResizeObserver: unknown }).ResizeObserver = FakeResizeObserver;
  });

  afterEach(() => {
    (globalThis as { ResizeObserver: unknown }).ResizeObserver = original;
  });

  it('khối hẹp ẩn cột hidePriority lớn trước; nới ra thì hiện lại; huỷ thì ngắt', async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    const el: HTMLElement = fixture.nativeElement;
    const render = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    };
    await render();
    const table = fixture.debugElement.children[0].componentInstance as OlDataTable<Student>;
    const heads = () => [...el.querySelectorAll('thead th')].map((th) => th.textContent!.trim());

    expect(FakeResizeObserver.instances.length).toBe(1);
    const observer = FakeResizeObserver.instances[0];
    expect(observer.observed[0]).toBe(el.querySelector('ol-data-table > div'));

    // Tổng: 240 + 100 + 220 + 80 = 640.
    observer.resize(1200);
    await render();
    expect(heads()).toEqual(['Họ tên', 'Lớp', 'Email', 'Điểm TB']);
    expect(table.autoHiddenColumns()).toEqual([]);

    // 600 < 640: bỏ Email (hidePriority 2) → 420, vừa.
    observer.resize(600);
    await render();
    expect(heads()).toEqual(['Họ tên', 'Lớp', 'Điểm TB']);
    expect(table.autoHiddenColumns().map((c) => c.key)).toEqual(['email']);
    expect(table.visibleColumns().map((c) => c.key)).toEqual(['name', 'className', 'score']);

    // 300: bỏ thêm Điểm (1) → 340 vẫn > 300 nhưng hết cột ẩn được → cuộn ngang.
    observer.resize(300);
    await render();
    expect(heads()).toEqual(['Họ tên', 'Lớp']);
    const scroller = el.querySelector('[data-ol-data-table-scroller]')!;
    expect(scroller.className).toContain('overflow-x-auto');
    expect((el.querySelector('table') as HTMLElement).style.minWidth).toBe('340px');
    // Khối hẹp: phân trang gọn "x trên y", bỏ dòng "Hiển thị…".
    const pagination = el.querySelector('ol-pagination')!;
    expect(pagination.textContent).toContain('1 trên 6');
    expect(pagination.textContent).not.toContain('Hiển thị');

    // Vừa khối, không height → không tạo khung cuộn ngang (thead dính theo trang).
    observer.resize(1200);
    await render();
    expect(heads()).toEqual(['Họ tên', 'Lớp', 'Email', 'Điểm TB']);
    expect(scroller.className).toContain('overflow-x-clip');
    expect(el.querySelector('ol-pagination')!.textContent).toContain('Hiển thị');
    expect(el.querySelector('ol-pagination button[aria-label="Trang 6"]')).toBeTruthy();

    fixture.destroy();
    expect(observer.disconnected).toBe(true);
  });
});

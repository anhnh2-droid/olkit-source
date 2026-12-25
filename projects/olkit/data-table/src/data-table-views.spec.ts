import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearOverlayContainer, queryOverlay } from '../../core/src/testing/overlay-query';
import { OlDataTable } from './data-table.component';
import { DATA_TABLE_PREFS_PREFIX } from './data-table-prefs';
import { OL_DATA_TABLE_TEMPLATES } from './data-table-templates';
import type {
  DataTableColumn,
  DataTableDensity,
  DataTableMenuItem,
  DataTableMode,
  DataTableRowClickEvent,
  DataTableRowKey,
  DataTableView,
} from './data-table.types';

interface Pupil {
  id: number;
  name: string;
  code: string;
  status: string;
  grade: string;
  className: string;
  email: string | null;
  phone: string;
  note: string;
}

const PUPILS: Pupil[] = [
  {
    id: 1,
    name: 'An',
    code: 'HS01',
    status: 'Đang học',
    grade: 'Khối 10',
    className: '10A1',
    email: 'an@truong.vn',
    phone: '0901',
    note: 'ghi chú',
  },
  {
    id: 2,
    name: 'Bình',
    code: 'HS02',
    status: 'Bảo lưu',
    grade: '',
    className: '10A2',
    email: null,
    phone: '-',
    note: '',
  },
  {
    id: 3,
    name: 'Chi',
    code: '   ',
    status: 'Đang học',
    grade: '—',
    className: '10A3',
    email: '  ',
    phone: '–',
    note: '',
  },
];

const COLUMNS: DataTableColumn<Pupil>[] = [
  { key: 'name', label: 'Họ tên', required: true, card: 'title' },
  { key: 'code', label: 'Mã HS', width: 100, card: 'subtitle' },
  { key: 'status', label: 'Trạng thái', width: 120, card: 'badge' },
  { key: 'grade', label: 'Khối', width: 100, card: 'badge' },
  { key: 'className', label: 'Lớp', width: 100 },
  { key: 'email', label: 'Email', width: 220, hidePriority: 2 },
  { key: 'phone', label: 'Điện thoại', width: 120, hidePriority: 1 },
  { key: 'note', label: 'Ghi chú', width: 160, card: 'hide' },
  { key: 'secret', label: 'Mật', width: 100, defaultHidden: true, value: () => 'x' },
];

@Component({
  standalone: true,
  imports: [OlDataTable, ...OL_DATA_TABLE_TEMPLATES],
  template: `
    <ol-data-table
      [columns]="columns()"
      [rows]="rows()"
      [(view)]="view"
      [allowedViews]="allowedViews()"
      [cardBreakpoint]="cardBreakpoint()"
      [storageKey]="storageKey()"
      [(hiddenColumns)]="hiddenColumns"
      [(density)]="density"
      [selectable]="selectable()"
      [mode]="mode()"
      [cardSelectable]="cardSelectable()"
      [rowSelectable]="rowSelectable()"
      [(selectedKeys)]="selectedKeys"
      [rowMenu]="rowMenu()"
      [activeKey]="activeKey()"
      [showIndex]="showIndex()"
      [loading]="loading()"
      ariaLabel="Danh sách học sinh"
      (rowClick)="clicks.push($event)"
    >
      <ng-template olDataTableCell="status" let-value="value">
        <span class="status-chip">{{ value }}</span>
      </ng-template>
      <ng-template olDataTableCell="tags" let-row>
        <span class="tag-chip">nhãn {{ row.id }}</span>
      </ng-template>
      <ng-template olDataTableCardActions let-row let-size="buttonSize">
        <button type="button" class="quick-edit" [attr.data-size]="size">Sửa {{ row.name }}</button>
      </ng-template>
    </ol-data-table>
  `,
})
class Host {
  readonly columns = signal<DataTableColumn<Pupil>[]>(COLUMNS);
  readonly rows = signal<Pupil[]>(PUPILS);
  readonly view = signal<DataTableView>('table');
  readonly allowedViews = signal<DataTableView[]>(['table', 'compact', 'card']);
  readonly cardBreakpoint = signal(768);
  readonly storageKey = signal<string | null>(null);
  readonly hiddenColumns = signal<string[] | null>(null);
  readonly density = signal<DataTableDensity>('default');
  readonly selectable = signal(false);
  readonly mode = signal<DataTableMode>('server');
  readonly cardSelectable = signal(true);
  readonly rowSelectable = signal<((row: Pupil) => boolean | string) | null>(null);
  readonly selectedKeys = signal<DataTableRowKey[]>([]);
  readonly rowMenu = signal<((row: Pupil) => DataTableMenuItem[]) | null>(null);
  readonly activeKey = signal<DataTableRowKey | null>(null);
  readonly showIndex = signal(false);
  readonly loading = signal(false);
  clicks: DataTableRowClickEvent<Pupil>[] = [];
}

const MENU = (): DataTableMenuItem[] => [
  { id: 'view', label: 'Xem' },
  { id: 'delete', label: 'Xoá', danger: true },
];

describe('OlDataTable — chế độ xem, thẻ, tuỳ chọn đã lưu', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 0));
  };
  const table = (): OlDataTable<Pupil> =>
    fixture.debugElement.query((d) => d.name === 'ol-data-table')
      .componentInstance as OlDataTable<Pupil>;
  const cards = () => [...el.querySelectorAll('[data-ol-data-table-card]')] as HTMLElement[];
  const metaLabels = (card: HTMLElement) =>
    [...card.querySelectorAll('[data-ol-data-table-card-meta] dt')].map((n) =>
      n.textContent!.trim(),
    );
  /** jsdom không có ResizeObserver: đặt thẳng bề rộng khối đã "đo". */
  const setContainerWidth = async (width: number) => {
    (table() as unknown as { containerWidth: { set(v: number): void } }).containerWidth.set(width);
    await render();
  };
  const create = async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    document.body.appendChild(el);
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
  });

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
    clearOverlayContainer();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('effectiveView', () => {
    beforeEach(async () => {
      await create();
      await render();
    });

    it('chưa đo được khối (jsdom): theo view — mặc định bảng', () => {
      expect(table().effectiveView()).toBe('table');
      expect(el.querySelector('table')).not.toBeNull();
      expect(cards()).toHaveLength(0);
      expect(el.querySelector('ol-data-table')!.getAttribute('data-view')).toBe('table');
    });

    it('khối < cardBreakpoint → luôn thẻ, kể cả view "table"; nới ra → bảng', async () => {
      await setContainerWidth(767);
      expect(table().effectiveView()).toBe('card');
      expect(el.querySelector('table')).toBeNull();
      expect(cards()).toHaveLength(3);
      expect(host.view()).toBe('table');

      await setContainerWidth(768);
      expect(table().effectiveView()).toBe('table');
      expect(el.querySelector('table')).not.toBeNull();
    });

    it('khối hẹp + view "grid": vẫn thẻ 1 cột, không lưới', async () => {
      host.allowedViews.set(['table', 'grid']);
      host.view.set('grid');
      await setContainerWidth(400);
      expect(table().effectiveView()).toBe('card');
      expect(el.querySelector('[data-ol-data-table-cards]')!.className).toContain('flex-col');
    });

    it('cardBreakpoint 0: khối hẹp vẫn bảng', async () => {
      host.cardBreakpoint.set(0);
      await setContainerWidth(320);
      expect(table().effectiveView()).toBe('table');
    });

    it('view ngoài allowedViews → bảng', async () => {
      host.view.set('grid');
      await render();
      expect(table().effectiveView()).toBe('table');
      expect(el.querySelector('table')).not.toBeNull();
    });

    it('view "grid" được phép: lưới auto-fill 260px; "card": 1 cột', async () => {
      host.allowedViews.set(['table', 'card', 'grid']);
      host.view.set('grid');
      await render();
      const list = el.querySelector('[data-ol-data-table-cards]')!;
      expect(list.className).toContain('grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))]');
      host.view.set('card');
      await render();
      expect(el.querySelector('[data-ol-data-table-cards]')!.className).toContain('flex-col');
    });

    it('"compact": bảng mật độ gọn, model density giữ nguyên', async () => {
      host.view.set('compact');
      await render();
      expect(table().effectiveView()).toBe('compact');
      expect(el.querySelector('tbody td')!.className).toContain('py-2.5');
      expect(host.density()).toBe('default');
      host.view.set('table');
      await render();
      expect(el.querySelector('tbody td')!.className).toContain('py-3.5');
    });

    it('app đặt density="compact": chế độ Gọn vẫn gọn hơn chế độ Bảng', async () => {
      host.density.set('compact');
      host.view.set('table');
      await render();
      const cell = () => el.querySelector('tbody td:not(.p-0)')!.className;
      expect(cell()).toContain('py-2.5');
      host.view.set('compact');
      await render();
      expect(cell()).toContain('h-8 py-1');
      expect(cell()).not.toContain('py-2.5');
    });
  });

  describe('đo khối lần đầu', () => {
    it('khối hẹp → thẻ ngay sau lượt vẽ ổn định đầu, không chờ callback ResizeObserver', async () => {
      const observed: Element[] = [];
      class SilentObserver {
        observe(target: Element) {
          observed.push(target);
        }
        unobserve() {}
        disconnect() {}
      }
      vi.stubGlobal('ResizeObserver', SilentObserver);
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(375);
      try {
        await create();
        await render();
        expect(observed).toHaveLength(1);
        expect(el.querySelector('ol-data-table')!.getAttribute('data-view')).toBe('card');
        expect(el.querySelector('table')).toBeNull();
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it('chưa đo được (clientWidth 0): giữ theo view', async () => {
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(0);
      await create();
      await render();
      expect(el.querySelector('ol-data-table')!.getAttribute('data-view')).toBe('table');
    });
  });

  describe('thẻ sinh từ cột', () => {
    beforeEach(async () => {
      await create();
      host.view.set('card');
      await render();
    });

    it('role list/listitem, aria-label theo ariaLabel', () => {
      const list = el.querySelector('[data-ol-data-table-cards]')!;
      expect(list.getAttribute('role')).toBe('list');
      expect(list.getAttribute('aria-label')).toBe('Danh sách học sinh');
      expect(cards().every((c) => c.getAttribute('role') === 'listitem')).toBe(true);
      expect(cards()[0].tagName.toLowerCase()).toBe('ol-card');
    });

    it('tiêu đề, phụ đề, huy hiệu (template ô hoặc ol-badge), lưới nhãn–giá trị', () => {
      const card = cards()[0];
      expect(card.querySelector('[data-ol-data-table-card-title]')!.textContent!.trim()).toBe('An');
      expect(card.querySelector('[data-ol-data-table-card-subtitle]')!.textContent!.trim()).toBe(
        'HS01',
      );
      const badges = card.querySelector('[data-ol-data-table-card-badges]')!;
      expect(badges.querySelector('.status-chip')!.textContent).toBe('Đang học');
      expect(badges.querySelector('ol-badge')!.textContent!.trim()).toBe('Khối 10');
      expect(metaLabels(card)).toEqual(['Lớp', 'Email', 'Điện thoại']);
      const values = [...card.querySelectorAll('[data-ol-data-table-card-meta] dd')].map((n) =>
        n.textContent!.trim(),
      );
      expect(values).toEqual(['10A1', 'an@truong.vn', '0901']);
    });

    it('ẩn ô rỗng (null, "", khoảng trắng, "-", "–", "—") — cả meta, phụ đề, huy hiệu', () => {
      const [, second, third] = cards();
      expect(metaLabels(second)).toEqual(['Lớp']);
      expect(metaLabels(third)).toEqual(['Lớp']);
      expect(third.querySelector('[data-ol-data-table-card-subtitle]')).toBeNull();
      expect(second.querySelector('[data-ol-data-table-card-badges] ol-badge')).toBeNull();
      expect(third.querySelector('[data-ol-data-table-card-badges] ol-badge')).toBeNull();
    });

    // Huy hiệu trên thẻ không có tên cột đi kèm: để "-" thì người xem không biết thiếu gì.
    it('huy hiệu có template mà value() rỗng hay "-" thì không lên thẻ; meta vẫn giữ', async () => {
      const tags = { key: 'tags', label: 'Nhãn', value: (p: Pupil) => (p.id === 1 ? 'A' : '-') };
      host.columns.set([...COLUMNS, { ...tags, card: 'badge' }]);
      await render();
      expect(cards()[0].querySelector('[data-ol-data-table-card-badges] .tag-chip')).not.toBeNull();
      expect(cards()[1].querySelector('.tag-chip')).toBeNull();

      host.columns.set([...COLUMNS, { ...tags, card: 'meta' }]);
      await render();
      expect(metaLabels(cards()[1])).toEqual(['Lớp', 'Nhãn']);
    });

    it('cột chỉ có template (không value, row[key] undefined) vẫn lên thẻ', async () => {
      host.columns.set([...COLUMNS, { key: 'tags', label: 'Nhãn', card: 'meta' }]);
      await render();
      const card = cards()[1];
      expect(metaLabels(card)).toEqual(['Lớp', 'Nhãn']);
      expect(card.querySelector('.tag-chip')!.textContent!.trim()).toBe('nhãn 2');
    });

    it('cột card: "hide" và cột defaultHidden không lên thẻ', () => {
      const text = cards()[0].textContent!;
      expect(text).not.toContain('Ghi chú');
      expect(text).not.toContain('Mật');
    });

    it('cột người dùng ẩn (hiddenColumns) không lên thẻ; cột tự ẩn theo bề rộng VẪN lên', async () => {
      // Danh sách tường minh thay defaultHidden: muốn giữ "Mật" ẩn thì liệt kê.
      host.hiddenColumns.set(['email', 'secret']);
      await render();
      expect(metaLabels(cards()[0])).toEqual(['Lớp', 'Điện thoại']);

      host.hiddenColumns.set(null);
      host.view.set('table');
      // 500px: bảng tự ẩn Email + Điện thoại — nhưng < 768 nên đã là thẻ.
      await setContainerWidth(500);
      expect(
        table()
          .autoHiddenColumns()
          .map((c) => c.key),
      ).toEqual(['email', 'phone']);
      expect(metaLabels(cards()[0])).toEqual(['Lớp', 'Email', 'Điện thoại']);
    });

    it('showIndex: số thứ tự nhỏ trên thẻ', async () => {
      expect(el.querySelector('[data-ol-data-table-card-index]')).toBeNull();
      host.showIndex.set(true);
      await render();
      const index = cards()[1].querySelector('[data-ol-data-table-card-index]')!;
      expect(index.textContent!.replace(/\s+/g, ' ').trim()).toBe('Số thứ tự #2');
    });

    it('đang tải: 3–5 thẻ xương, aria-busy', async () => {
      host.rows.set([]);
      host.loading.set(true);
      await render();
      const list = el.querySelector('[data-ol-data-table-cards]')!;
      expect(list.getAttribute('aria-busy')).toBe('true');
      const skeletons = el.querySelectorAll('[data-ol-data-table-card-skeleton]');
      expect(skeletons.length).toBeGreaterThanOrEqual(3);
      expect(skeletons.length).toBeLessThanOrEqual(5);
      expect(skeletons[0].querySelectorAll('ol-skeleton').length).toBeGreaterThan(0);
    });

    it('rỗng: dùng chung khối rỗng của bảng', async () => {
      host.rows.set([]);
      await render();
      expect(el.querySelector('[data-ol-data-table-cards]')).toBeNull();
      expect(el.querySelector('[data-ol-data-table-empty] ol-empty')).not.toBeNull();
    });

    it('không có <table> và không cuộn ngang trong khung', () => {
      expect(el.querySelector('table')).toBeNull();
      const scroller = el.querySelector('[data-ol-data-table-scroller]')!;
      expect(scroller.className).not.toContain('overflow-x-auto');
    });
  });

  describe('bấm thẻ, Enter, dòng đang xem', () => {
    beforeEach(async () => {
      await create();
      host.view.set('card');
      await render();
    });

    it('bấm thẻ → rowClick; bấm thao tác nhanh trong thẻ → không', async () => {
      cards()[1].click();
      expect(host.clicks.map((c) => c.row.id)).toEqual([2]);
      expect(host.clicks[0].index).toBe(1);
      (cards()[0].querySelector('.quick-edit') as HTMLElement).click();
      expect(host.clicks).toHaveLength(1);
    });

    it('thẻ focus được; Enter → rowClick; phím trên nút trong thẻ → không', async () => {
      const card = cards()[2];
      expect(card.getAttribute('tabindex')).toBe('0');
      card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(host.clicks.map((c) => c.row.id)).toEqual([3]);
      const quick = card.querySelector('.quick-edit')!;
      quick.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(host.clicks).toHaveLength(1);
    });

    it('đang bôi chọn chữ trong thẻ: không phát rowClick', () => {
      const card = cards()[0];
      const title = card.querySelector('[data-ol-data-table-card-title]')!;
      const range = document.createRange();
      range.selectNodeContents(title);
      const selection = window.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(range);
      card.click();
      expect(host.clicks).toHaveLength(0);
      selection.removeAllRanges();
    });

    it('activeKey: thẻ được tô + aria-current', async () => {
      host.activeKey.set(2);
      await render();
      expect(cards()[1].getAttribute('aria-current')).toBe('true');
      expect(cards()[1].querySelector('.border-brand')).not.toBeNull();
      expect(cards()[0].getAttribute('aria-current')).toBeNull();
    });

    it('thao tác nhanh: ẩn khi máy có chuột, hiện khi rê/focus trong thẻ', () => {
      const actions = cards()[0].querySelector('[data-ol-data-table-card-actions]')!;
      expect(actions.hasAttribute('data-ol-no-row-click')).toBe(true);
      expect(actions.className).toContain('[@media(hover:hover)]:opacity-0');
      expect(actions.className).toContain('group-hover:opacity-100');
      expect(actions.className).toContain('group-focus-within:opacity-100');
      expect(cards()[0].className).toContain('group');
    });

    it('thiết bị cảm ứng (pointer: coarse): buttonSize "l" kể cả khối rộng', async () => {
      fixture.destroy();
      el.remove();
      vi.stubGlobal(
        'matchMedia',
        (query: string) =>
          ({
            matches: query === '(pointer: coarse)',
            media: query,
            addEventListener() {},
            removeEventListener() {},
          }) as unknown as MediaQueryList,
      );
      try {
        await create();
        host.view.set('card');
        await render();
        expect(cards()[0].querySelector('.quick-edit')!.getAttribute('data-size')).toBe('l');
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it('matchMedia ném lỗi: không vỡ, coi như có chuột', async () => {
      fixture.destroy();
      el.remove();
      vi.stubGlobal('matchMedia', () => {
        throw new Error('không hỗ trợ');
      });
      try {
        await create();
        host.view.set('card');
        await render();
        expect(cards()[0].querySelector('.quick-edit')!.getAttribute('data-size')).toBe('sm');
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it('thao tác nhanh nhận row + buttonSize (dùng chuột: "sm" kể cả khối hẹp)', async () => {
      const quick = () => cards()[0].querySelector('.quick-edit')!;
      expect(quick().textContent).toContain('Sửa An');
      expect(quick().getAttribute('data-size')).toBe('sm');
      await setContainerWidth(375);
      expect(quick().getAttribute('data-size')).toBe('sm');
    });
  });

  describe('menu dòng trên thẻ', () => {
    beforeEach(async () => {
      await create();
      host.view.set('card');
      host.rowMenu.set(MENU);
      await render();
    });

    const panel = () => queryOverlay<HTMLElement>(el, '[data-ol-data-table-row-menu]');

    it('nút "⋯" 44×44 ở thẻ; bấm mở menu dùng chung, không phát rowClick', async () => {
      const button = cards()[0].querySelector<HTMLButtonElement>(
        '[data-ol-data-table-menu-button]',
      )!;
      expect(button.className).toContain('size-11');
      expect(button.getAttribute('aria-label')).toBe('Thao tác cho An');
      button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
      await render();
      expect(panel()).not.toBeNull();
      expect(button.getAttribute('aria-expanded')).toBe('true');
      expect(host.clicks).toHaveLength(0);
    });

    it('chuột phải trên thẻ: chặn menu trình duyệt, mở tại con trỏ', async () => {
      const event = new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: 90,
        clientY: 200,
        button: 2,
      });
      cards()[1].dispatchEvent(event);
      await render();
      expect(event.defaultPrevented).toBe(true);
      expect(panel()).not.toBeNull();
    });

    it('đổi bảng ↔ thẻ: menu đang mở đóng lại', async () => {
      cards()[0]
        .querySelector<HTMLButtonElement>('[data-ol-data-table-menu-button]')!
        .dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
      await render();
      expect(panel()).not.toBeNull();
      host.view.set('table');
      await render();
      expect(panel()).toBeNull();
    });
  });

  describe('chọn nhiều ở dạng thẻ', () => {
    const box = (i: number) =>
      cards()[i].querySelector('[data-ol-data-table-select-row] input') as HTMLInputElement;
    const pageBox = () =>
      el.querySelector('[data-ol-data-table-select-page] input') as HTMLInputElement;
    const showCards = async () => {
      await create();
      host.selectable.set(true);
      host.view.set('card');
      await render();
    };

    it('tick thẻ: đổi selectedKeys, hiện thanh hàng loạt, không phát rowClick; bấm thẻ sau đó là chọn', async () => {
      await showCards();
      expect(el.querySelector('[data-ol-data-table-bulk]')).toBeNull();
      box(0).click();
      await render();
      expect(host.selectedKeys()).toEqual([1]);
      expect(host.clicks).toEqual([]);
      expect(el.querySelector('[data-ol-data-table-bulk]')).not.toBeNull();
      cards()[2].click();
      await render();
      expect(host.selectedKeys()).toEqual([1, 3]);
      expect(host.clicks).toEqual([]);
    });

    it('"Chọn cả trang" phía trên danh sách thẻ', async () => {
      await showCards();
      pageBox().click();
      await render();
      expect(host.selectedKeys()).toEqual([1, 2, 3]);
      expect(pageBox().checked).toBe(true);
    });

    it('không selectable: thẻ không có ô chọn', async () => {
      await create();
      host.view.set('card');
      await render();
      expect(el.querySelector('[data-ol-data-table-select-row]')).toBeNull();
      expect(pageBox()).toBeNull();
    });

    it('rowSelectable: khóa ô chọn kèm lý do ở cả thẻ lẫn bảng, chọn cả trang bỏ qua dòng khóa', async () => {
      await showCards();
      host.mode.set('client');
      host.rowSelectable.set((row) => (row.id === 2 ? 'Đã ở tổ khác' : row.id !== 3));
      await render();
      expect([0, 1, 2].map((i) => box(i).disabled)).toEqual([false, true, true]);
      expect(box(1).getAttribute('aria-label')).toContain('Đã ở tổ khác');
      expect(
        cards().map((c) =>
          c.querySelector('[data-ol-data-table-lock-reason]')?.textContent?.trim(),
        ),
      ).toEqual([undefined, 'Đã ở tổ khác', undefined]);
      pageBox().click();
      await render();
      expect(host.selectedKeys()).toEqual([1]);
      expect(pageBox().checked).toBe(true);
      // Hết dòng chọn được thì không mời "Chọn tất cả".
      expect(el.querySelector('[data-ol-data-table-select-all]')).toBeNull();
      // Đang chọn: bấm thẻ khóa không đổi gì.
      cards()[1].click();
      await table().selectAllMatching();
      await render();
      expect(host.selectedKeys()).toEqual([1]);

      host.view.set('table');
      await render();
      const inputs = [
        ...el.querySelectorAll<HTMLInputElement>('tbody [data-ol-data-table-select-row] input'),
      ];
      expect(inputs.map((i) => i.disabled)).toEqual([false, true, true]);
    });

    it('mọi dòng bị khóa: ô "Chọn cả trang" khóa theo', async () => {
      await showCards();
      host.rowSelectable.set(() => false);
      await render();
      expect(pageBox().disabled).toBe(true);
    });

    it('cardSelectable = false: không có ô chọn, không thanh hàng loạt; lựa chọn giữ trong model, về bảng thì hiện lại', async () => {
      await create();
      host.cardSelectable.set(false);
      host.selectable.set(true);
      host.selectedKeys.set([1, 3]);
      await render();
      expect(el.querySelector('[data-ol-data-table-bulk]')).not.toBeNull();

      host.view.set('card');
      await render();
      expect(el.querySelector('[data-ol-data-table-cards] ol-checkbox')).toBeNull();
      expect(el.querySelector('[data-ol-data-table-bulk]')).toBeNull();
      // Đang có lựa chọn nhưng bấm thẻ vẫn là mở thẻ (không chọn/bỏ).
      cards()[1].click();
      expect(host.clicks.map((c) => c.row.id)).toEqual([2]);
      expect(host.selectedKeys()).toEqual([1, 3]);

      host.view.set('table');
      await render();
      expect(el.querySelector('[data-ol-data-table-bulk]')).not.toBeNull();
      expect(
        table()
          .selectedRows()
          .map((r) => r.id),
      ).toEqual([1, 3]);
    });
  });

  describe('tuỳ chọn đã lưu (storageKey)', () => {
    const KEY = DATA_TABLE_PREFS_PREFIX + 'pupils';
    const stored = () => JSON.parse(localStorage.getItem(KEY) ?? 'null');

    it('đọc khi khởi tạo: thắng giá trị app truyền, báo ra model', async () => {
      localStorage.setItem(
        KEY,
        JSON.stringify({ hiddenColumns: ['email', 'secret'], view: 'card', density: 'compact' }),
      );
      await create();
      host.storageKey.set('pupils');
      await render();
      expect(host.view()).toBe('card');
      expect(host.density()).toBe('compact');
      expect(host.hiddenColumns()).toEqual(['email', 'secret']);
      expect(metaLabels(cards()[0])).toEqual(['Lớp', 'Điện thoại']);
    });

    it('lần dựng đầu không ghi; người dùng đổi → ghi', async () => {
      await create();
      host.storageKey.set('pupils');
      await render();
      expect(localStorage.getItem(KEY)).toBeNull();

      table().toggleColumn('phone');
      await render();
      // toggleColumn khởi từ defaultHidden ("secret") rồi thêm "phone".
      expect(stored()).toEqual({
        hiddenColumns: ['secret', 'phone'],
        view: 'table',
        density: 'default',
      });

      host.view.set('compact');
      host.density.set('comfortable');
      await render();
      expect(stored()).toEqual({
        hiddenColumns: ['secret', 'phone'],
        view: 'compact',
        density: 'comfortable',
      });
    });

    it('JSON hỏng: bỏ qua, không ném, dùng giá trị app', async () => {
      localStorage.setItem(KEY, '{"view": "card",');
      await create();
      host.storageKey.set('pupils');
      host.view.set('compact');
      await expect(render()).resolves.toBeUndefined();
      expect(host.view()).toBe('compact');
    });

    it('khoá cột lạ giữ trong model nhưng vô hại; view không thuộc allowedViews → table', async () => {
      localStorage.setItem(KEY, JSON.stringify({ hiddenColumns: ['gone', 'phone'], view: 'grid' }));
      await create();
      host.storageKey.set('pupils');
      host.view.set('card');
      await render();
      expect(host.hiddenColumns()).toEqual(['gone', 'phone']);
      expect(host.view()).toBe('table');
      expect(
        table()
          .visibleColumns()
          .map((c) => c.key),
      ).not.toContain('phone');
    });

    it('columns rỗng lúc khởi tạo, có cột sau: cột đã lưu vẫn ẩn đúng', async () => {
      localStorage.setItem(KEY, JSON.stringify({ hiddenColumns: ['email', 'phone'] }));
      await create();
      host.columns.set([]);
      host.storageKey.set('pupils');
      await render();
      expect(host.hiddenColumns()).toEqual(['email', 'phone']);

      host.columns.set(COLUMNS);
      await render();
      const keys = table()
        .visibleColumns()
        .map((c) => c.key);
      expect(keys).not.toContain('email');
      expect(keys).not.toContain('phone');
      expect(keys).toContain('className');
      expect(stored()).toEqual({ hiddenColumns: ['email', 'phone'] });
    });

    it('storageKey null lúc khởi tạo rồi có khoá: đọc khoá mới, không ghi trong lượt đó', async () => {
      localStorage.setItem(KEY, JSON.stringify({ view: 'card', density: 'compact' }));
      const setItem = vi.spyOn(Storage.prototype, 'setItem');
      await create();
      await render();
      expect(host.view()).toBe('table');

      host.storageKey.set('pupils');
      await render();
      expect(host.view()).toBe('card');
      expect(host.density()).toBe('compact');
      expect(setItem).not.toHaveBeenCalled();

      host.density.set('comfortable');
      await render();
      expect(stored()).toEqual({ view: 'card', density: 'comfortable' });
    });

    it('đổi keyA → keyB: đọc keyB, không đè keyB bằng tuỳ chọn của keyA', async () => {
      const keyA = DATA_TABLE_PREFS_PREFIX + 'a';
      const keyB = DATA_TABLE_PREFS_PREFIX + 'b';
      localStorage.setItem(keyA, JSON.stringify({ view: 'card', density: 'compact' }));
      localStorage.setItem(keyB, JSON.stringify({ density: 'comfortable' }));
      await create();
      host.storageKey.set('a');
      await render();
      expect(host.view()).toBe('card');

      host.storageKey.set('b');
      await render();
      // keyB không lưu view → về view app truyền lúc khởi tạo ('table'), không giữ thẻ của A.
      expect(host.view()).toBe('table');
      expect(host.density()).toBe('comfortable');
      expect(JSON.parse(localStorage.getItem(keyB)!)).toEqual({ density: 'comfortable' });
      expect(JSON.parse(localStorage.getItem(keyA)!)).toEqual({ view: 'card', density: 'compact' });

      // Về null: không đọc, không ghi nữa.
      host.storageKey.set(null);
      await render();
      host.view.set('compact');
      await render();
      expect(JSON.parse(localStorage.getItem(keyB)!)).toEqual({ density: 'comfortable' });
    });

    it('resetPrefs: về giá trị app truyền lúc khởi tạo, không về mặc định kit', async () => {
      localStorage.setItem(
        KEY,
        JSON.stringify({ hiddenColumns: [], view: 'table', density: 'compact' }),
      );
      await create();
      host.view.set('card');
      host.density.set('comfortable');
      host.hiddenColumns.set(['email']);
      host.storageKey.set('pupils');
      await render();
      expect(host.view()).toBe('table');
      expect(host.hiddenColumns()).toEqual([]);

      table().resetPrefs();
      await render();
      expect(localStorage.getItem(KEY)).toBeNull();
      expect(host.view()).toBe('card');
      expect(host.density()).toBe('comfortable');
      expect(host.hiddenColumns()).toEqual(['email']);
    });

    it('resetPrefs: xoá khoá, về mặc định, không ghi lại', async () => {
      localStorage.setItem(
        KEY,
        JSON.stringify({ hiddenColumns: ['email'], view: 'card', density: 'compact' }),
      );
      await create();
      host.storageKey.set('pupils');
      await render();
      table().resetPrefs();
      await render();
      expect(localStorage.getItem(KEY)).toBeNull();
      expect(host.view()).toBe('table');
      expect(host.density()).toBe('default');
      expect(host.hiddenColumns()).toBeNull();
      expect(el.querySelector('table')).not.toBeNull();

      // Đổi tiếp sau khi khôi phục vẫn được ghi.
      host.view.set('card');
      await render();
      expect(stored()).toEqual({ view: 'card', density: 'default' });
    });

    it('không storageKey: không đọc, không ghi', async () => {
      localStorage.setItem(KEY, JSON.stringify({ view: 'card' }));
      await create();
      await render();
      expect(host.view()).toBe('table');
      host.density.set('compact');
      await render();
      expect(stored()).toEqual({ view: 'card' });
    });

    it('không có localStorage (bị chặn): không ném, bảng vẫn chạy', async () => {
      const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        get() {
          throw new Error('SecurityError');
        },
      });
      try {
        await create();
        host.storageKey.set('pupils');
        await render();
        host.view.set('card');
        await render();
        table().resetPrefs();
        await render();
        expect(table().effectiveView()).toBe('table');
      } finally {
        if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
      }
    });
  });
});

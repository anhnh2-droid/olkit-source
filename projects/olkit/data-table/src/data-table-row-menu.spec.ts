import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearOverlayContainer,
  queryAllOverlay,
  queryOverlay,
} from '../../core/src/testing/overlay-query';
import { OlDataTable } from './data-table.component';
import { OL_DATA_TABLE_TEMPLATES } from './data-table-templates';
import type {
  DataTableColumn,
  DataTableMenuItem,
  DataTableMenuSelectEvent,
  DataTableRowClickEvent,
} from './data-table.types';

interface Student {
  id: number;
  name: string;
  locked?: boolean;
}

const ROWS: Student[] = [
  { id: 1, name: 'An' },
  { id: 2, name: 'Bình', locked: true },
  { id: 3, name: 'Chi' },
];

const COLUMNS: DataTableColumn<Student>[] = [
  { key: 'name', label: 'Họ tên', required: true },
  { key: 'link', label: 'Liên kết', width: 120 },
];

const menuFor = (row: Student): DataTableMenuItem[] =>
  row.id === 3
    ? []
    : [
        // Mục đầu bị khoá: mở bằng bàn phím phải vào mục đầu KHÔNG khoá.
        {
          id: 'approve',
          label: 'Duyệt',
          disabled: true,
          disabledReason: 'Bạn không có quyền duyệt',
        },
        { id: 'view', label: 'Xem', icon: 'document_text' },
        { id: 'edit', label: 'Sửa' },
        { id: 'delete', label: 'Xoá', danger: true, divider: true },
      ];

@Component({
  standalone: true,
  imports: [OlDataTable, ...OL_DATA_TABLE_TEMPLATES],
  template: `
    <button type="button" class="before">Trước bảng</button>
    <!-- cardBreakpoint 0: các ca ở đây đo HÀNH VI BẢNG trên khối hẹp (tự ẩn cột, vùng chạm 44px); dạng thẻ có spec riêng. -->
    <ol-data-table
      [columns]="columns"
      [rows]="rows()"
      [rowMenu]="rowMenu()"
      [cardBreakpoint]="0"
      (menuSelect)="selects.push($event)"
      (rowClick)="clicks.push($event)"
    >
      <ng-template olDataTableCell="link" let-row>
        <a href="#" class="row-link" (click)="$event.preventDefault()">Mở {{ row.name }}</a>
      </ng-template>
    </ol-data-table>
    <button type="button" class="after">Sau bảng</button>
  `,
})
class Host {
  readonly columns = COLUMNS;
  readonly rows = signal<Student[]>(ROWS);
  readonly rowMenu = signal<((row: Student) => DataTableMenuItem[]) | null>(menuFor);
  selects: DataTableMenuSelectEvent<Student>[] = [];
  clicks: DataTableRowClickEvent<Student>[] = [];
}

describe('OlDataTable — menu dòng', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    // `computePosition` chạy bất đồng bộ.
    await new Promise((r) => setTimeout(r, 0));
  };
  const table = (): OlDataTable<Student> =>
    fixture.debugElement.query((d) => d.name === 'ol-data-table')
      .componentInstance as OlDataTable<Student>;
  const bodyRows = () => [...el.querySelectorAll('tbody ol-table-row')] as HTMLElement[];
  const menuButton = (i: number) =>
    bodyRows()[i].querySelector('[data-ol-data-table-menu-button]') as HTMLButtonElement | null;
  const panels = () => queryAllOverlay<HTMLElement>(el, '[data-ol-data-table-row-menu]');
  const panel = () => queryOverlay<HTMLElement>(el, '[data-ol-data-table-row-menu]');
  const items = () => [...(panel()?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
  const item = (id: string) => panel()!.querySelector<HTMLElement>(`[data-item-id="${id}"]`)!;
  const mouseClick = (target: Element) =>
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
  const key = (target: Element, k: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    target.dispatchEvent(event);
    return event;
  };
  const contextMenu = (target: Element, x = 120, y = 300, button = 2) => {
    const event = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      button,
    });
    target.dispatchEvent(event);
    return event;
  };

  const setContainerWidth = async (width: number) => {
    (table() as unknown as { containerWidth: { set(v: number): void } }).containerWidth.set(width);
    await render();
  };

  beforeEach(async () => {
    // Giả lập Chromium: `focus()` lên phần tử trong panel còn `visibility:
    // hidden` (chưa định vị xong) KHÔNG đổi tiêu điểm. jsdom thì vẫn focus —
    // thiếu stub này spec xanh mà trình duyệt thật kẹt tiêu điểm ở nút "⋯".
    const realFocus = HTMLElement.prototype.focus;
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (
      this: HTMLElement,
      options?: FocusOptions,
    ) {
      const menu = this.closest<HTMLElement>('[data-ol-data-table-row-menu]');
      if (menu && menu.style.visibility === 'hidden') return;
      realFocus.call(this, options);
    });
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    document.body.appendChild(el);
    await render();
  });

  afterEach(() => {
    fixture.destroy();
    el.remove();
    clearOverlayContainer();
    vi.restoreAllMocks();
  });

  describe('cột "⋯"', () => {
    it('cột 52px cuối, nút có aria-haspopup/expanded và nhãn theo dòng', () => {
      const cols = [...el.querySelectorAll('colgroup col')] as HTMLElement[];
      expect(cols.at(-1)!.style.width).toBe('52px');
      const button = menuButton(0)!;
      expect(button.getAttribute('aria-haspopup')).toBe('menu');
      expect(button.getAttribute('aria-expanded')).toBe('false');
      expect(button.getAttribute('aria-label')).toBe('Thao tác cho An');
      expect(el.querySelector('thead th:last-child')!.textContent!.trim()).toBe('Thao tác');
    });

    it('nền khi rê vào nút khác màu dòng đang rê (trùng màu thì không thấy nền)', () => {
      const hoverBg = (node: Element) => node.className.match(/(?:^|\s)(hover:bg-\S+)/)?.[1];
      const button = menuButton(0)!;
      const row = button.closest('ol-table-row')!;
      expect(hoverBg(row)).toBe('hover:bg-neutral-tertiary');
      expect(hoverBg(button)).toBe('hover:bg-neutral-quaternary/60');
    });

    it('dòng rowMenu rỗng: không vẽ nút', () => {
      expect(menuButton(2)).toBeNull();
    });

    it('không rowMenu: không có cột', async () => {
      host.rowMenu.set(null);
      await render();
      expect(el.querySelectorAll('colgroup col').length).toBe(2);
      expect(menuButton(0)).toBeNull();
    });

    it('bấm "⋯" KHÔNG phát rowClick', async () => {
      mouseClick(menuButton(0)!);
      await render();
      expect(host.clicks.length).toBe(0);
    });
  });

  describe('mở / đóng', () => {
    it('bấm chuột "⋯": panel treo trong overlay container, role menu, không cướp focus', async () => {
      const button = menuButton(0)!;
      button.focus();
      mouseClick(button);
      await render();
      const menu = panel()!;
      expect(menu).not.toBeNull();
      expect(menu.closest('.ol-overlay-container')).not.toBeNull();
      expect(menu.getAttribute('role')).toBe('menu');
      expect(menu.getAttribute('aria-label')).toBe('Thao tác cho An');
      expect(button.getAttribute('aria-expanded')).toBe('true');
      expect(button.getAttribute('aria-controls')).toBe(menu.id);
      expect(items().map((i) => i.textContent!.trim())).toEqual(['Duyệt', 'Xem', 'Sửa', 'Xoá']);
      expect(items().every((i) => i.getAttribute('role') === 'menuitem')).toBe(true);
      expect(document.activeElement).toBe(button);
    });

    it('bấm lại "⋯" của dòng đang mở: đóng', async () => {
      mouseClick(menuButton(0)!);
      await render();
      mouseClick(menuButton(0)!);
      await render();
      expect(panel()).toBeNull();
      expect(menuButton(0)!.getAttribute('aria-expanded')).toBe('false');
    });

    it('mở dòng khác khi đang mở: vẫn chỉ MỘT panel', async () => {
      mouseClick(menuButton(0)!);
      await render();
      mouseClick(menuButton(1)!);
      await render();
      expect(panels().length).toBe(1);
      expect(panel()!.getAttribute('aria-label')).toBe('Thao tác cho Bình');
      expect(menuButton(0)!.getAttribute('aria-expanded')).toBe('false');
      expect(menuButton(1)!.getAttribute('aria-expanded')).toBe('true');
    });

    it('bấm ngoài: đóng', async () => {
      mouseClick(menuButton(0)!);
      await render();
      mouseClick(el.querySelector('.after')!);
      await render();
      expect(panel()).toBeNull();
    });

    it('Escape: đóng và trả focus về nút "⋯"', async () => {
      const button = menuButton(0)!;
      button.focus();
      button.click(); // detail 0 = bàn phím
      await render();
      expect(document.activeElement).toBe(item('view'));
      key(document.activeElement!, 'Escape');
      await render();
      expect(panel()).toBeNull();
      expect(document.activeElement).toBe(button);
    });

    it('cuộn trang: đóng; cuộn bên trong panel: không đóng', async () => {
      mouseClick(menuButton(0)!);
      await render();
      panel()!.dispatchEvent(new Event('scroll'));
      await render();
      expect(panel()).not.toBeNull();
      document.dispatchEvent(new Event('scroll'));
      await render();
      expect(panel()).toBeNull();
    });

    it('cuộn khung con bất kỳ (capture) cũng đóng', async () => {
      mouseClick(menuButton(0)!);
      await render();
      el.querySelector('[data-ol-data-table-scroller]')!.dispatchEvent(new Event('scroll'));
      await render();
      expect(panel()).toBeNull();
    });

    it('đổi cỡ cửa sổ: đóng', async () => {
      mouseClick(menuButton(0)!);
      await render();
      window.dispatchEvent(new Event('resize'));
      await render();
      expect(panel()).toBeNull();
    });

    it('đổi rows (sang trang): đóng', async () => {
      mouseClick(menuButton(0)!);
      await render();
      host.rows.set([...ROWS]);
      await render();
      expect(panel()).toBeNull();
    });

    it('openRowMenu / closeRowMenu công khai', async () => {
      table().openRowMenu(ROWS[1], { x: 10, y: 20 });
      await render();
      expect(panel()!.getAttribute('aria-label')).toBe('Thao tác cho Bình');
      table().closeRowMenu();
      await render();
      expect(panel()).toBeNull();
    });

    it('openRowMenu { autoFocus: true }: vào mục đầu không khoá; mặc định không cướp focus', async () => {
      const outside = el.querySelector<HTMLElement>('.before')!;
      outside.focus();
      table().openRowMenu(ROWS[0], { x: 10, y: 20 });
      await render();
      expect(document.activeElement).toBe(outside);
      table().closeRowMenu();
      await render();
      table().openRowMenu(ROWS[0], { x: 10, y: 20 }, { autoFocus: true });
      await render();
      expect(document.activeElement).toBe(item('view'));
    });

    it('openRowMenu với dòng menu rỗng: không mở', async () => {
      table().openRowMenu(ROWS[2], { x: 10, y: 20 });
      await render();
      expect(panel()).toBeNull();
    });
  });

  describe('chuột phải / Shift+F10', () => {
    it('chuột phải trên dòng có menu: chặn menu trình duyệt, mở tại con trỏ', async () => {
      const event = contextMenu(bodyRows()[0].querySelector('td')!, 140, 320);
      await render();
      expect(event.defaultPrevented).toBe(true);
      expect(panel()).not.toBeNull();
      const state = (table() as unknown as { menuState(): { anchor: unknown } | null }).menuState();
      expect(state!.anchor).toEqual({ x: 140, y: 320 });
    });

    it('chuột phải dòng khác khi đang mở: nhảy sang dòng đó, vẫn một panel', async () => {
      contextMenu(bodyRows()[0].querySelector('td')!);
      await render();
      contextMenu(bodyRows()[1].querySelector('td')!, 50, 60);
      await render();
      expect(panels().length).toBe(1);
      expect(panel()!.getAttribute('aria-label')).toBe('Thao tác cho Bình');
    });

    it('dòng không có menu: để menu trình duyệt', async () => {
      const event = contextMenu(bodyRows()[2].querySelector('td')!);
      await render();
      expect(event.defaultPrevented).toBe(false);
      expect(panel()).toBeNull();
    });

    it('chuột phải lên liên kết trong ô: để menu trình duyệt', async () => {
      const event = contextMenu(bodyRows()[0].querySelector('.row-link')!);
      await render();
      expect(event.defaultPrevented).toBe(false);
      expect(panel()).toBeNull();
    });

    it('Shift+F10 trên dòng đang focus: mở, vào mục đầu không khoá; Escape trả focus về dòng', async () => {
      const row = bodyRows()[0];
      row.focus();
      const event = key(row, 'F10', { shiftKey: true });
      await render();
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(item('view'));
      // `contextmenu` do phím theo sau keydown: không mở lần hai ở chỗ khác.
      const echo = contextMenu(row, 0, 0, 0);
      await render();
      expect(echo.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(item('view'));
      key(document.activeElement!, 'Escape');
      await render();
      expect(panel()).toBeNull();
      expect(document.activeElement).toBe(row);
    });

    it('phím ContextMenu cũng mở', async () => {
      const row = bodyRows()[1];
      row.focus();
      key(row, 'ContextMenu');
      await render();
      expect(panel()!.getAttribute('aria-label')).toBe('Thao tác cho Bình');
    });
  });

  describe('bàn phím trong menu', () => {
    const openByKeyboard = async (i = 0) => {
      const button = menuButton(i)!;
      button.focus();
      key(button, 'ArrowDown');
      await render();
      return button;
    };

    it('↓ trên nút mở và vào mục đầu không khoá', async () => {
      await openByKeyboard();
      expect(document.activeElement).toBe(item('view'));
    });

    it('focus vào mục chỉ sau khi panel hết visibility: hidden (đã định vị)', async () => {
      const focusSpy = vi.mocked(HTMLElement.prototype.focus);
      focusSpy.mockClear();
      const button = menuButton(0)!;
      button.focus();
      // Ngay khi mở, trước khi `computePosition` xong: panel còn ẩn, focus
      // vẫn ở nút — chưa được gọi focus lên mục nào.
      key(button, 'ArrowDown');
      fixture.detectChanges();
      expect(panel()!.style.visibility).toBe('hidden');
      expect(document.activeElement).toBe(button);
      await render();
      expect(panel()!.style.visibility).toBe('');
      expect(document.activeElement).toBe(item('view'));
      const itemCalls = focusSpy.mock.contexts.filter((ctx) =>
        (ctx as HTMLElement).matches?.('[role="menuitem"]'),
      );
      expect(itemCalls.length).toBe(1);
    });

    it('↑/↓ vòng, Home/End', async () => {
      await openByKeyboard();
      key(document.activeElement!, 'ArrowDown');
      expect(document.activeElement).toBe(item('edit'));
      key(document.activeElement!, 'ArrowDown');
      expect(document.activeElement).toBe(item('delete'));
      key(document.activeElement!, 'ArrowDown');
      expect(document.activeElement).toBe(item('approve'));
      key(document.activeElement!, 'ArrowUp');
      expect(document.activeElement).toBe(item('delete'));
      key(document.activeElement!, 'Home');
      expect(document.activeElement).toBe(item('approve'));
      key(document.activeElement!, 'End');
      expect(document.activeElement).toBe(item('delete'));
    });

    it('Enter chọn: menuSelect { item, row }, đóng, trả focus về nút', async () => {
      const button = await openByKeyboard();
      key(document.activeElement!, 'ArrowDown');
      const event = key(document.activeElement!, 'Enter');
      await render();
      expect(event.defaultPrevented).toBe(true);
      expect(host.selects.length).toBe(1);
      expect(host.selects[0].item.id).toBe('edit');
      expect(host.selects[0].row).toBe(ROWS[0]);
      expect(panel()).toBeNull();
      expect(document.activeElement).toBe(button);
    });

    it('Space chọn', async () => {
      await openByKeyboard();
      key(document.activeElement!, ' ');
      await render();
      expect(host.selects.map((s) => s.item.id)).toEqual(['view']);
    });

    it('Tab: đóng rồi đi tiếp sang phần tử sau nút "⋯"', async () => {
      await openByKeyboard();
      const event = key(document.activeElement!, 'Tab');
      await render();
      expect(event.defaultPrevented).toBe(true);
      expect(panel()).toBeNull();
      // Dòng bấm được (có rowClick) nên dòng 2 nhận Tab ngay sau nút dòng 1.
      expect(document.activeElement).toBe(bodyRows()[1]);
    });

    it('bảng nằm trong lớp nổi (.ol-overlay-container): Tab vẫn đi tiếp, không bị nuốt', async () => {
      // Bảng trong `ol-popover` / `ol-dropdown` / ngăn kéo: cả bảng treo ở overlay container.
      const overlay = document.createElement('div');
      overlay.className = 'ol-overlay-container';
      document.body.appendChild(overlay);
      overlay.appendChild(el);
      try {
        await openByKeyboard();
        key(document.activeElement!, 'Tab');
        await render();
        expect(panel()).toBeNull();
        expect(document.activeElement).toBe(bodyRows()[1]);
      } finally {
        document.body.appendChild(el);
        overlay.remove();
      }
    });

    it('Shift+Tab: đóng rồi lùi về phần tử trước nút "⋯"', async () => {
      await openByKeyboard();
      key(document.activeElement!, 'Tab', { shiftKey: true });
      await render();
      expect(panel()).toBeNull();
      expect(document.activeElement).toBe(bodyRows()[0].querySelector('.row-link'));
    });
  });

  describe('mục', () => {
    it('disabled: aria-disabled + aria-description lý do, bấm/Enter không phát, menu vẫn mở', async () => {
      mouseClick(menuButton(0)!);
      await render();
      const approve = item('approve');
      expect(approve.getAttribute('aria-disabled')).toBe('true');
      expect(approve.getAttribute('aria-description')).toBe('Bạn không có quyền duyệt');
      // Một nguồn mô tả lúc mở: tooltip chưa hiện thì chưa có aria-describedby.
      expect(approve.hasAttribute('aria-describedby')).toBe(false);
      mouseClick(approve);
      approve.focus();
      key(approve, 'Enter');
      await render();
      expect(host.selects.length).toBe(0);
      expect(panel()).not.toBeNull();
    });

    it('disabled: rê chuột hiện tooltip lý do', async () => {
      mouseClick(menuButton(0)!);
      await render();
      item('approve').dispatchEvent(new MouseEvent('mouseenter'));
      await new Promise((r) => setTimeout(r, 250));
      fixture.detectChanges();
      const tooltip = document.querySelector('[role="tooltip"]');
      expect(tooltip?.textContent).toContain('Bạn không có quyền duyệt');
      item('approve').dispatchEvent(new MouseEvent('mouseleave'));
    });

    it('mục thường không có aria-disabled / tooltip', async () => {
      mouseClick(menuButton(0)!);
      await render();
      expect(item('view').hasAttribute('aria-disabled')).toBe(false);
      expect(item('view').hasAttribute('aria-description')).toBe(false);
    });

    it('cảm ứng: mục cao ≥ 44px (min-h-11); dùng chuột thì không, kể cả khối hẹp', async () => {
      await setContainerWidth(375);
      mouseClick(menuButton(0)!);
      await render();
      expect(items().length).toBeGreaterThan(0);
      expect(items().some((i) => i.className.includes('min-h-11'))).toBe(false);
      table().closeRowMenu();
      (table() as unknown as { coarsePointer: { set(v: boolean): void } }).coarsePointer.set(true);
      mouseClick(menuButton(0)!);
      await render();
      expect(items().every((i) => i.className.includes('min-h-11'))).toBe(true);
    });

    it('panel đã position: fixed ngay lúc đo bề rộng, không đợi có toạ độ', async () => {
      const seen: string[] = [];
      const desc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')!;
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        get(this: HTMLElement) {
          if (this.hasAttribute('data-ol-data-table-row-menu')) seen.push(this.style.position);
          return 0;
        },
      });
      try {
        mouseClick(menuButton(0)!);
        await render();
      } finally {
        Object.defineProperty(HTMLElement.prototype, 'offsetWidth', desc);
      }
      expect(seen.length).toBeGreaterThan(0);
      expect(new Set(seen)).toEqual(new Set(['fixed']));
    });

    it('divider: separator TRƯỚC mục; danger: màu token danger', async () => {
      mouseClick(menuButton(0)!);
      await render();
      const del = item('delete');
      const separator = del.previousElementSibling!;
      expect(separator.getAttribute('role')).toBe('separator');
      expect(panel()!.querySelectorAll('[role="separator"]').length).toBe(1);
      expect(del.className).toContain('text-fg-danger');
      expect(item('view').className).not.toContain('text-fg-danger');
    });

    it('bấm chuột chọn mục: phát và đóng', async () => {
      mouseClick(menuButton(0)!);
      await render();
      mouseClick(item('delete'));
      await render();
      expect(host.selects.map((s) => s.item.id)).toEqual(['delete']);
      expect(panel()).toBeNull();
    });
  });
});

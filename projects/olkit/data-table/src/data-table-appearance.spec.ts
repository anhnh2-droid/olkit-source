import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OlDataTable } from './data-table.component';
import type {
  DataTableAppearance,
  DataTableColumn,
  DataTableHeaderStyle,
} from './data-table.types';

@Component({
  imports: [OlDataTable],
  template: `<ol-data-table
    [columns]="columns"
    [rows]="rows"
    rowKey="id"
    [pageSize]="10"
    [selectable]="true"
    [columnsResizable]="true"
    [appearance]="look()"
    [headerStyle]="head()"
    [cellOverflow]="overflow()"
    [paginationUnit]="unit()"
    [(pageIndex)]="page"
    [rowLabel]="label()"
    storageKey="thu-keo-cot"
  />`,
})
class Host {
  readonly look = signal<DataTableAppearance>('default');
  readonly head = signal<DataTableHeaderStyle>('auto');
  readonly overflow = signal<'wrap' | 'truncate' | 'wrap-all'>('truncate');
  readonly unit = signal('bản ghi');
  readonly page = signal(1);
  readonly label = signal<((row: { id: number; name: string }) => string) | null>(null);
  readonly columns: DataTableColumn<{ id: number; name: string }>[] = [
    { key: 'name', label: 'Tên', sortKey: 'name' },
    { key: 'id', label: 'Mã', width: 100 },
    { key: 'note', label: 'Ghi chú', width: 100, value: () => 'x' },
  ];
  readonly rows = Array.from({ length: 30 }, (_, i) => ({ id: i, name: `Trường ${i}` }));
}

describe('OlDataTable — appearance', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('`plain` bỏ in hoa ở tiêu đề và viền nút phân trang; `default` giữ nguyên', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const heads = () => [...f.nativeElement.querySelectorAll('th')] as HTMLElement[];
    const nav = () => f.nativeElement.querySelector('ol-pagination nav') as HTMLElement;
    expect(heads().every((h) => h.className.includes('bg-brand-softer'))).toBe(true);
    expect(nav().className).toContain('-space-x-px');

    f.componentInstance.look.set('plain');
    f.detectChanges();
    expect(heads().length).toBeGreaterThan(1);
    expect(heads().some((h) => /uppercase|bg-brand-softer/.test(h.outerHTML))).toBe(false);
    expect(nav().className).not.toContain('-space-x-px');
  });

  it('`headerStyle` đổi riêng tiêu đề, phân trang vẫn theo `appearance`', () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.look.set('plain');
    f.componentInstance.head.set('strong');
    f.detectChanges();
    const heads = [...f.nativeElement.querySelectorAll('th')] as HTMLElement[];
    expect(heads.every((h) => h.className.includes('bg-brand-softer'))).toBe(true);
    const nav = f.nativeElement.querySelector('ol-pagination nav') as HTMLElement;
    expect(nav.className).not.toContain('-space-x-px');
  });

  it('`wrap-all` bỏ cắt ở mọi ô, kể cả chữ tự cắt trong template', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const cell = () => f.nativeElement.querySelector('tbody td[class*="align-middle"].text-body');
    expect(cell().classList).toContain('truncate');
    f.componentInstance.overflow.set('wrap-all');
    f.detectChanges();
    expect(cell().classList).not.toContain('truncate');
    expect(cell().className).toContain('[&_[class*=truncate]]:whitespace-normal');
  });

  it('chân bảng ghi đơn vị theo `paginationUnit`, và về trang 1 khi nơi dùng đặt lại `pageIndex`', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const footer = () =>
      (f.nativeElement.querySelector('ol-pagination') as HTMLElement).textContent!.replace(
        /\s+/g,
        ' ',
      );
    expect(footer()).toContain('bản ghi');
    f.componentInstance.unit.set('trường');
    f.detectChanges();
    expect(footer()).toContain('trường');
    expect(footer()).not.toContain('bản ghi');

    const page3 = [...f.nativeElement.querySelectorAll('ol-pagination button')].find(
      (b) => (b as HTMLElement).textContent!.trim() === '3',
    ) as HTMLButtonElement;
    page3.click();
    f.detectChanges();
    expect(f.componentInstance.page()).toBe(3);
    f.componentInstance.page.set(1);
    f.detectChanges();
    expect(
      f.nativeElement.querySelector('ol-pagination [aria-current="page"]')?.textContent?.trim(),
    ).toBe('1');
  });

  it('đổi trang thì khung cuộn về dòng đầu; dòng đổi trong cùng trang thì giữ chỗ đang đọc', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const scroller = f.nativeElement.querySelector('[data-ol-data-table-scroller]') as HTMLElement;
    scroller.scrollTop = 500;
    f.componentInstance.look.set('plain');
    f.detectChanges();
    expect(scroller.scrollTop).toBe(500);
    f.componentInstance.page.set(2);
    f.detectChanges();
    expect(scroller.scrollTop).toBe(0);
  });

  it('`rowLabel` đặt tên dòng cho ô chọn; không truyền thì lấy cột đầu', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const names = () =>
      [...f.nativeElement.querySelectorAll('tbody input[type=checkbox]')].map(
        (i) => (i as HTMLElement).getAttribute('aria-label') ?? '',
      );
    expect(names()[0]).toContain('Trường 0');
    f.componentInstance.label.set((row) => `Mã ${row.id}`);
    f.detectChanges();
    expect(names()[0]).toContain('Mã 0');
  });

  it('bật kéo cột thì tiêu đề vẫn dính (không bị `relative` đè `sticky`)', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const th = f.nativeElement.querySelector('th:has([data-ol-data-table-resizer])') as HTMLElement;
    expect(th.classList).toContain('sticky');
    expect(th.classList).not.toContain('relative');
  });

  describe('kéo mép cột', () => {
    const KEY = 'ol-data-table:thu-keo-cot';
    const open = () => {
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
        width: 200,
      } as DOMRect);
      const f = TestBed.createComponent(Host);
      f.detectChanges();
      const el = f.nativeElement as HTMLElement;
      const handle = (i: number) =>
        el.querySelectorAll<HTMLElement>('[data-ol-data-table-resizer]')[i];
      const cols = () =>
        [...el.querySelectorAll<HTMLElement>('col')].slice(1).map((c) => c.style.width);
      const fire = (i: number, type: string, clientX: number) => {
        handle(i).dispatchEvent(new MouseEvent(type, { clientX, button: 0, bubbles: true }));
        TestBed.tick();
        f.detectChanges();
      };
      return { f, el, handle, cols, fire };
    };

    it('kéo cột sau cột co giãn: chốt cột trước, cột cuối hút phần dư; thả mới lưu', () => {
      const { cols, fire } = open();
      expect(cols()).toEqual(['', '100px', '100px']);
      fire(1, 'pointerdown', 500);
      fire(1, 'pointermove', 560);
      expect(cols()).toEqual(['200px', '260px', '']);
      expect(localStorage.getItem(KEY)).toBeNull();
      fire(1, 'pointerup', 560);
      expect(JSON.parse(localStorage.getItem(KEY)!).columnWidths).toEqual({ name: 200, id: 260 });
      // Đã thả thì di chuột không đổi nữa.
      fire(1, 'pointermove', 900);
      expect(cols()[1]).toBe('260px');
    });

    it('không hẹp hơn 64px; bấm đúp về mặc định; mở lại đọc bề rộng đã lưu; resetPrefs xoá', () => {
      const first = open();
      first.fire(0, 'pointerdown', 500);
      first.fire(0, 'pointermove', 0);
      first.fire(0, 'pointerup', 0);
      expect(first.cols()[0]).toBe('64px');

      const again = open();
      expect(again.cols()[0]).toBe('64px');
      again.fire(0, 'dblclick', 0);
      expect(again.cols()[0]).toBe('');
      again.f.debugElement.children[0].componentInstance.resetPrefs();
      again.f.detectChanges();
      expect(again.cols()).toEqual(['', '100px', '100px']);
      expect(localStorage.getItem(KEY)).toBeNull();
    });

    it('phím ←/→ đổi bề rộng; cột cuối không có mép kéo; mép có tên', () => {
      const { el, f, handle, cols } = open();
      expect(el.querySelectorAll('[data-ol-data-table-resizer]')).toHaveLength(2);
      expect(handle(0).getAttribute('aria-label')).toBe('Đổi bề rộng cột Tên');
      expect(handle(0).getAttribute('aria-valuetext')).toBe('Tự co giãn');
      expect(handle(1).getAttribute('aria-valuenow')).toBe('100');
      handle(0).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      f.detectChanges();
      expect(cols()[0]).toBe('216px');
      expect(handle(0).getAttribute('aria-valuenow')).toBe('216');
      expect(handle(0).getAttribute('aria-valuetext')).toBe('216 px');
    });
  });
});

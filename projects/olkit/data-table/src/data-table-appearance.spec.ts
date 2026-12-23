import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OlDataTable } from './data-table.component';
import type { DataTableAppearance, DataTableColumn } from './data-table.types';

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
    [paginationUnit]="unit()"
    [(pageIndex)]="page"
    [rowLabel]="label()"
  />`,
})
class Host {
  readonly look = signal<DataTableAppearance>('default');
  readonly unit = signal('bản ghi');
  readonly page = signal(1);
  readonly label = signal<((row: { id: number; name: string }) => string) | null>(null);
  readonly columns: DataTableColumn<{ id: number; name: string }>[] = [
    { key: 'name', label: 'Tên', sortKey: 'name' },
  ];
  readonly rows = Array.from({ length: 30 }, (_, i) => ({ id: i, name: `Trường ${i}` }));
}

describe('OlDataTable — appearance', () => {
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
});

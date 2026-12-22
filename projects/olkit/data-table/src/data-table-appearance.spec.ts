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
  />`,
})
class Host {
  readonly look = signal<DataTableAppearance>('default');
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

  it('bật kéo cột thì tiêu đề vẫn dính (không bị `relative` đè `sticky`)', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const th = f.nativeElement.querySelector('th:has([data-ol-data-table-resizer])') as HTMLElement;
    expect(th.classList).toContain('sticky');
    expect(th.classList).not.toContain('relative');
  });
});

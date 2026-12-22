import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OlDataTable } from './data-table.component';
import { OlDataTableCell } from './data-table-templates';
import type { DataTableColumn } from './data-table.types';

@Component({
  imports: [OlDataTable, OlDataTableCell],
  template: `
    <ol-data-table
      ariaLabel="Trường"
      [columns]="columns"
      [rows]="rows"
      rowKey="id"
      [paginated]="false"
      [cardBreakpoint]="0"
      cellOverflow="truncate"
    >
      <ng-template olDataTableCell="name" let-row
        ><a class="link">{{ row.name }}</a></ng-template
      >
      <ng-template olDataTableCell="note" let-row
        ><span class="note">{{ row.name }}</span></ng-template
      >
    </ol-data-table>
  `,
})
class Host {
  readonly rows = [{ id: 1, name: 'Trường Trung học cơ sở và Trung học phổ thông' }];
  readonly columns: DataTableColumn<{ id: number; name: string }>[] = [
    { key: 'name', label: 'Tên' },
    { key: 'note', label: 'Ghi chú', maxLines: 2 },
  ];
}

describe('OlDataTable — ô có template', () => {
  it('nội dung nằm thẳng trong ô để "…" của ô còn tác dụng; chỉ maxLines 2 mới bọc', async () => {
    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const host = f.nativeElement as HTMLElement;
    expect(host.querySelector('.link')!.parentElement!.tagName).toBe('TD');
    expect(host.querySelector('.note')!.parentElement!.className).toBe('line-clamp-2');
  });
});

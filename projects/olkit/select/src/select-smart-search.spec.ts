import { clearOverlayContainer, queryAllOverlay } from '../../core/src/testing/overlay-query';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { OlSearchFn } from '@edmicro/olkit/core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlSelect } from './select.component';

/**
 * Tìm kiếm theo từ trong `ol-select` — tên lớp thực tế:
 *   - "10 ly hoa" → "10 LÝ - HÓA" (dấu `-` chen giữa nên không phải chuỗi con);
 *   - "12 sn" → "12 SONG NGỮ" (gõ tắt chữ cái đầu);
 *   - `searchFn` của nơi dùng thay hẳn bộ so khớp mặc định.
 */
@Component({
  standalone: true,
  imports: [OlSelect],
  template: `<ol-select [options]="opts" [(value)]="val" [searchFn]="searchFn()" />`,
})
class Host {
  opts = [
    { label: '10 LÝ - HÓA', value: 'c10lh' },
    { label: '12 SONG NGỮ', value: 'c12sn' },
    { label: '11 TOÁN', value: 'c11t' },
  ];
  val = signal<unknown>(null);
  searchFn = signal<OlSearchFn | null>(null);
}

describe('OlSelect — tìm kiếm theo từ / chữ cái đầu', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;
  let cmp: OlSelect;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    f.detectChanges();
    cmp = f.debugElement.children[0].componentInstance as OlSelect;
  });

  afterEach(() => {
    f?.destroy();
    clearOverlayContainer();
    TestBed.resetTestingModule();
  });

  const labels = () =>
    queryAllOverlay<HTMLElement>(el, '[role=option]').map((o) => o.textContent?.trim());
  const search = (query: string) => {
    cmp.mo();
    cmp.onSearchInput(query);
    f.detectChanges();
  };

  it('"10 ly hoa" → chỉ 10 LÝ - HÓA', () => {
    search('10 ly hoa');
    expect(labels()).toEqual(['10 LÝ - HÓA']);
  });

  it('"12 sn" → chỉ 12 SONG NGỮ', () => {
    search('12 sn');
    expect(labels()).toEqual(['12 SONG NGỮ']);
  });

  it('searchFn tuỳ chỉnh thay bộ so khớp mặc định', () => {
    f.componentInstance.searchFn.set((o, q) => o.value === q);
    search('c11t');
    expect(labels()).toEqual(['11 TOÁN']);
    // Bộ mặc định sẽ ra 10 LÝ - HÓA; searchFn theo value thì không.
    cmp.onSearchInput('10 ly hoa');
    f.detectChanges();
    expect(labels()).toEqual([]);
  });
});

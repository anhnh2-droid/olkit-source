import { queryAllOverlay, overlayTextContent } from '../../core/src/testing/overlay-query';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlSelect } from './select.component';

/**
 * Tìm kiếm trong `ol-select` — cùng hành vi với menu (`ol-dropdown-search`):
 *   - gõ không dấu vẫn ra ("ha" → "Hà", "dang" → "Đặng");
 *   - `loading` → khung xương trong danh sách, KHÔNG báo "không tìm thấy";
 *   - rỗng: có từ khoá → Không có kết quả; chưa có mục → Chưa có mục nào.
 */
@Component({
  standalone: true,
  imports: [OlSelect],
  template: `
    <ol-select [options]="opts()" [(value)]="val" [loading]="loading()" [emptyText]="emptyText()" />
  `,
})
class Host {
  opts = signal([
    { label: 'Phạm Thu Hà', value: 'ha' },
    { label: 'Đặng Thị Mai', value: 'mai' },
    { label: 'Nguyễn Văn Hùng', value: 'hung' },
  ]);
  val = signal<unknown>(null);
  loading = signal(false);
  emptyText = signal('');
}

describe('OlSelect — tìm kiếm và trạng thái', () => {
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
    TestBed.resetTestingModule();
  });

  const on = () => f.detectChanges();
  const labels = () =>
    queryAllOverlay<HTMLElement>(el, '[role=option]').map((o) => o.textContent?.trim());
  const open = (query = '') => {
    cmp.mo();
    if (query) cmp.onSearchInput(query);
    on();
  };

  it('gõ không dấu vẫn ra: "ha" → Hà, "dang" → Đặng', () => {
    open();
    expect(labels()).toHaveLength(3); // đối chứng
    cmp.onSearchInput('ha');
    on();
    expect(labels()).toEqual(['Phạm Thu Hà']);
    cmp.onSearchInput('dang');
    on();
    expect(labels()).toEqual(['Đặng Thị Mai']);
  });

  it('loading: khung xương 3 thanh, không có mục, không báo "không tìm thấy"', () => {
    f.componentInstance.loading.set(true);
    open('xyz');
    // Đếm thanh xương trong `ol-dropdown-state` — select còn một vùng
    // `role=status` khác (báo số kết quả), lấy `[role=status]` đầu là nhầm.
    expect(queryAllOverlay(el, 'ol-dropdown-state .animate-pulse')).toHaveLength(3);
    expect(labels()).toHaveLength(0);
    expect(overlayTextContent(el)).not.toContain('Không tìm thấy');
  });

  it('có từ khoá mà không khớp → Không tìm thấy “…”', () => {
    open('xyz');
    expect(overlayTextContent(el)).toContain('Không tìm thấy “xyz”');
  });

  it('chưa có mục nào → Chưa có mục nào; emptyText của nơi dùng thắng', () => {
    f.componentInstance.opts.set([]);
    open();
    expect(overlayTextContent(el)).toContain('Chưa có mục nào');
    f.componentInstance.emptyText.set('Chưa có giáo viên');
    on();
    expect(overlayTextContent(el)).toContain('Chưa có giáo viên');
  });
});

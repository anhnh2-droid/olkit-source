import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OlSearchFn } from '@edmicro/olkit/core';
import { OlCascadeSelect, type CascadeOption } from './cascade-select.component';
import { clearOverlayContainer, queryAllOverlay } from '../../core/src/testing/overlay-query';

/**
 * Tìm "thông minh" ở danh sách CON: tên lớp thật có dấu `-` giữa các từ và
 * hay được gõ tắt theo chữ cái đầu, nên `includes` thuần không đủ.
 */
@Component({
  standalone: true,
  imports: [OlCascadeSelect],
  template: `
    <ol-cascade-select
      label="Lớp"
      parentKey="grade"
      [parentOptions]="grades"
      [options]="classes"
      [(parentValue)]="grade"
      [searchFn]="searchFn()"
    />
  `,
})
class Host {
  grades: CascadeOption[] = [
    { label: 'Khối 10', value: 10 },
    { label: 'Khối 12', value: 12 },
  ];
  classes: CascadeOption[] = [
    { label: '10A1', value: 101, grade: 10 },
    { label: '10 LÝ - HÓA', value: 102, grade: 10 },
    { label: '10 TOÁN - TIN', value: 103, grade: 10 },
    { label: '12A1', value: 121, grade: 12 },
    { label: '12 SONG NGỮ', value: 122, grade: 12 },
    { label: '12 SINH', value: 123, grade: 12 },
  ];
  grade = signal<any>(null);
  searchFn = signal<OlSearchFn<CascadeOption> | null>(null);
}

describe('OlCascadeSelect — tìm theo tiền tố từ / chữ cái đầu ở danh sách con', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;
  let cmp: OlCascadeSelect;

  beforeEach(async () => {
    // Repo chạy ZONELESS — dùng hẹn giờ giả của Vitest thay `fakeAsync`.
    vi.useFakeTimers();
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    document.body.appendChild(el);
    f.detectChanges();
    cmp = f.debugElement.query(By.directive(OlCascadeSelect)).componentInstance;
  });

  afterEach(() => {
    vi.useRealTimers();
    f?.destroy();
    el?.remove();
    clearOverlayContainer();
    TestBed.resetTestingModule();
  });

  const h = () => f.componentInstance;
  const on = () => {
    f.detectChanges();
    vi.advanceTimersByTime(0);
    f.detectChanges();
  };
  const childTrigger = () => el.querySelector('[id$="-child"][role=combobox]') as HTMLElement;
  const optLabels = () =>
    queryAllOverlay<HTMLElement>(el, '[role=option]').map((o) => o.textContent!.trim());

  /** Chọn khối, mở danh sách con và gõ `query` vào ô tìm inline. */
  const searchChild = (grade: number, query: string) => {
    h().grade.set(grade);
    on();
    childTrigger().click();
    on();
    const input = childTrigger().querySelector('input') as HTMLInputElement;
    expect(input).toBeTruthy();
    input.value = query;
    input.dispatchEvent(new Event('input'));
    on();
  };

  it('đối chứng dương: chưa gõ gì thì hiện đủ lớp của khối', () => {
    searchChild(10, '');
    expect(optLabels()).toEqual(['10A1', '10 LÝ - HÓA', '10 TOÁN - TIN']);
  });

  it('"10 ly hoa" chỉ ra "10 LÝ - HÓA" (bỏ dấu, bỏ qua dấu "-")', () => {
    searchChild(10, '10 ly hoa');
    expect(optLabels()).toEqual(['10 LÝ - HÓA']);
  });

  it('"12 sn" chỉ ra "12 SONG NGỮ" (chữ cái đầu), không ra "12 SINH"', () => {
    searchChild(12, '12 sn');
    expect(optLabels()).toEqual(['12 SONG NGỮ']);
  });

  it('searchFn tự viết thay hẳn bộ so khớp mặc định, nhận query đã trim', () => {
    const calls: string[] = [];
    h().searchFn.set((o, q) => {
      calls.push(q);
      return o.value === 103;
    });
    searchChild(10, '  10 ly hoa  ');
    expect(optLabels()).toEqual(['10 TOÁN - TIN']);
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.every((q) => q === '10 ly hoa')).toBe(true);
    expect(cmp.searchFn()).toBe(h().searchFn());
  });
});

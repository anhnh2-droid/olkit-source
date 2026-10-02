import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import TESTS from '../../../../common/data/tests.json';
import { DEFAULT_FILTERS } from '../../../../common/functions/test-query';
import { TestFilters, TestStatus } from '../../../../common/models/test.types';
import { TestFiltersComponent } from './test-filters.component';

describe('TestFiltersComponent', () => {
  let fixture: ComponentFixture<TestFiltersComponent>;
  let el: HTMLElement;
  let emitted: Partial<TestFilters>[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestFiltersComponent],
      // `ol-dropdown-item` là `<a [routerLink]>`; ca dưới BẤM vào nó nên dùng
      // route bắt hết (xem `check:spec-router`).
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
    });
  });

  async function render(filters: Partial<TestFilters> = {}) {
    fixture = TestBed.createComponent(TestFiltersComponent);
    fixture.componentRef.setInput('filters', { ...DEFAULT_FILTERS, ...filters });
    fixture.componentRef.setInput('provinces', TESTS.provinces);
    fixture.componentRef.setInput('groups', TESTS.testGroups);
    fixture.componentRef.setInput('total', 412);
    fixture.detectChanges();
    // `ngModel` của ô tìm ghi giá trị đầu bằng microtask — chờ xong rồi mới gõ.
    await fixture.whenStable();
    el = fixture.nativeElement;
    emitted = [];
    fixture.componentInstance.filtersChange.subscribe((c) => emitted.push(c));
  }

  /** Chữ trên ba nút mở bộ lọc, theo thứ tự Tỉnh · Nhóm đề · Trạng thái. */
  const triggers = () =>
    [...el.querySelectorAll('ol-dropdown button[aria-haspopup]')].map((b) => b.textContent!.trim());
  const chip = (name: string, label: string) =>
    [...el.querySelectorAll('ol-checkbox-radio-form')].find(
      (c) => c.querySelector(`input[name="${name}"]`) && c.textContent?.includes(label),
    ) as HTMLElement;

  function type(text: string) {
    const input = el.querySelector('input[type="search"]') as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('đối chứng dương: bộ lọc mặc định hiện "Mặc định"/"Tất cả" và tổng số đề', async () => {
    await render();
    expect(triggers()).toEqual(['Tỉnh: Mặc định', 'Nhóm đề: Tất cả', 'Trạng thái: Tất cả']);
    expect(el.textContent).toMatch(/412\s*đề/);
    // Mỗi tỉnh một chip, cộng chip "Mặc định" ở đầu.
    expect(el.querySelectorAll('input[name="province"]')).toHaveLength(TESTS.provinces.length + 1);
  });

  it('nhãn nút theo bộ lọc đang chọn; mã tỉnh lạ thì về "Mặc định"', async () => {
    await render({ province: '1', group: 'CUOI_HK1', status: TestStatus.Doing });
    expect(triggers()).toEqual([
      'Tỉnh: Hà Nội',
      'Nhóm đề: Đề cuối học kì 1',
      'Trạng thái: Đang làm',
    ]);
    expect((chip('province', 'Hà Nội').querySelector('input') as HTMLInputElement).checked).toBe(
      true,
    );

    fixture.componentRef.setInput('filters', { ...DEFAULT_FILTERS, province: '999' });
    fixture.detectChanges();
    expect(triggers()[0]).toBe('Tỉnh: Mặc định');
  });

  it('bấm chip tỉnh / nhóm đề phát đúng mã; mục trạng thái phát mã, "Tất cả" phát null', async () => {
    await render({ status: TestStatus.Todo });
    (chip('province', 'Hải Phòng').firstElementChild as HTMLElement).click();
    (chip('group', 'Đề kiểm tra chuyên đề').firstElementChild as HTMLElement).click();

    const item = (label: string) =>
      [...el.querySelectorAll('[role="menuitem"]')].find(
        (a) => a.textContent?.trim() === label,
      ) as HTMLElement;
    item('Đã làm').click();
    item('Tất cả').click();

    expect(emitted).toEqual([
      { province: '31' },
      { group: 'CHUYEN_DE' },
      { status: TestStatus.Finish },
      { status: null },
    ]);
  });

  it('ô tìm chỉ phát khi nhấn Enter, đã cắt khoảng trắng; gõ dở thì không phát', async () => {
    await render();
    type('  cuoi ki  ');
    expect(emitted).toEqual([]);

    const submit = new Event('submit', { cancelable: true });
    el.querySelector('form')!.dispatchEvent(submit);
    expect(submit.defaultPrevented).toBe(true);
    expect(emitted).toEqual([{ q: 'cuoi ki' }]);
  });

  it('xoá trắng ô khi đang lọc theo chữ thì bỏ lọc ngay, không đợi Enter', async () => {
    await render({ q: 'chuyên đề' });
    expect((el.querySelector('input[type="search"]') as HTMLInputElement).value).toBe('chuyên đề');
    type('');
    expect(emitted).toEqual([{ q: '' }]);
  });

  it('bấm "Bảng" ở nút đổi kiểu xem phát view = table', async () => {
    await render();
    const table = [...el.querySelectorAll('button[role="radio"]')].find((b) =>
      b.textContent?.includes('Bảng'),
    ) as HTMLButtonElement;
    table.click();
    expect(emitted).toEqual([{ view: 'table' }]);
  });
});

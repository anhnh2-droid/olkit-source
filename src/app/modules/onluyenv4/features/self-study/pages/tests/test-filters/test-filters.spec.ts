import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import TESTS from '../../../../../core/data/tests.json';
import { DEFAULT_FILTERS } from '../../../../../shared/utils/test-query';
import { TestFilterValues, TestStatus } from '../../../../../shared/models/test.types';
import { TestFilters } from './test-filters';

describe('TestFilters', () => {
  let fixture: ComponentFixture<TestFilters>;
  let el: HTMLElement;
  let emitted: Partial<TestFilterValues>[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestFilters],
      // `ol-dropdown-item` là `<a [routerLink]>`; ca dưới BẤM vào nó nên dùng
      // route bắt hết (xem `check:spec-router`).
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
    });
  });

  async function render(filters: Partial<TestFilterValues> = {}) {
    fixture = TestBed.createComponent(TestFilters);
    fixture.componentRef.setInput('filters', { ...DEFAULT_FILTERS, ...filters });
    fixture.componentRef.setInput('provinces', TESTS.provinces);
    fixture.componentRef.setInput('groups', TESTS.testGroups);
    fixture.detectChanges();
    // `ngModel` của ô tìm ghi giá trị đầu bằng microtask — chờ xong rồi mới gõ.
    await fixture.whenStable();
    el = fixture.nativeElement;
    emitted = [];
    fixture.componentInstance.filtersChange.subscribe((c) => emitted.push(c));
  }

  /** Chữ trên ba nút mở bộ lọc: chỉ tên trường, theo thứ tự Tỉnh thành · Nhóm đề · Trạng thái. */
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

  it('đối chứng dương: ba nút lọc chỉ hiện tên trường, không hiện tổng số đề', async () => {
    await render();
    expect(triggers()).toEqual(['Tỉnh thành', 'Nhóm đề', 'Trạng thái']);
    expect(el.textContent).not.toMatch(/412\s*đề/);
    // Mỗi tỉnh một chip, cộng chip "Mặc định" ở đầu.
    expect(el.querySelectorAll('input[name="province"]')).toHaveLength(TESTS.provinces.length + 1);
  });

  it('nhãn nút không đổi theo bộ lọc đang chọn; chip tỉnh đang chọn vẫn được đánh dấu', async () => {
    await render({ province: '1', group: 'CUOI_HK1', status: TestStatus.Doing });
    expect(triggers()).toEqual(['Tỉnh thành', 'Nhóm đề', 'Trạng thái']);
    expect((chip('province', 'Hà Nội').querySelector('input') as HTMLInputElement).checked).toBe(
      true,
    );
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

  it('nút "Xóa bộ lọc" chỉ hiện khi có lọc; bấm thì phát xóa hết', async () => {
    await render();
    expect(el.textContent).not.toContain('Xóa bộ lọc');

    await render({ province: '1', group: 'CUOI_HK1', status: TestStatus.Doing, q: 'cuoi ki' });
    const clearBtn = [...el.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Xóa bộ lọc',
    ) as HTMLButtonElement;
    expect(clearBtn).toBeDefined();
    clearBtn.click();
    expect(emitted).toEqual([{ province: '', group: '', status: null, q: '' }]);
    // ngModel của ô tìm ghi giá trị bằng microtask, như lúc render ban đầu.
    await fixture.whenStable();
    fixture.detectChanges();
    expect((el.querySelector('input[type="search"]') as HTMLInputElement).value).toBe('');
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

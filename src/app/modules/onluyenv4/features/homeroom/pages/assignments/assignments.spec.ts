import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HOMEROOM_SUBJECTS,
  homeroomAssignments,
  homeroomStudents,
  homeroomSubmissions,
} from '../../../../core/data/homeroom-builder';
import {
  assignmentsInRange,
  computeKpis,
  studentProgressRows,
} from '../../../../shared/utils/homeroom-stats';
import { DateRangeFilter } from '../../components/date-range-filter/date-range-filter';
import { Assignments } from './assignments';

/**
 * Tab Báo cáo bài tập — lớp 6A1, khoảng ngày đọc từ URL.
 *
 * Mở ở `?from=2026-09-01&to=2026-09-30` (tháng 9, đã qua) thay vì tháng này
 * mặc định: dữ liệu dày và không phụ thuộc hôm nay rơi vào ngày nào của tháng.
 * Component vẫn lấy `new Date()` làm hôm nay (bộ sinh giao bài theo độ lệch
 * so với hôm nay), nên số kỳ vọng được tính lại trong test bằng CHÍNH các hàm
 * thuần đó với `cmp.today` — không chép cứng con số.
 *
 * Router thật + route bắt mọi URL: điều hướng tới URL có query trước khi dựng
 * component, `ActivatedRoute` gốc đọc ra đúng `from`/`to`.
 */

const RANGE = { from: '2026-09-01', to: '2026-09-30' };

describe('Assignments', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<Assignments>;
  let el: HTMLElement;
  let cmp: Assignments;

  const text = () => el.textContent ?? '';
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  /** Số liệu kỳ vọng — cùng hàm thuần, cùng hôm nay với component. */
  const expectedData = () => {
    const students = homeroomStudents('6A1');
    const assignments = assignmentsInRange(homeroomAssignments(cmp.today), RANGE);
    const submissions = homeroomSubmissions('6A1', cmp.today);
    return {
      kpis: computeKpis(students, assignments, submissions),
      rows: studentProgressRows(students, HOMEROOM_SUBJECTS, assignments, submissions),
    };
  };

  const tableRows = () =>
    [...el.querySelectorAll('app-assignment-matrix tbody tr')] as HTMLTableRowElement[];
  const rowName = (tr: HTMLTableRowElement) => tr.querySelector('a')!.textContent!.trim();
  const infoText = () =>
    [...el.querySelectorAll('p')].find((p) => p.textContent!.includes('Hiển thị'))?.textContent;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [Assignments],
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
    });
    await TestBed.inject(Router).navigateByUrl(
      `/onluyenv4/homeroom/assignments?from=${RANGE.from}&to=${RANGE.to}`,
    );
    fixture = TestBed.createComponent(Assignments);
    el = fixture.nativeElement as HTMLElement;
    cmp = fixture.componentInstance;
    await render();
  });

  it('đối chứng dương: tiêu đề "Lớp 6A1", khoảng ngày lấy từ URL', () => {
    expect(el.querySelector('h2')?.textContent?.trim()).toBe('Lớp 6A1');
    expect(cmp.classId()).toBe('6A1');
    expect(cmp.range()).toEqual(RANGE);
  });

  it('4 thẻ KPI đúng nhãn, số khớp computeKpis trên cùng dữ liệu', () => {
    const k = expectedData().kpis;
    const cards = [...el.querySelectorAll('app-homeroom-kpi-card')];
    expect(cards).toHaveLength(4);
    const view = cards.map((c) => ({
      label: c.querySelector('span.text-xs.font-medium')!.textContent!.trim(),
      value: c.querySelector('p.mt-3 > span')!.textContent!.trim(),
    }));
    expect(view).toEqual([
      { label: 'Bài đã giao', value: String(k.assignmentCount) },
      { label: 'Tỉ lệ nộp', value: `${k.submitRatePct}%` },
      { label: 'Bài chưa nộp', value: String(k.pendingCount) },
      { label: 'Lượt quá hạn', value: String(k.overdueCount) },
    ]);
    expect(text()).toContain(`Toàn lớp · ${k.studentCount} học sinh`);
    expect(text()).toContain('01/09 – 30/09');
  });

  it('bảng trang 1: 10 dòng đúng thứ tự quá hạn giảm dần, "Hiển thị 1–10 trên 37 học sinh"', () => {
    const rows = tableRows();
    expect(rows).toHaveLength(10);
    expect(rows.map(rowName)).toEqual(
      expectedData()
        .rows.slice(0, 10)
        .map((r) => r.student.name),
    );
    expect(infoText()?.trim()).toBe('Hiển thị 1–10 trên 37 học sinh');
  });

  it('gõ "giang" vào ô tìm thì bảng chỉ còn Đặng Minh Giang và về trang 1', async () => {
    cmp.page.set(2);
    await render();
    expect(tableRows()[0].cells[0].textContent!.trim()).toBe('11');

    const input = el.querySelector('ol-input input') as HTMLInputElement;
    input.value = 'giang';
    input.dispatchEvent(new Event('input'));
    await render();

    expect(cmp.query()).toBe('giang');
    expect(cmp.page()).toBe(1);
    expect(tableRows().map(rowName)).toEqual(['Đặng Minh Giang']);
    expect(tableRows()[0].cells[0].textContent!.trim()).toBe('1');
    expect(infoText()?.trim()).toBe('Hiển thị 1–1 trên 1 học sinh');
  });

  it('tìm không khớp ai thì hiện trạng thái rỗng thay cho bảng', async () => {
    cmp.query.set('khongcoten');
    await render();
    expect(el.querySelector('app-assignment-matrix')).toBeNull();
    expect(text()).toContain('Không có học sinh khớp');
  });

  it('bấm "Tổng hợp nhanh" thì mở popup tổng hợp của lớp', async () => {
    expect(cmp.summaryOpen()).toBe(false);
    const button = [...el.querySelectorAll('ol-button button')].find((b) =>
      b.textContent!.includes('Tổng hợp nhanh'),
    ) as HTMLButtonElement;
    button.click();
    await render();
    expect(cmp.summaryOpen()).toBe(true);
    expect(text()).toContain('Tổng hợp bài tập Lớp 6A1');
  });

  it('đổi khoảng ngày thì ghi from/to lên URL, giữ các query khác', async () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const next = { from: '2026-08-01', to: '2026-08-31' };

    const filter = fixture.debugElement.query(By.directive(DateRangeFilter))
      .componentInstance as DateRangeFilter;
    filter.rangeChange.emit(next);

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith([], {
      relativeTo: TestBed.inject(ActivatedRoute),
      queryParams: next,
      queryParamsHandling: 'merge',
    });
  });

  it('bấm "Xuất file" tải CSV tên theo lớp + khoảng ngày, đủ mọi học sinh (không chỉ trang 1)', async () => {
    const blobs: Blob[] = [];
    const createUrl = vi.spyOn(URL, 'createObjectURL').mockImplementation((b) => {
      blobs.push(b as Blob);
      return 'blob:x';
    });
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    let download = '';
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      download = this.download;
    });

    const button = [...el.querySelectorAll('ol-button button')].find((b) =>
      b.textContent!.includes('Xuất file'),
    ) as HTMLButtonElement;
    button.click();

    expect(click).toHaveBeenCalledTimes(1);
    expect(download).toBe('bao-cao-bai-tap-6a1-2026-09-01_2026-09-30.csv');
    const csv = await blobs[0].text();
    const lines = csv.replace('\uFEFF', '').split('\r\n');
    expect(lines[0].startsWith('STT,Học sinh,Tài khoản,')).toBe(true);
    expect(lines).toHaveLength(37 + 1);
    expect(lines[1]).toContain(expectedData().rows[0].student.name);
    expect(revoke).toHaveBeenCalledWith('blob:x');

    createUrl.mockRestore();
    revoke.mockRestore();
    click.mockRestore();
  });
});

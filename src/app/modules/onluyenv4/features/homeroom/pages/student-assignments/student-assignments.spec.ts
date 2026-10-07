import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HOMEROOM_SUBJECTS,
  homeroomAssignments,
  homeroomSubmissions,
} from '../../../../core/data/homeroom-builder';
import {
  assignmentsInRange,
  filterBySubmission,
  studentAssignmentRows,
  submissionCounts,
} from '../../../../shared/utils/homeroom-stats';
import type { StudentAssignmentRow } from '../../../../shared/models/homeroom.types';
import { HeaderSlotStore } from '../../../../core/services/header-slot.store';
import { StudentAssignments } from './student-assignments';

/**
 * Màn bài tập của một học sinh (`/onluyenv4/homeroom/assignments/:studentId`).
 *
 * Dữ liệu sinh đồng bộ theo độ lệch so với `today` của component. Ghim giờ hệ
 * thống (chỉ giả `Date`, không giả bộ hẹn giờ) để khoảng QUÁ KHỨ trên URL
 * (01/08 – 30/09) luôn nằm trong 120 ngày lịch sử của bộ sinh — không ghim thì
 * vài tháng nữa khoảng này rơi ra ngoài và bảng rỗng, các ca đếm xanh giả.
 *
 * Số kỳ vọng tính lại bằng CHÍNH các hàm thuần của màn, từ `cmp.today`.
 */
const RANGE = { from: '2026-08-01', to: '2026-09-30' };
const STUDENT_ID = '6A1-01';

describe('StudentAssignments', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<StudentAssignments>;
  let el: HTMLElement;
  let cmp: StudentAssignments;
  let router: Router;

  const render = () => fixture.detectChanges();
  const bodyRows = () => [...el.querySelectorAll<HTMLTableRowElement>('tbody tr')];
  /** Nút ← nằm trên HEADER (2026-10-07): màn khai qua `HeaderSlotStore.setBack`. */
  const headerBack = () => TestBed.inject(HeaderSlotStore).back();
  const cell = (row: HTMLTableRowElement, i: number) => row.querySelectorAll('td')[i];
  const cellText = (row: HTMLTableRowElement, i: number) => cell(row, i)?.textContent?.trim() ?? '';

  function create(studentId: string): void {
    const paramMap = convertToParamMap({ studentId });
    const queryParamMap = convertToParamMap(RANGE);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [StudentAssignments],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: '**', children: [] }]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(paramMap),
            queryParamMap: of(queryParamMap),
            snapshot: { paramMap, queryParamMap },
          },
        },
      ],
    });
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(StudentAssignments);
    el = fixture.nativeElement as HTMLElement;
    cmp = fixture.componentInstance;
  }

  /** Dòng của học sinh theo một môn — cùng nguồn với component. */
  function expectedRows(subjectId: string): StudentAssignmentRow[] {
    return studentAssignmentRows(
      STUDENT_ID,
      HOMEROOM_SUBJECTS,
      assignmentsInRange(homeroomAssignments(cmp.today), RANGE),
      homeroomSubmissions('6A1', cmp.today),
    ).filter((r) => r.subject.id === subjectId);
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 9, 2, 9, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('đối chứng dương: tên, chữ cái avatar "VA", nút quay lại, không có đường dẫn', () => {
    create(STUDENT_ID);
    render();
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Nguyễn Văn An');
    expect(el.querySelector('ol-avatar')?.textContent).toContain('VA');
    // Breadcrumb đã bỏ (người dùng 2026-10-02); nút ← lên HEADER (2026-10-07) —
    // thân trang không còn nút quay lại, màn khai nhãn cho header
    expect(el.querySelector('ol-breadcrumb')).toBeNull();
    expect(el.textContent).not.toContain('Danh sách học sinh');
    expect(headerBack()?.label).toBe('Danh sách học sinh');
    // Có dữ liệu thật trong khoảng — không thì mọi ca dưới xanh giả.
    expect(bodyRows().length).toBeGreaterThan(0);
  });

  it('dãy môn: môn đầu (Toán) chọn sẵn; chọn Tiếng Anh thì bảng chỉ còn bài Tiếng Anh', () => {
    create(STUDENT_ID);
    render();
    const pressed = () => [
      ...el.querySelectorAll<HTMLButtonElement>('ol-button-group button[aria-pressed="true"]'),
    ];

    expect(pressed()).toHaveLength(1);
    expect(pressed()[0].textContent?.trim()).toBe('Toán');
    expect(pressed()[0].classList).toContain('bg-brand');
    expect(bodyRows().every((r) => cellText(r, 1).startsWith('Toán'))).toBe(true);

    cmp.selectSubject('english');
    render();
    expect(pressed()).toHaveLength(1);
    expect(pressed()[0].textContent?.trim()).toBe('Tiếng Anh');
    expect(pressed()[0].classList).toContain('bg-brand');
    const toan = [...el.querySelectorAll<HTMLButtonElement>('ol-button-group button')].find(
      (b) => b.textContent?.trim() === 'Toán',
    )!;
    expect(toan.getAttribute('aria-pressed')).toBe('false');
    expect(toan.classList).not.toContain('bg-brand');

    const rows = bodyRows();
    expect(rows.length).toBe(Math.min(10, expectedRows('english').length));
    expect(
      rows.every((r) => cell(r, 1).querySelector('p')?.textContent?.trim() === 'Tiếng Anh'),
    ).toBe(true);
  });

  it('ba nút lọc đếm đúng theo môn; "Chưa nộp" chỉ còn bài chưa nộp hoặc quá hạn', () => {
    create(STUDENT_ID);
    render();
    const math = expectedRows('math');
    const counts = submissionCounts(math);
    // Dữ liệu phải có cả hai phía, không thì ca lọc vô nghĩa.
    expect(counts.pending).toBeGreaterThan(0);
    expect(counts.submitted).toBeGreaterThan(0);

    const labels = [...el.querySelectorAll('ol-segmented [role="radio"]')].map((b) =>
      b.textContent?.trim(),
    );
    expect(labels).toEqual([
      `Tất cả (${counts.all})`,
      `Chưa nộp (${counts.pending})`,
      `Đã nộp (${counts.submitted})`,
    ]);

    cmp.setFilter('pending');
    render();
    const pending = filterBySubmission(math, 'pending');
    expect(pending.every((r) => r.status === 'pending' || r.status === 'overdue')).toBe(true);
    const rows = bodyRows();
    expect(rows.length).toBe(Math.min(10, pending.length));
    expect(rows.every((r) => ['Chưa nộp', 'Quá hạn'].includes(cellText(r, 4)))).toBe(true);
    expect(
      el.querySelector('ol-segmented [role="radio"][aria-checked="true"]')?.textContent?.trim(),
    ).toBe(`Chưa nộp (${counts.pending})`);
  });

  it('hạn nộp chữ đỏ đúng với bài quá hạn hoặc nộp muộn, các bài khác không đỏ', () => {
    create(STUDENT_ID);
    render();
    // Chọn môn có trên trang 1 cả dòng đỏ lẫn dòng thường, để ca kiểm được hai chiều.
    const subject = HOMEROOM_SUBJECTS.find((s) => {
      const rows = expectedRows(s.id).slice(0, 10);
      return (
        rows.some((r) => r.status === 'overdue' || r.status === 'late') &&
        rows.some((r) => r.status === 'submitted' || r.status === 'pending')
      );
    });
    expect(subject, 'không môn nào có cả dòng đỏ lẫn dòng thường').toBeTruthy();
    cmp.selectSubject(subject!.id);
    render();

    const expected = expectedRows(subject!.id).slice(0, 10);
    const rows = bodyRows();
    expect(rows).toHaveLength(expected.length);
    rows.forEach((row, i) => {
      const missed = expected[i].status === 'overdue' || expected[i].status === 'late';
      const due = cell(row, 3);
      expect(due.classList.contains('text-fg-danger'), `dòng ${i} (${expected[i].status})`).toBe(
        missed,
      );
    });
  });

  it('phân trang: "Hiển thị 1–10 trên N bài" khi môn có hơn 10 bài', () => {
    create(STUDENT_ID);
    render();
    const n = expectedRows('math').length;
    expect(n).toBeGreaterThan(10);
    expect(el.textContent).toContain(`Hiển thị 1–10 trên ${n} bài`);
    expect(bodyRows()).toHaveLength(10);
  });

  it('mã học sinh lạ: báo "Không tìm thấy học sinh" kèm liên kết về danh sách', () => {
    create('khong-co');
    render();
    expect(el.querySelector('app-page-state')?.textContent).toContain('Không tìm thấy học sinh');
    expect(el.querySelector('h1')).toBeNull();
    expect(el.querySelector('table')).toBeNull();
    const back = [...el.querySelectorAll('a')].find((a) =>
      a.textContent?.includes('Về danh sách học sinh'),
    );
    expect(back?.getAttribute('href')).toBe('/onluyenv4/homeroom/assignments');
  });

  it('goBack quay về bảng Báo cáo bài tập, giữ lớp và khoảng ngày (gọi thẳng và qua nút ← header)', () => {
    create(STUDENT_ID);
    render();
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const expected = [
      ['/onluyenv4/homeroom/assignments'],
      { queryParams: { class: '6A1', from: RANGE.from, to: RANGE.to } },
    ];

    cmp.goBack();
    expect(nav).toHaveBeenCalledTimes(1);
    expect(nav).toHaveBeenLastCalledWith(...expected);

    headerBack()!.onBack();
    expect(nav).toHaveBeenCalledTimes(2);
    expect(nav).toHaveBeenLastCalledWith(...expected);
  });

  it('rời màn thì gỡ nút ← khỏi header', () => {
    create(STUDENT_ID);
    render();
    expect(headerBack()).not.toBeNull();
    fixture.destroy();
    expect(headerBack()).toBeNull();
  });
});

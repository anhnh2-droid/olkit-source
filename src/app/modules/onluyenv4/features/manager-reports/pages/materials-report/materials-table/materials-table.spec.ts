import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  MATERIAL_METRIC_COLUMNS,
  type MaterialReportRow,
} from '../../../../../shared/models/manager-materials-report.types';
import { MaterialsTable } from './materials-table';

const makeRow = (i: number, over: Partial<MaterialReportRow> = {}): MaterialReportRow => ({
  id: `R${String(i).padStart(3, '0')}`,
  schoolId: `S${String(i).padStart(3, '0')}`,
  label: `Trường ${String(i).padStart(3, '0')}`,
  sublabel: 'THCS',
  lecture: i,
  presentation: 0,
  interactive: 0,
  assessment: 0,
  selfStudy: 0,
  pending: i * 2,
  ...over,
});

describe('MaterialsTable', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MaterialsTable],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(rows: MaterialReportRow[]) {
    const fixture = TestBed.createComponent(MaterialsTable);
    fixture.componentRef.setInput('rows', rows);
    fixture.componentRef.setInput('labelHeader', 'Trường');
    fixture.componentRef.setInput('unit', 'trường');
    fixture.detectChanges();
    return fixture;
  }

  const headers = (el: HTMLElement) =>
    [...el.querySelectorAll('[role="columnheader"]')].map((h) =>
      h.textContent?.replace(/\s+/g, ' ').trim(),
    );

  const bodyRows = (el: HTMLElement) =>
    [...el.querySelectorAll('[role="table"] [role="row"]')].slice(1);

  /** Tên trường là NÚT (bấm để lọc), nên tra bằng `button` chứ không `span`. */
  const names = (el: HTMLElement) =>
    bodyRows(el).map((r) => r.querySelector('[role="cell"] + div button')?.textContent?.trim());

  it('đối chứng dương: tám đầu cột, đúng tên và đúng thứ tự của file nguồn', () => {
    const el = render([makeRow(1)]).nativeElement as HTMLElement;

    expect(headers(el)).toEqual(['STT', 'Trường', ...MATERIAL_METRIC_COLUMNS.map((c) => c.label)]);
  });

  it('đầu cột thứ hai lấy từ input — đổi cách gom thì đổi theo', () => {
    const fixture = render([makeRow(1)]);
    fixture.componentRef.setInput('labelHeader', 'Môn học');
    fixture.detectChanges();

    expect(headers(fixture.nativeElement as HTMLElement)[1]).toBe('Môn học');
  });

  /**
   * Mặc định theo TÊN, không theo một cột số: `pending` không phải tổng của
   * năm cột kia nên không cột nào đáng làm mặc định (xem lớp `MaterialsTable`).
   */
  it('mở ra đã xếp theo tên A → Z', () => {
    const el = render([makeRow(3), makeRow(1), makeRow(2)]).nativeElement as HTMLElement;

    expect(names(el)).toEqual(['Trường 001', 'Trường 002', 'Trường 003']);
  });

  it('bấm một cột số lần đầu thì xếp GIẢM dần, bấm lại thì đảo chiều', () => {
    const fixture = render([makeRow(1), makeRow(2), makeRow(3)]);
    const cmp = fixture.componentInstance as unknown as {
      sortBy: (k: string) => void;
      sorted: () => MaterialReportRow[];
      sortDir: () => string;
    };

    cmp.sortBy('pending');
    expect(cmp.sortDir()).toBe('desc');
    expect(cmp.sorted().map((r) => r.pending)).toEqual([6, 4, 2]);

    cmp.sortBy('pending');
    expect(cmp.sorted().map((r) => r.pending)).toEqual([2, 4, 6]);
  });

  it('bấm cột TÊN lần đầu thì xếp A → Z, không phải Z → A', () => {
    const fixture = render([makeRow(1), makeRow(2)]);
    const cmp = fixture.componentInstance as unknown as {
      sortBy: (k: string) => void;
      sortDir: () => string;
    };

    cmp.sortBy('lecture');
    cmp.sortBy('label');

    expect(cmp.sortDir()).toBe('asc');
  });

  it('chia 20 dòng một trang; chân bảng nói rõ đang xem đoạn nào', () => {
    const rows = Array.from({ length: 25 }, (_, i) => makeRow(i + 1));
    const el = render(rows).nativeElement as HTMLElement;

    expect(bodyRows(el)).toHaveLength(20);
    expect(el.textContent).toContain('Hiện 1–20 trên 25 trường');
  });

  /** Lọc lại khi đang ở trang cuối thì trang đó rỗng, bảng trông như hỏng. */
  it('đổi danh sách dòng thì về trang 1', () => {
    const fixture = render(Array.from({ length: 25 }, (_, i) => makeRow(i + 1)));
    const cmp = fixture.componentInstance as unknown as {
      page: { set: (n: number) => void; (): number };
    };

    cmp.page.set(2);
    expect(cmp.page()).toBe(2);

    fixture.componentRef.setInput('rows', [makeRow(1)]);
    fixture.detectChanges();

    expect(cmp.page()).toBe(1);
  });

  /**
   * Người dùng chốt 2026-12-23: chân bảng chỉ còn "Hiện …" + phân trang. Dải
   * thẻ số liệu trên bảng cộng đúng cùng phạm vi ấy nên in lại ở đây là nói
   * hai lần một chuyện.
   */
  it('đối chứng âm: chân bảng không in lại tổng sáu cột', () => {
    const rows = Array.from({ length: 25 }, (_, i) => makeRow(i + 1));
    const el = render(rows).nativeElement as HTMLElement;
    const foot = [...el.querySelectorAll('p')].at(-1)?.textContent?.trim();

    expect(foot).toBe('Hiện 1–20 trên 25 trường');
    expect(el.textContent).not.toContain('bài giảng');
  });

  /**
   * Tên trường phải là `<button>` thật, không phải `<span>` gắn `(click)`:
   * bàn phím Tab tới được, Enter chạy, trình đọc màn hình gọi đúng là nút.
   */
  it('bấm tên trường phát selectSchool kèm mã trường, không phải mã dòng', () => {
    const fixture = render([makeRow(1), makeRow(2)]);
    const got: string[] = [];
    fixture.componentInstance.selectSchool.subscribe((id: string) => got.push(id));

    const btn = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="cell"] + div button',
    ) as HTMLButtonElement;

    expect(btn.tagName).toBe('BUTTON');
    btn.click();

    expect(got).toEqual(['S001']);
  });

  /** Chế độ "Chi tiết môn" có `id` là "trường|môn" — nút vẫn phát MÃ TRƯỜNG. */
  it('ở chế độ chi tiết vẫn phát mã trường chứ không phát id dòng', () => {
    const fixture = render([makeRow(1, { id: 'S001|TOAN', sublabel: 'Toán' })]);
    const got: string[] = [];
    fixture.componentInstance.selectSchool.subscribe((id: string) => got.push(id));

    (
      (fixture.nativeElement as HTMLElement).querySelector(
        '[role="cell"] + div button',
      ) as HTMLButtonElement
    ).click();

    expect(got).toEqual(['S001']);
  });

  it('danh sách rỗng thì hiện lời nhắc bỏ bớt tiêu chí, không hiện bảng trắng', () => {
    const el = render([]).nativeElement as HTMLElement;

    expect(el.querySelector('[role="table"]')).toBeNull();
    expect(el.textContent).toContain('Không có số liệu nào');
  });
});

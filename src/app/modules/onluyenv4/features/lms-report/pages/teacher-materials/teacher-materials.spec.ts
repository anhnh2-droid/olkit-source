import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  LMS_REPORT_MATERIALS,
  LMS_REPORT_TEACHERS,
} from '../../../../core/data/lms-report-builder';
import { buildReportRows } from '../../../../shared/utils/lms-report-query';
import { TeacherMaterials } from './teacher-materials';

/** Thầy cô có nhiều học liệu nhất — chắc chắn sang được trang thứ hai. */
const BUSIEST = [...LMS_REPORT_TEACHERS].sort(
  (a, b) =>
    LMS_REPORT_MATERIALS.filter((m) => m.teacherId === b.id).length -
    LMS_REPORT_MATERIALS.filter((m) => m.teacherId === a.id).length,
)[0];

const countOf = (id: string) => LMS_REPORT_MATERIALS.filter((m) => m.teacherId === id).length;

describe('TeacherMaterials', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeacherMaterials],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render(teacherId = BUSIEST.id) {
    const fixture = TestBed.createComponent(TeacherMaterials);
    fixture.componentRef.setInput('teacherId', teacherId);
    fixture.detectChanges();
    return fixture;
  }

  const dataRows = (el: HTMLElement) =>
    [...el.querySelectorAll('[role="table"] > [role="row"]')].slice(1);

  const cells = (row: Element) => [...row.querySelectorAll('[role="cell"]')];

  it('đối chứng dương: dựng được màn, đầu màn mang tên và email thầy cô', () => {
    const el = render().nativeElement as HTMLElement;

    // h2 chứ không h1: khung app đã dựng h1 mang tên trang (`ol-app-header`)
    expect(el.querySelector('h2')?.textContent).toContain(BUSIEST.name);
    expect(el.querySelector('h2')?.textContent).toContain(BUSIEST.email);
  });

  it('bảng đúng sáu cột của bản thiết kế', () => {
    const heads = [
      ...(render().nativeElement as HTMLElement).querySelectorAll('[role="columnheader"]'),
    ].map((h) => h.textContent?.replace(/\s+/g, ' ').trim());

    expect(heads).toEqual(['STT', 'Học liệu số', 'Đã nộp sở', 'Nộp trường', 'Số tiết', 'Tác vụ']);
  });

  it('một trang 10 dòng, STT đánh từ 1', () => {
    const el = render().nativeElement as HTMLElement;

    expect(dataRows(el)).toHaveLength(10);
    expect(cells(dataRows(el)[0])[0].textContent?.trim()).toBe('1');
  });

  /**
   * Điểm dễ trôi nhất của cả tính năng: mở chi tiết ra đếm tay phải đúng bằng
   * con số ở bảng tổng. Ca này so thẳng hai nguồn.
   */
  it('tổng ở chân bảng khớp cột "Học liệu đã tạo" của bảng tổng', () => {
    const el = render().nativeElement as HTMLElement;
    const row = buildReportRows(LMS_REPORT_TEACHERS, LMS_REPORT_MATERIALS, {
      subjectId: null,
      gradeId: null,
    }).find((r) => r.teacher.id === BUSIEST.id)!;

    expect(row.created).toBe(countOf(BUSIEST.id));
    expect(el.textContent).toContain(`trong ${row.created}`);
  });

  it('đổi "Số lượng xem" sang 20 thì một trang có 20 dòng và về trang 1', () => {
    const fixture = render();
    const el = fixture.nativeElement as HTMLElement;
    const page = fixture.componentInstance as unknown as {
      page: { set(n: number): void };
      setPageSize(n: number): void;
    };
    page.page.set(2);
    fixture.detectChanges();
    page.setPageSize(20);
    fixture.detectChanges();

    expect(dataRows(el)).toHaveLength(20);
    expect(cells(dataRows(el)[0])[0].textContent?.trim()).toBe('1');
  });

  /**
   * Ô trắng không phân biệt được "chưa nộp" với "thiếu dữ liệu" — hai thứ dẫn
   * tới hai hành động khác hẳn nhau, nên chưa nộp phải hiện dấu "—".
   */
  it('hai cột duyệt: đã nộp có icon, chưa nộp hiện dấu —', () => {
    const el = render().nativeElement as HTMLElement;
    const daNop = LMS_REPORT_MATERIALS.filter((m) => m.teacherId === BUSIEST.id).slice(0, 10);
    const row = dataRows(el)[0];
    const oSo = cells(row)[2];

    expect(daNop.length).toBeGreaterThan(0);
    if (daNop[0].department) expect(oSo.querySelector('ol-icon')).not.toBeNull();
    else expect(oSo.textContent).toContain('—');
  });

  it('mã giáo viên lạ hiện lời nhắc kèm lối quay lại, không phải trang trắng', () => {
    const el = render('GV404').nativeElement as HTMLElement;

    expect(el.querySelector('[role="table"]')).toBeNull();
    expect(el.textContent).toContain('Không tìm thấy giáo viên');
    expect(el.textContent).toContain('Về Báo cáo học liệu số');
  });
});

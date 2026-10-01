import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { TeacherReportComponent } from './teacher-report.component';

/**
 * Trang báo cáo giáo viên bộ môn.
 *
 * Dữ liệu đồng bộ từ bộ sinh `models/report-builder.ts` ← `data/reports.json`:
 * đổi kỳ/lớp/lọc là số liệu tính lại ngay, không phải chờ.
 *
 * ## Vì sao ngưỡng 20 giây
 *
 * Ca chọn lớp dựng bảng 22 học sinh + 15 dòng × 20 cột phổ điểm; trong jsdom
 * mất vài giây (trên Chromium thật ~190ms, đo 2026-09-26). Ngưỡng 5 giây mặc
 * định làm ca này đỏ chập chờn tuỳ máy.
 */
describe('TeacherReportComponent', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<TeacherReportComponent>;
  let el: HTMLElement;
  let cmp: TeacherReportComponent;

  const render = () => fixture.detectChanges();
  const text = () => el.textContent ?? '';

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TeacherReportComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
    fixture = TestBed.createComponent(TeacherReportComponent);
    el = fixture.nativeElement as HTMLElement;
    cmp = fixture.componentInstance;
  });

  it('đối chứng dương: tiêu đề có tên môn và tên giáo viên', () => {
    render();
    expect(text()).toContain('Báo cáo giảng dạy · Toán');
    expect(text()).toContain('GV Nguyễn Thu Hương');
  });

  it('mở trang ở kỳ mặc định của context (Học kỳ I)', () => {
    expect(cmp.periodId()).toBe('sem_1');
  });

  it('chế độ tất cả lớp: 4 KPI tổng và một biểu đồ mỗi khối', () => {
    render();
    expect(el.querySelectorAll('app-report-kpi-card')).toHaveLength(4);
    expect(text()).toContain('Lớp dẫn đầu');
    expect(el.querySelectorAll('app-grade-completion-chart')).toHaveLength(2);
    expect(el.querySelector('app-student-result-table')).toBeNull();
  });

  it('bấm cột lớp trong biểu đồ thì mở chi tiết lớp đó', () => {
    render();
    const bar = el.querySelector<HTMLButtonElement>(
      'app-grade-completion-chart button[aria-label^="Lớp 10A2"]',
    );
    expect(bar).toBeTruthy();
    bar!.click();
    render();
    expect(cmp.selectedClassId()).toBe('cls_10a2');
    expect(text()).toContain('Kết quả theo từng nhiệm vụ · lớp 10A2');
    expect(el.querySelector('app-grade-completion-chart')).toBeNull();
  });

  it('chế độ một lớp: KPI danh sách, bảng nhiệm vụ và bảng học sinh', () => {
    cmp.selectClass('cls_10a1');
    render();
    expect(text()).toContain('Bài có điểm TB thấp');
    expect(text()).toContain('Học sinh cần hỗ trợ');
    expect(el.querySelectorAll('app-task-detail-table tbody tr').length).toBeGreaterThan(0);
    // 10A1 có 22 học sinh theo context.
    expect(el.querySelectorAll('app-student-result-table tbody tr')).toHaveLength(22);
  });

  it('lọc "chỉ HS cần chú ý" thu hẹp bảng, thẻ "cần hỗ trợ" vẫn tính trên cả lớp', () => {
    cmp.selectClass('cls_10a4');
    const all = cmp.studentsReport()!.students.length;
    cmp.weakOnly.set(true);
    const weak = cmp.studentsReport()!.students.length;
    expect(weak).toBeGreaterThan(0);
    expect(weak).toBeLessThan(all);
    expect(cmp.allStudents()!.students.length).toBe(all);
  });

  it('đổi kỳ thì số liệu tính lại', () => {
    const sem1 = cmp.classesReport().totals.taskCount;
    cmp.selectPeriod('m_2026_08');
    expect(cmp.classesReport().meta.periodId).toBe('m_2026_08');
    expect(cmp.classesReport().totals.taskCount).toBeLessThan(sem1);
  });

  it('đổi lớp thì mọi số liệu theo lớp MỚI — tiêu đề và số không lệch nhau', () => {
    cmp.selectClass('cls_10a1');
    cmp.selectClass('cls_11b3');
    expect(cmp.tasksReport()?.meta.classId).toBe('cls_11b3');
    expect(cmp.studentsReport()?.meta.classId).toBe('cls_11b3');
    expect(cmp.selectedClass()?.id).toBe('cls_11b3');
  });

  it('quay về "Tất cả lớp" thì bỏ dữ liệu chi tiết lớp', () => {
    cmp.selectClass('cls_10a1');
    cmp.selectClass(null);
    expect(cmp.tasksReport()).toBeNull();
    expect(cmp.studentsReport()).toBeNull();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { Observable, delay } from 'rxjs';
import { Injectable } from '@angular/core';
import type { StudentQuery } from '../../../../data/bao-cao/teacher-report.data';
import { TeacherReportService } from '../../services/teacher-report.service';
import { TeacherReportComponent } from './teacher-report.component';

/**
 * Service giả: 10A1 trả CHẬM (1,5s), mọi lớp khác nhanh như thường.
 *
 * Cần thiết cho ca "đổi lớp liền tay". Với mock trễ cố định 600ms, yêu cầu gửi
 * trước luôn về trước — thay `switchMap` bằng `mergeMap` mà ca đó vẫn xanh
 * (đã tiêm thử, 2026-09-26). Lỗi đua chỉ lộ khi yêu cầu CŨ về SAU.
 */
@Injectable()
class SlowFirstClassService extends TeacherReportService {
  private slow<T>(classId: string, src: Observable<T>): Observable<T> {
    return classId === 'cls_10a1' ? src.pipe(delay(900)) : src;
  }
  override getClassTasks(classId: string, subjectId: string, periodId: string) {
    return this.slow(classId, super.getClassTasks(classId, subjectId, periodId));
  }
  override getClassStudents(
    classId: string,
    subjectId: string,
    periodId: string,
    query: StudentQuery,
  ) {
    return this.slow(classId, super.getClassStudents(classId, subjectId, periodId, query));
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Trang báo cáo giáo viên bộ môn.
 *
 * Dùng service THẬT (mock 600ms/lượt). Mở trang là hai lượt nối tiếp — context
 * rồi mới tới /classes — nên chờ 1,4 giây; chọn lớp thêm một lượt nữa.
 *
 * ## Vì sao ngưỡng 20 giây
 *
 * Mặc định 5 giây. Ca chọn lớp đo được 7,3 giây trong jsdom: bảng 22 học sinh
 * (mỗi dòng avatar + progress + badge) cộng 15 dòng × 20 cột phổ điểm. Trên
 * Chromium thật, từ lúc dữ liệu về tới lúc vẽ xong chỉ ~190ms (đo 2026-09-26)
 * — chậm là của jsdom, không phải của trang. Ngưỡng 5 giây làm ca này đỏ
 * chập chờn tuỳ máy.
 */
describe('TeacherReportComponent', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<TeacherReportComponent>;
  let el: HTMLElement;
  let cmp: TeacherReportComponent;

  const settle = async (ms = 1400) => {
    fixture.detectChanges();
    await wait(ms);
    fixture.detectChanges();
  };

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

  it('đối chứng dương: tiêu đề có tên môn và tên giáo viên', async () => {
    await settle();
    expect(text()).toContain('Báo cáo giảng dạy · Toán');
    expect(text()).toContain('GV Nguyễn Thu Hương');
  });

  it('mở trang ở kỳ mặc định của context (Học kỳ I)', async () => {
    await settle();
    expect(cmp.periodId()).toBe('sem_1');
  });

  it('chế độ tất cả lớp: 4 KPI tổng và một biểu đồ mỗi khối', async () => {
    await settle();
    expect(el.querySelectorAll('app-report-kpi-card')).toHaveLength(4);
    expect(text()).toContain('Lớp dẫn đầu');
    expect(el.querySelectorAll('app-grade-completion-chart')).toHaveLength(2);
    expect(el.querySelector('app-student-result-table')).toBeNull();
  });

  it('bấm cột lớp trong biểu đồ thì mở chi tiết lớp đó', async () => {
    await settle();
    const bar = el.querySelector<HTMLButtonElement>(
      'app-grade-completion-chart button[aria-label^="Lớp 10A2"]',
    );
    expect(bar).toBeTruthy();
    bar!.click();
    // KHÔNG chờ dữ liệu: lớp được chọn và tiêu đề đổi ngay khi bấm. Chờ thêm
    // là bắt jsdom dựng cả hai bảng — ca này đo được 28 giây khi máy tải nặng,
    // trong khi thứ nó cần kiểm đã có sẵn từ khung hình đầu.
    fixture.detectChanges();

    expect(cmp.selectedClassId()).toBe('cls_10a2');
    expect(text()).toContain('Kết quả theo từng nhiệm vụ · lớp 10A2');
    expect(el.querySelector('app-grade-completion-chart')).toBeNull();
  });

  it('chế độ một lớp: KPI danh sách, bảng nhiệm vụ và bảng học sinh', async () => {
    await settle();
    cmp.selectClass('cls_10a1');
    await settle(800);

    expect(text()).toContain('Bài có điểm TB thấp');
    expect(text()).toContain('Học sinh cần hỗ trợ');
    expect(el.querySelectorAll('app-task-detail-table tbody tr').length).toBeGreaterThan(0);
    // 10A1 có 22 học sinh theo context.
    expect(el.querySelectorAll('app-student-result-table tbody tr')).toHaveLength(22);
  });

  it('lọc "chỉ HS cần chú ý" gọi lại API và thu hẹp bảng', async () => {
    await settle();
    cmp.selectClass('cls_10a4');
    await settle(800);
    const before = el.querySelectorAll('app-student-result-table tbody tr').length;

    cmp.weakOnly.set(true);
    await settle(800);
    const after = el.querySelectorAll('app-student-result-table tbody tr').length;

    expect(after).toBeGreaterThan(0);
    expect(after).toBeLessThan(before);
  });

  it('đổi kỳ thì số liệu tính lại', async () => {
    await settle();
    const sem1 = cmp.classesReport()?.totals.taskCount;
    cmp.selectPeriod('m_2026_08');
    await settle(800);
    expect(cmp.classesReport()?.meta.periodId).toBe('m_2026_08');
    expect(cmp.classesReport()?.totals.taskCount).toBeLessThan(sem1!);
  });

  /**
   * Bấm 10A1 rồi 10A2 liền tay: không có `switchMap` thì phản hồi 10A1 về sau
   * đè lên, tiêu đề "10A2" mà số của 10A1.
   */
  it('đổi lớp liền tay thì chỉ giữ kết quả của lớp CUỐI', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TeacherReportComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: TeacherReportService, useClass: SlowFirstClassService },
      ],
    });
    fixture = TestBed.createComponent(TeacherReportComponent);
    cmp = fixture.componentInstance;
    await settle();

    cmp.selectClass('cls_10a1'); // về sau 1,5s
    fixture.detectChanges();
    await wait(100);
    cmp.selectClass('cls_11b3'); // về sau 0,6s — TRƯỚC 10A1
    await settle(2000); // chờ quá cả lúc 10A1 về

    expect(cmp.tasksReport()?.meta.classId).toBe('cls_11b3');
    expect(cmp.studentsReport()?.meta.classId).toBe('cls_11b3');
  });

  it('trước khi dữ liệu về thì hiện trạng thái đang tải, không hiện KPI', () => {
    fixture.detectChanges();
    expect(el.querySelector('app-page-state')).toBeTruthy();
    expect(el.querySelectorAll('app-report-kpi-card')).toHaveLength(0);
  });
});

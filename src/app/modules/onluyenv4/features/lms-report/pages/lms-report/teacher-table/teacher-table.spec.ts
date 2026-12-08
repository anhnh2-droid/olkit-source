import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import type { LmsReportRow } from '../../../../../shared/models/lms-report.types';
import { TeacherTable } from './teacher-table';

/** 24 dòng: đủ để sang trang thứ ba (10 dòng/trang). */
const rows = (): LmsReportRow[] =>
  Array.from({ length: 24 }, (_, i) => ({
    teacher: {
      id: `GV${i}`,
      name: `Giáo viên ${String(i).padStart(2, '0')}`,
      initials: 'GV',
      email: `gv${i}@onluyen.vn`,
    },
    created: i,
    school: Math.floor(i / 2),
    department: Math.floor(i / 4),
  }));

describe('TeacherTable', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeacherTable],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render(data: LmsReportRow[] = rows()) {
    const fixture = TestBed.createComponent(TeacherTable);
    fixture.componentRef.setInput('rows', data);
    fixture.detectChanges();
    return fixture;
  }

  const dataRows = (el: HTMLElement) =>
    [...el.querySelectorAll('[role="table"] [role="row"]')].slice(1);

  const cells = (row: Element) => [...row.querySelectorAll('[role="cell"]')];

  it('đối chứng dương: dựng được bảng, một trang đúng 10 dòng', () => {
    const el = render().nativeElement as HTMLElement;

    expect(dataRows(el)).toHaveLength(10);
  });

  it('dòng đầu là người có nhiều học liệu nhất (mặc định giảm dần)', () => {
    const el = render().nativeElement as HTMLElement;

    expect(cells(dataRows(el)[0])[2].textContent?.trim()).toBe('23');
  });

  /** STT đánh theo vị trí trong CẢ danh sách, không reset mỗi trang. */
  it('sang trang 2 thì STT bắt đầu từ 11', () => {
    const fixture = render();
    const el = fixture.nativeElement as HTMLElement;
    const table = fixture.componentInstance as unknown as { page: { set(n: number): void } };
    table.page.set(2);
    fixture.detectChanges();

    expect(cells(dataRows(el)[0])[0].textContent?.trim()).toBe('11');
  });

  /** Lọc xong còn ít dòng mà vẫn ở trang 3 thì bảng trông như hỏng. */
  it('đổi danh sách dòng thì quay về trang 1', () => {
    const fixture = render();
    const el = fixture.nativeElement as HTMLElement;
    const table = fixture.componentInstance as unknown as { page: { set(n: number): void } };
    table.page.set(3);
    fixture.detectChanges();
    fixture.componentRef.setInput('rows', rows().slice(0, 5));
    fixture.detectChanges();

    expect(dataRows(el)).toHaveLength(5);
    expect(cells(dataRows(el)[0])[0].textContent?.trim()).toBe('1');
  });

  it('chân bảng cộng cả danh sách, không chỉ trang đang xem', () => {
    const text = (render().nativeElement as HTMLElement).textContent ?? '';

    // 0 + 1 + … + 23 = 276
    expect(text).toContain('276');
    expect(text).toContain('Hiện 1–10 trên 24 giáo viên');
  });

  it('danh sách rỗng thì hiện lời nhắc bỏ bớt tiêu chí, không phải bảng trắng', () => {
    const el = render([]).nativeElement as HTMLElement;

    expect(el.querySelector('[role="table"]')).toBeNull();
    expect(el.textContent).toContain('Không có giáo viên nào');
  });
});

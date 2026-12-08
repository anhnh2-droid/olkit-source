import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  LMS_REPORT_MATERIALS,
  LMS_REPORT_TEACHERS,
} from '../../../../core/data/lms-report-builder';
import { SCHOOL_ADMIN_MENU } from '../../../../layouts/main-layout/sidebars/menus/menu-school-admin';
import { LmsReport } from './lms-report';

describe('LmsReport', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LmsReport],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(LmsReport);
    fixture.detectChanges();
    return fixture;
  }

  const rowsOf = (el: HTMLElement) =>
    [...el.querySelectorAll('[role="table"] [role="row"]')].slice(1);

  it('đối chứng dương: dựng được màn, có tiêu đề và bảng giáo viên', () => {
    const el = render().nativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Báo cáo học liệu số');
    expect(el.querySelector('app-teacher-table')).not.toBeNull();
    expect(rowsOf(el).length).toBeGreaterThan(0);
  });

  /** Ô "Loại sách" đã bỏ 02/12/2026; ca gác để nó không lặng lẽ quay lại. */
  it('đúng HAI ô lọc: Môn học rồi Khối, không còn Loại sách', () => {
    const el = render().nativeElement as HTMLElement;
    const selects = [...el.querySelectorAll('section ol-select')];

    expect(selects).toHaveLength(2);
    expect(selects[0].textContent).toContain('Môn học');
    expect(selects[1].textContent).toContain('Khối');
    expect(el.textContent).not.toContain('Loại sách');
  });

  /** Đầu cột phải nói rõ là HỌC LIỆU, không phải bài giảng của màn kia. */
  it('ba cột số mang nhãn học liệu, kèm cột STT và Tác vụ', () => {
    const heads = [
      ...(render().nativeElement as HTMLElement).querySelectorAll('[role="columnheader"]'),
    ].map((h) => h.textContent?.replace(/\s+/g, ' ').trim());

    expect(heads).toEqual([
      'STT',
      'Danh sách giáo viên',
      'Học liệu đã tạo',
      'Học liệu cấp trường',
      'Học liệu cấp sở',
      'Tác vụ',
    ]);
  });

  /**
   * Bảng mở ra đã xếp "đã tạo" giảm dần: người xem vào đây để biết ai soạn
   * nhiều nhất, xếp A → Z thì phải lật trang mới thấy.
   */
  it('mặc định xếp theo Học liệu đã tạo giảm dần', () => {
    const el = render().nativeElement as HTMLElement;
    const firstRow = rowsOf(el)[0];
    const created = Number(firstRow.querySelectorAll('[role="cell"]')[2].textContent);
    const best = Math.max(
      ...LMS_REPORT_TEACHERS.map(
        (t) => LMS_REPORT_MATERIALS.filter((m) => m.teacherId === t.id).length,
      ),
    );

    expect(created).toBe(best);
  });

  /**
   * Dải phạm vi (tên trường · niên khoá · phạm vi lọc) đã bỏ 02/12/2026 theo
   * yêu cầu người dùng. Ca này gác để nó không lặng lẽ quay lại.
   */
  it('không còn dải phạm vi trên đầu bảng', () => {
    const el = render().nativeElement as HTMLElement;

    expect(el.textContent).not.toContain('Niên khoá');
    expect(el.textContent).not.toContain('Bỏ lọc');
    expect(el.textContent).not.toContain('Tất cả môn học');
  });

  /** Chân bảng cộng CẢ danh sách — đối chiếu thẳng với số học liệu trong JSON. */
  it('chân bảng hiện tổng học liệu của toàn trường', () => {
    const text = (render().nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain(`${LMS_REPORT_MATERIALS.length} học liệu`);
  });

  it('nhóm "Báo cáo học liệu số" có mục trỏ tới /onluyenv4/lms-report', () => {
    const group = SCHOOL_ADMIN_MENU.groups.find((g) => g.label === 'Báo cáo học liệu số');
    const item = group?.items.find((i) => i.id === 'lms-report');

    expect(item?.route).toBe('/onluyenv4/lms-report');
  });
});

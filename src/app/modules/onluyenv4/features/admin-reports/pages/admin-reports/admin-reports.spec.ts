import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { ADMIN_REPORT_GROUPS } from '../../../../core/data/admin-reports-data';
import { AdminReports } from './admin-reports';

describe('AdminReports', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AdminReports],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(AdminReports);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('đối chứng dương: vẽ đủ ba nhóm và 12 thẻ', () => {
    const element = render();

    expect(element.querySelectorAll('section')).toHaveLength(3);
    expect(element.querySelectorAll('app-report-card')).toHaveLength(12);
  });

  it('tiêu đề và mô tả nhóm lấy đúng từ dữ liệu, đúng thứ tự', () => {
    const headings = [...render().querySelectorAll('h2')].map((h) => h.textContent?.trim());

    expect(headings).toEqual(ADMIN_REPORT_GROUPS.map((group) => group.title));
  });

  /**
   * Hai thẻ mang tên y hệt nhau ở hai nhóm ("Báo cáo tổng quan" ở nhóm lớp
   * học trực tuyến, "Báo cáo tổng quan bài giảng số…" ở nhóm Quản lý), nên
   * nhóm là thứ DUY NHẤT phân biệt chúng với trình đọc màn hình. Mất dây nối
   * `aria-labelledby` → `<h2>` thì 12 liên kết đọc ra như một danh sách phẳng.
   */
  it('mỗi vùng nhóm được đặt tên bằng chính `<h2>` của nó', () => {
    const element = render();

    for (const section of element.querySelectorAll('section')) {
      const id = section.getAttribute('aria-labelledby');

      expect(id).toBeTruthy();
      expect(section.querySelector('h2')?.id).toBe(id);
    }
  });

  it('mọi thẻ dẫn tới một đường dẫn con khác nhau của màn này', () => {
    const links = [...render().querySelectorAll('a')].map((a) => a.getAttribute('href'));

    expect(links).toHaveLength(12);
    expect(new Set(links).size).toBe(12);
    expect(links.every((href) => href?.startsWith('/onluyenv4/admin-reports/'))).toBe(true);
  });

  /**
   * Tiêu đề trang là `<h1>` của thanh trên, do khung dựng — màn tự thêm một
   * `<h1>` nữa là hai tiêu đề cùng chữ chồng nhau. Xem chú thích lớp.
   */
  it('đối chứng âm: màn KHÔNG tự dựng `<h1>`', () => {
    expect(render().querySelector('h1')).toBeNull();
  });
});

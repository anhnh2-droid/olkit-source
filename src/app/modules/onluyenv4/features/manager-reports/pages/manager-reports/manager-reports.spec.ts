import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { MANAGER_REPORT_GROUPS } from '../../../../core/data/manager-reports-data';
import { MANAGER_MENU } from '../../../../layouts/main-layout/sidebars/menus/menu-manager';
import { ManagerReports } from './manager-reports';

/** Mọi thẻ trải phẳng, giữ thứ tự nhóm → thẻ. */
const CARDS = MANAGER_REPORT_GROUPS.flatMap((group) => group.cards);

describe('ManagerReports', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ManagerReports],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(ManagerReports);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: bày đủ thẻ của mọi nhóm', () => {
    const el = render().nativeElement as HTMLElement;

    expect(el.querySelectorAll('section')).toHaveLength(MANAGER_REPORT_GROUPS.length);
    expect(el.querySelectorAll('app-report-card')).toHaveLength(CARDS.length);
  });

  /**
   * Thẻ dùng chung với mục lục Ban giám hiệu, nên `basePath` là thứ duy nhất
   * giữ các thẻ ở lại khu của Phòng / Sở. Quên truyền thì thẻ vẫn mở ra một
   * trang bình thường — của vai khác.
   */
  it('mọi thẻ trỏ vào /onluyenv4/manager-reports/<mã thẻ>', () => {
    const el = render().nativeElement as HTMLElement;
    const links = [...el.querySelectorAll('a')].map((a) => a.getAttribute('href'));

    expect(links).toEqual(CARDS.map((card) => `/onluyenv4/manager-reports/${card.id}`));
  });

  it('có thẻ "Báo cáo Học liệu số" dẫn tới màn báo cáo', () => {
    const el = render().nativeElement as HTMLElement;
    const link = el.querySelector('a[href="/onluyenv4/manager-reports/materials"]');

    expect(link?.textContent).toContain('Báo cáo Học liệu số');
  });

  /**
   * Tiêu đề trang đã là `<h1>` của thanh trên, dựng từ nhãn mục menu. Thêm
   * `<h1>` nữa trong nội dung là hai tiêu đề chữ y hệt nhau cách nhau 16px —
   * cùng lý do đã ghi ở `AdminReports`.
   */
  it('đối chứng âm: mục lục không tự vẽ thêm `<h1>`', () => {
    const el = render().nativeElement as HTMLElement;

    expect(el.querySelector('h1')).toBeNull();
    expect(el.querySelectorAll('h2')).toHaveLength(MANAGER_REPORT_GROUPS.length);
  });

  it('mục "Báo cáo, thống kê" của menu Phòng / Sở trỏ tới mục lục này', () => {
    const item = MANAGER_MENU.groups
      .flatMap((g) => g.items)
      .find((i) => i.id === 'manager-reports');

    expect(item?.route).toBe('/onluyenv4/manager-reports');
  });
});

import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  MANAGER_MATERIALS_ROWS,
  MANAGER_MATERIALS_SCHOOLS,
} from '../../../../core/data/manager-materials-report-builder';
import {
  MATERIAL_METRIC_COLUMNS,
  type MaterialMetrics,
} from '../../../../shared/models/manager-materials-report.types';
import { MaterialsReport } from './materials-report';

describe('MaterialsReport', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MaterialsReport],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(MaterialsReport);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: dựng được màn, mở thẳng bằng nguồn số liệu và bảng', () => {
    const el = render().nativeElement as HTMLElement;

    expect(el.textContent).toContain('Số liệu đến ngày');
    expect(el.querySelector('app-materials-table')).not.toBeNull();
  });

  /**
   * Người dùng chốt 2026-12-23: bỏ cả tiêu đề thanh trên
   * (`header.hideTitle`) lẫn câu dẫn, để bảng bắt đầu ngay. Màn vì thế không
   * được tự dựng lại một tiêu đề nào khác ở đây — trước đó đã có lần hai
   * `<h1>` chữ y hệt nhau cách nhau 16px.
   */
  it('đối chứng âm: màn không tự vẽ tiêu đề cấp một, cũng không còn câu dẫn', () => {
    const el = render().nativeElement as HTMLElement;

    expect(el.querySelector('h1')).toBeNull();
    expect(el.querySelector('app-page-header')).toBeNull();
    expect(el.textContent).not.toContain('Học liệu số các trường');
  });

  it('hai ô lọc: Cấp học · Trường', () => {
    const selects = [...(render().nativeElement as HTMLElement).querySelectorAll('ol-select')];

    expect(selects).toHaveLength(2);
    expect(selects[0].textContent).toContain('Cấp học');
    expect(selects[1].textContent).toContain('Trường');
    expect(selects.map((s) => s.textContent).join(' ')).not.toContain('Môn học');
  });

  it('có nút "Xuất báo cáo" trên thanh công cụ', () => {
    const labels = [...(render().nativeElement as HTMLElement).querySelectorAll('ol-button')].map(
      (b) => b.textContent?.replace(/\s+/g, ' ').trim(),
    );

    expect(labels).toContain('Xuất báo cáo');
  });

  /**
   * Người dùng chốt 2026-12-23: bỏ hẳn nút "Bỏ lọc", dấu × của ô "Trường"
   * làm việc đó. Thanh công cụ vì thế chỉ còn hai nút.
   */
  it('đối chứng âm: thanh công cụ không còn nút "Bỏ lọc"', () => {
    const fixture = render();
    const el = fixture.nativeElement as HTMLElement;
    const texts = () =>
      [...el.querySelectorAll('ol-button')].map((b) => b.textContent?.replace(/\s+/g, ' ').trim());

    expect(texts()).toEqual(['Tìm kiếm', 'Xuất báo cáo']);

    const cmp = fixture.componentInstance as unknown as {
      draftLevel: { set: (v: string) => void };
      search: () => void;
    };
    cmp.draftLevel.set('thpt');
    cmp.search();
    fixture.detectChanges();

    expect(texts()).not.toContain('Bỏ lọc');
  });

  /**
   * Dấu × của ô "Trường" nối thẳng vào `clearFilter` qua `(cleared)` — nó
   * thay nút "Bỏ lọc" nên phải gỡ CẢ ô Cấp học, không chỉ ô trường.
   */
  it('dấu × của ô Trường gỡ cả bộ lọc, ăn ngay không cần bấm Tìm kiếm', () => {
    const fixture = render();
    const cmp = fixture.componentInstance as unknown as {
      draftLevel: { set: (v: string) => void; (): string | null };
      selectSchool: (id: string) => void;
      search: () => void;
      clearFilter: () => void;
      rows: () => unknown[];
      dirty: () => boolean;
    };

    cmp.draftLevel.set('thpt');
    cmp.search();
    cmp.selectSchool(MANAGER_MATERIALS_SCHOOLS.find((s) => s.levelId === 'thpt')!.id);
    expect(cmp.rows()).toHaveLength(1);

    // Đúng thứ tự `OlSelect.clear()`: `valueChange(null)` rồi mới tới `cleared`.
    cmp.clearFilter();

    expect(cmp.rows()).toHaveLength(139);
    expect(cmp.draftLevel()).toBeNull();
    expect(cmp.dirty()).toBe(false);
  });

  /** Ô "Trường" phải thực sự nối `(cleared)` chứ không chỉ `(valueChange)`. */
  it('ô Trường nối sự kiện xoá của ol-select vào clearFilter', () => {
    const fixture = render();
    const cmp = fixture.componentInstance as unknown as { selectSchool: (id: string) => void };
    cmp.selectSchool(MANAGER_MATERIALS_SCHOOLS[0].id);
    fixture.detectChanges();

    const clear = (fixture.nativeElement as HTMLElement)
      .querySelectorAll('ol-select')[1]
      .querySelector<HTMLButtonElement>('button[aria-label="Xoá lựa chọn"]');

    expect(clear).not.toBeNull();
    clear!.click();
    fixture.detectChanges();

    expect((fixture.componentInstance as unknown as { rows: () => unknown[] }).rows()).toHaveLength(
      139,
    );
  });

  /**
   * Dải số liệu phải cộng CẢ phạm vi, không chỉ trang bảng đang xem — ca này
   * đối chiếu thẳng với dòng "Tổng" của file nguồn.
   */
  it('dải số liệu mở ra đã cộng toàn bộ 475 dòng', () => {
    const cmp = render().componentInstance as unknown as {
      totals: () => MaterialMetrics;
      scope: () => { schools: number; subjects: number };
    };

    expect(cmp.totals().lecture).toBe(1091);
    expect(cmp.totals().pending).toBe(2019);
    expect(cmp.scope()).toEqual({ schools: 139, subjects: 28 });
  });

  /**
   * Chọn cấp rồi mới chọn trường: ô trường phải thu hẹp NGAY, không chờ bấm
   * "Tìm kiếm" — để nguyên 139 trường thì chọn xong lại ra bảng rỗng.
   */
  it('ô Trường thu hẹp theo cấp học ngay khi đổi cấp', () => {
    const cmp = render().componentInstance as unknown as {
      changeLevel: (v: string | null) => void;
      schoolOptions: () => { value: string }[];
    };
    const thpt = MANAGER_MATERIALS_SCHOOLS.filter((s) => s.levelId === 'thpt').length;

    expect(cmp.schoolOptions()).toHaveLength(MANAGER_MATERIALS_SCHOOLS.length);
    cmp.changeLevel('thpt');
    expect(cmp.schoolOptions()).toHaveLength(thpt);
  });

  it('đổi cấp học làm rơi trường đang chọn nếu trường đó khác cấp', () => {
    const cmp = render().componentInstance as unknown as {
      draftSchool: { set: (v: string) => void; (): string | null };
      changeLevel: (v: string | null) => void;
    };
    const thcs = MANAGER_MATERIALS_SCHOOLS.find((s) => s.levelId === 'thcs')!;

    cmp.draftSchool.set(thcs.id);
    cmp.changeLevel('thpt');

    expect(cmp.draftSchool()).toBeNull();
  });

  /** Hai chế độ là hai cách NHÌN cùng một phạm vi, nên số dòng khác, tổng bằng. */
  it('đổi cách gom thì số dòng đổi, phạm vi không đổi', () => {
    const cmp = render().componentInstance as unknown as {
      groupBy: { set: (v: string) => void };
      rows: () => unknown[];
      totals: () => MaterialMetrics;
    };

    expect(cmp.rows()).toHaveLength(139);
    cmp.groupBy.set('detail');
    expect(cmp.rows()).toHaveLength(MANAGER_MATERIALS_ROWS.length);
    expect(cmp.totals().pending).toBe(2019);
  });

  /** Chỉ còn hai tab: "Theo môn" bỏ ngày 2026-12-23. */
  it('đối chứng âm: thanh cách nhìn không còn tab "Theo môn"', () => {
    const el = render().nativeElement as HTMLElement;

    expect(el.querySelector('ol-segmented')?.textContent).not.toContain('Theo môn');
  });

  it('hai tab mang tên "Theo trường" và "Chi tiết môn"', () => {
    const el = render().nativeElement as HTMLElement;
    const tabs = [...el.querySelectorAll('ol-segmented [role="radio"]')].map((t) =>
      t.textContent?.trim(),
    );

    expect(tabs).toEqual(['Theo trường', 'Chi tiết môn']);
  });

  /**
   * Thẻ số liệu và đầu cột bảng nói về cùng một con số, nên phải gọi cùng
   * một tên ĐẦY ĐỦ ("Trình bày & minh họa"), không phải tên rút gọn bị
   * `truncate` cắt — người dùng chốt 2026-12-23.
   */
  it('thẻ số liệu in đủ tên nhóm, đúng tên đầu cột của bảng', () => {
    const band = (render().nativeElement as HTMLElement).querySelector(
      '[aria-label="Số liệu tổng của phạm vi đang xem"]',
    )!;
    const titles = [...band.querySelectorAll('div > div > span')].map((s) => s.textContent?.trim());

    expect(titles).toEqual([...MATERIAL_METRIC_COLUMNS.map((c) => c.label), 'Trường', 'Môn học']);
    expect(band.querySelector('.truncate')).toBeNull();
  });

  /**
   * Bấm tên trường trên bảng là một hành động dứt khoát, nên lọc NGAY: ghi
   * vào cả `draft` lẫn `filter` để ô "Trường" và bảng nói cùng một chuyện,
   * và nút "Tìm kiếm" không sáng lên như thể còn việc chưa làm.
   */
  it('bấm một trường trên bảng thì lọc ngay theo trường đó', () => {
    const fixture = render();
    const cmp = fixture.componentInstance as unknown as {
      selectSchool: (id: string) => void;
      draftSchool: () => string | null;
      rows: () => { schoolId: string }[];
      dirty: () => boolean;
      scope: () => { schools: number };
    };
    const school = MANAGER_MATERIALS_SCHOOLS[5];

    cmp.selectSchool(school.id);

    expect(cmp.draftSchool()).toBe(school.id);
    expect(cmp.rows().map((r) => r.schoolId)).toEqual([school.id]);
    expect(cmp.scope().schools).toBe(1);
    expect(cmp.dirty()).toBe(false);
  });

  /** Bấm trường KHÔNG được tự điền thêm cấp — gỡ hai ô thay vì một là phiền. */
  it('bấm một trường không đụng tới ô Cấp học', () => {
    const cmp = render().componentInstance as unknown as {
      selectSchool: (id: string) => void;
      draftLevel: () => string | null;
    };

    cmp.selectSchool(MANAGER_MATERIALS_SCHOOLS[0].id);

    expect(cmp.draftLevel()).toBeNull();
  });
});

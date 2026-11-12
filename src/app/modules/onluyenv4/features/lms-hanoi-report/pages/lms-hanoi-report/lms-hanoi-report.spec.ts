import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { LMS_SCHOOL, buildLmsReport } from '../../../../core/data/lms-hanoi-report-builder';
import { SCHOOL_ADMIN_MENU } from '../../../../layouts/main-layout/sidebars/menus/menu-school-admin';
import { LmsHanoiReport } from './lms-hanoi-report';

describe('LmsHanoiReport', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LmsHanoiReport],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(LmsHanoiReport);
    fixture.detectChanges();
    return fixture;
  }

  const dataRows = (el: HTMLElement) => [...el.querySelectorAll('tbody ol-table-row')];
  const textOf = () => (render().nativeElement as HTMLElement).textContent ?? '';

  it('đối chứng dương: dựng được màn, có tiêu đề và bảng 23 dòng', () => {
    const el = render().nativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Trục LMS Hà Nội');
    expect(dataRows(el)).toHaveLength(23);
  });

  /**
   * Màn còn thử nghiệm nên đầu trang đeo nhãn BETA — đứng TRƯỚC tiêu đề để
   * người xem thấy trước khi đọc 23 con số.
   */
  it('đầu trang có nhãn BETA bên trái tiêu đề', () => {
    const el = render().nativeElement as HTMLElement;
    const beta = el.querySelector('app-page-header ol-badge')!;
    const heading = el.querySelector('h1')!;

    expect(beta?.textContent?.trim()).toBe('BETA');
    expect(beta.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(beta.parentElement).toBe(heading.parentElement);
  });

  /**
   * 23 con số không kèm mốc thời gian thì người xem mặc định là "bây giờ", nên
   * dải này là thứ duy nhất nói số đã cũ bao lâu. Mốc phải có GIỜ: Trục chụp
   * mỗi giờ, chỉ ghi ngày thì không biết đang xem ảnh nào.
   */
  it('dải cập nhật hiện tên trường, quận và MỐC CẬP NHẬT kèm giờ', () => {
    const text = textOf();

    expect(text).toContain(LMS_SCHOOL.name);
    expect(text).toContain(LMS_SCHOOL.district);
    expect(text).toMatch(/Cập nhật \d{2}:\d{2} · \d{2}\/\d{2}\/\d{4}/);
  });

  /**
   * Hàng phụ (độ cũ · cửa sổ tích luỹ · nhịp chụp) đã bỏ 2026-11-11 theo yêu
   * cầu người dùng. Ca này gác để nó không lặng lẽ quay lại; muốn gắn lại thì
   * sửa ca này cùng lượt. Hệ quả còn nợ ghi ở tài liệu màn mục 6.
   */
  it('KHÔNG còn hàng phụ dưới mốc cập nhật', () => {
    const text = textOf();

    expect(text).not.toContain('Tích luỹ');
    expect(text).not.toContain('Trục chụp');
    expect(text).not.toMatch(/\d+ phút trước/);
  });

  it('KHÔNG còn bộ chọn kỳ trên màn', () => {
    const el = render().nativeElement as HTMLElement;

    expect(el.querySelector('ol-segmented')).toBeNull();
    expect(el.textContent).not.toContain('Số liệu tính theo');
  });

  /** Ảnh chụp: JSON ghi sao màn hiện vậy, không nhân hệ số nào. */
  it('số trên bảng đúng bằng số trong ảnh chụp', () => {
    const el = render().nativeElement as HTMLElement;
    const lessons = dataRows(el).find((r) =>
      r.textContent?.includes('Số tiết học trực tuyến'),
    )?.textContent;
    const m = buildLmsReport().metrics.find((x) => x.id === 'online-lessons');

    expect(m?.value.kind === 'count' ? m.value.value : -1).toBe(303);
    expect(lessons).toContain('303');
  });
});

/**
 * Lối vào màn.
 *
 * KHÔNG kiểm bằng e2e bấm menu được: vai chỉ là signal trong bộ nhớ
 * (`AuthService.setRole`), chưa lưu đâu cả, nên trang mở bằng URL luôn hiện
 * menu học sinh. `nav-menus.spec.ts` đã gác "mọi mục menu trỏ tới route mà vai
 * đó vào được"; ca dưới gác chiều ngược lại — mục menu vẫn còn và vẫn trỏ đúng
 * màn này.
 */
describe('lối vào từ menu Quản trị trường', () => {
  it('nhóm "Báo cáo và thống kê" có mục trỏ tới /onluyenv4/lms-hanoi-report', () => {
    const group = SCHOOL_ADMIN_MENU.groups.find((g) => g.label === 'Báo cáo và thống kê');
    const item = group?.items.find((i) => i.id === 'lms-hanoi-report');

    expect(group, 'không còn nhóm "Báo cáo và thống kê"').toBeTruthy();
    expect(item?.label).toBe('Trục LMS Hà Nội');
    expect(item?.route).toBe('/onluyenv4/lms-hanoi-report');
  });
});

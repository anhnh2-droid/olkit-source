import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { OlIcon } from '@edmicro/olkit-icons';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ReportIndexCard } from '../../models/report-index.types';
import { ReportCard } from './report-card';

/** Một thẻ mẫu; mỗi `it` chỉ đè đúng trường nó đang kiểm. */
const card = (patch: Partial<ReportIndexCard> = {}): ReportIndexCard => ({
  id: 'quality-survey',
  title: 'Khảo sát chất lượng',
  description: 'Báo cáo thống kê về kết quả thi của lớp giảng dạy.',
  icon: 'solar:clipboard-check-bold-duotone',
  ...patch,
});

describe('ReportCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ReportCard],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render(patch: Partial<ReportIndexCard> = {}, basePath = '/onluyenv4/admin-reports') {
    const fixture = TestBed.createComponent(ReportCard);
    fixture.componentRef.setInput('card', card(patch));
    fixture.componentRef.setInput('basePath', basePath);
    fixture.detectChanges();
    return fixture;
  }

  const host = (fixture: ReturnType<typeof render>) => fixture.nativeElement as HTMLElement;

  it('đối chứng dương: thẻ là một liên kết tới màn báo cáo của nó', () => {
    const link = host(render()).querySelector('a');

    expect(link?.getAttribute('href')).toBe('/onluyenv4/admin-reports/quality-survey');
  });

  it('đường dẫn đi theo mã thẻ', () => {
    const link = host(render({ id: 'live-teacher-report' })).querySelector('a');

    expect(link?.getAttribute('href')).toBe('/onluyenv4/admin-reports/live-teacher-report');
  });

  /**
   * Thẻ dùng chung cho hai mục lục của hai vai khác nhau. Không gác chiều này
   * thì một ngày nào đó `basePath` lại bị đóng cứng về `admin-reports`, và
   * thẻ của Phòng / Sở vẫn mở ra một trang bình thường — ở khu của vai khác.
   */
  it('gốc đường dẫn lấy từ input, không đóng cứng vào một mục lục', () => {
    const link = host(render({ id: 'materials' }, '/onluyenv4/manager-reports')).querySelector('a');

    expect(link?.getAttribute('href')).toBe('/onluyenv4/manager-reports/materials');
  });

  it('hiện tên và mô tả của thẻ', () => {
    const element = host(render());

    expect(element.querySelector('h3')?.textContent?.trim()).toBe('Khảo sát chất lượng');
    expect(element.querySelector('p')?.textContent?.trim()).toBe(
      'Báo cáo thống kê về kết quả thi của lớp giảng dạy.',
    );
  });

  it('thẻ KHÔNG có mô tả thì không vẽ dòng mô tả rỗng', () => {
    const element = host(render({ description: undefined }));

    expect(element.querySelector('h3')).toBeTruthy();
    expect(element.querySelector('p')).toBeNull();
  });

  /**
   * Đọc `name` của `ol-icon` qua debugElement, KHÔNG đo SVG đã vẽ: ở test
   * không ai đăng ký `ADMIN_REPORT_ICONS` (việc đó do route làm), nên
   * `OlIconService` phải đi nạp bộ Solar bất đồng bộ và lúc assert chưa có
   * SVG nào — phép kiểm sẽ đỏ vì thiếu provider, không phải vì thẻ sai.
   */
  it('truyền icon của thẻ xuống `ol-icon-shape`', () => {
    const fixture = render({ icon: 'solar:medal-ribbon-star-bold-duotone' });
    const icons = fixture.debugElement
      .queryAll(By.directive(OlIcon))
      .map((de) => (de.componentInstance as OlIcon).name);

    expect(icons).toEqual(['solar:medal-ribbon-star-bold-duotone']);
  });

  /**
   * Thẻ dùng viền LIỀN mặc định của `ol-card`, không ghi đè gì — xem chú thích
   * lớp. Ca này gác chiều ngược lại: nét đứt đã bỏ 2026-12-17 theo yêu cầu
   * người dùng (đồng nhất với style chung), nên nó không được lặng lẽ quay lại
   * qua một class `[&>div]:…` nào đó.
   */
  it('đối chứng âm: không ghi đè viền của `ol-card`', () => {
    const card = host(render()).querySelector('ol-card');

    expect([...(card?.classList ?? [])].filter((c) => c.includes('border'))).toEqual([]);
  });

  /**
   * `interactive` là thứ nói "bấm được": `ol-card` đổi con trỏ chuột và bật
   * viền sáng + bóng nổi khi rê. Tắt nó đi thì thẻ vẫn mở được màn nhưng không
   * còn dấu hiệu nào cho biết — và không ai thấy, vì jsdom không vẽ `:hover`.
   */
  it('thẻ nói ra là bấm được (`interactive` của `ol-card`)', () => {
    const border = host(render()).querySelector('ol-card > div');

    expect(border?.classList.contains('cursor-pointer')).toBe(true);
  });
});

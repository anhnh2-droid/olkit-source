import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildLmsReport } from '../../../../../core/data/lms-hanoi-report-builder';
import { LMS_METRIC_GROUPS } from '../../../../../shared/models/lms-hanoi-report.types';
import type { LmsMetric } from '../../../../../shared/models/lms-hanoi-report.types';
import { MetricTable } from './metric-table';

const METRICS = buildLmsReport().metrics;

describe('MetricTable', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MetricTable],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(metrics: LmsMetric[] = METRICS) {
    const fixture = TestBed.createComponent(MetricTable);
    fixture.componentRef.setInput('metrics', metrics);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  /** Hàng dữ liệu = `ol-table-row`; hàng tiêu đề nhóm là `<tr>` trần. */
  const dataRows = (el: HTMLElement) => [...el.querySelectorAll('tbody ol-table-row')];
  const groupRows = (el: HTMLElement) => [...el.querySelectorAll('tbody tr th[scope="colgroup"]')];
  const cellsOf = (row: Element) => [...row.querySelectorAll('td')];

  it('đối chứng dương: 23 dòng dữ liệu và 7 hàng tiêu đề nhóm', () => {
    const el = render();

    expect(dataRows(el)).toHaveLength(23);
    expect(groupRows(el)).toHaveLength(7);
  });

  it('phần đầu bảng đúng bốn cột theo tài liệu màn', () => {
    const heads = [...render().querySelectorAll('thead th')].map((th) => th.textContent?.trim());

    expect(heads).toEqual(['Tên chỉ số', 'Diễn giải', 'Dữ liệu', 'Ghi chú']);
  });

  it('mỗi dòng đủ bốn ô', () => {
    for (const row of dataRows(render())) {
      expect(cellsOf(row)).toHaveLength(4);
    }
  });

  it('tiêu đề nhóm theo đúng thứ tự trong bảng nhóm', () => {
    const labels = groupRows(render()).map((th) => th.textContent?.trim());

    expect(labels).toEqual(LMS_METRIC_GROUPS.map((g) => g.label));
  });

  it('nhóm rỗng thì không để lại hàng tiêu đề trống', () => {
    const el = render(METRICS.filter((m) => m.group === 'connection'));

    expect(groupRows(el)).toHaveLength(1);
    expect(dataRows(el)).toHaveLength(2);
  });

  /** Cột Dữ liệu: ô nào cũng là badge, ruột badge là MỘT con số. */
  const figureOf = (el: HTMLElement) => cellsOf(dataRows(el)[0]!)[2]?.textContent?.trim();
  const only = (id: string) => METRICS.filter((m) => m.id === id);

  it('cả 23 ô Dữ liệu đều là badge — không sót ô chữ trần, không thanh tiến trình', () => {
    const el = render();

    expect(el.querySelectorAll('ol-progress')).toHaveLength(0);
    expect(el.querySelectorAll('ol-badge')).toHaveLength(23);
    // Mỗi ô dữ liệu đúng MỘT badge, không ô nào để chữ trần
    for (const row of dataRows(el)) {
      expect(cellsOf(row)[2]?.querySelectorAll('ol-badge')).toHaveLength(1);
    }
  });

  it('mỗi ô là MỘT con số — không mẫu số, không đơn vị lặp lại tên chỉ số', () => {
    // "2.450 tài khoản" → "2.450": tên chỉ số đã nói đơn vị
    expect(figureOf(render(only('student-accounts')))).toBe('2.450');
    // "120 / 128" → "120": mẫu số 128 đã là dòng "Tổng tài khoản GV"
    expect(figureOf(render(only('teacher-activated')))).toBe('120');
    expect(figureOf(render(only('student-activated')))).toBe('2.187');
    expect(figureOf(render(only('task-completion-rate')))).toBe('76%');
    expect(figureOf(render(only('student-online-by-hour')))).toBe('412');
  });

  it('thời lượng để nguyên PHÚT, không quy ra giờ', () => {
    expect(figureOf(render(only('teacher-active-duration')))).toBe('44.232 phút');
    expect(figureOf(render(only('student-learning-duration')))).toBe('189.696 phút');
  });

  /**
   * Nhánh "Không" dựng tay chứ không lấy từ `METRICS`: dữ liệu mẫu có lúc để
   * cả hai cờ là `true`, lấy từ đó thì ca kiểm im lặng biến thành ca "Có" thứ
   * hai.
   */
  const flagMetric = (value: boolean): LmsMetric => ({
    id: 'co-khong',
    group: 'connection',
    label: 'Cờ',
    description: 'diễn giải',
    value: { kind: 'flag', value },
  });

  it('chỉ số Có/Không cũng là badge, cùng hình dạng với ô số', () => {
    const yes = render([flagMetric(true)]);
    const no = render([flagMetric(false)]);

    expect(yes.querySelector('ol-badge')?.textContent?.trim()).toBe('Có');
    expect(no.querySelector('ol-badge')?.textContent?.trim()).toBe('Không');
    // Ô số nay cũng là badge — con số nằm TRONG badge
    expect(render(only('online-lessons')).querySelector('ol-badge')?.textContent?.trim()).toBe(
      '303',
    );
  });

  it('phần đầu bảng nổi nhất: nền brand đậm, chữ trắng', () => {
    const headRow = render().querySelector('thead tr');

    expect(headRow?.className).toContain('bg-brand-strong');
    expect(headRow?.className).toContain('text-white');
  });

  it('ô dữ liệu canh phải và dùng tabular-nums để chữ số thẳng cột', () => {
    const el = render(only('online-lessons'));
    const cell = cellsOf(dataRows(el)[0]!)[2];

    expect(cell?.className).toContain('text-right');
    // `tabular-nums` ở `<td>` nên badge bên trong kế thừa
    expect(cell?.className).toContain('tabular-nums');
  });

  it('bỏ đơn vị khỏi màn nhưng KHÔNG bỏ khỏi trình đọc màn hình', () => {
    const el = render(only('teacher-activated'));
    const cell = cellsOf(dataRows(el)[0]!)[2];

    expect(cell?.textContent?.trim()).toBe('120');
    expect(cell?.getAttribute('aria-label')).toBe('120 / 128 (94%)');
  });

  /**
   * Giờ đỉnh đã bỏ khỏi cột *Ghi chú* lẫn cột *Diễn giải* (2026-11-11, người
   * dùng yêu cầu). Trên màn chỉ còn con số đỉnh; giờ đạt đỉnh nay chỉ còn ở
   * `aria-label` — chỗ duy nhất giữ lại thông tin bị lược khỏi màn.
   */
  it('chỉ số theo giờ: ô dữ liệu còn mỗi số đỉnh, Ghi chú để trắng', () => {
    const el = render(only('student-online-by-hour'));
    const cells = cellsOf(dataRows(el)[0]!);

    expect(cells[2]?.textContent?.trim()).toBe('412');
    expect(cells[2]?.getAttribute('aria-label')).toBe('412 HS · lúc 20:00');
    expect(cells[3]?.textContent?.trim()).toBe('');
  });

  it('hàng tiêu đề nhóm nổi hơn hàng dữ liệu: nền brand, chữ to và đậm hơn', () => {
    const th = groupRows(render())[0];
    const row = th?.closest('tr');

    expect(row?.className).toContain('bg-brand-soft');
    expect(th?.className).toContain('text-sm');
    expect(th?.className).toContain('text-fg-brand-strong');
  });

  it('Diễn giải hiện ở cột 2, và lặp trong ô đầu để khối hẹp vẫn đọc được', () => {
    const el = render(METRICS.filter((m) => m.id === 'online-lessons'));
    const cells = cellsOf(dataRows(el)[0]!);
    const text = 'Số tiết dạy trực tuyến đã diễn ra trong kỳ';

    expect(cells[1]?.textContent?.trim()).toBe(text);
    expect(cells[0]?.textContent).toContain(text);
  });

  /**
   * Ghi chú mẫu xoá hết khỏi JSON, ghi chú suy ra cũng bỏ nốt (2026-11-11) —
   * cả 23 ô đều TRẮNG, không điền "—". Cột vẫn giữ chỗ cho khi backend thật
   * trả `note`.
   */
  it('cột Ghi chú trắng cả 23 dòng', () => {
    const notes = dataRows(render())
      .map((r) => cellsOf(r)[3]?.textContent?.trim() ?? '')
      .filter((t) => t !== '');

    expect(notes).toEqual([]);
  });

  it('cột Diễn giải và Ghi chú ẩn dưới 680px bề ngang KHỐI, không theo cửa sổ', () => {
    const heads = [...render().querySelectorAll('thead th')];

    expect(heads[1]?.className).toContain('@[680px]:table-cell');
    expect(heads[3]?.className).toContain('@[680px]:table-cell');
    expect(render().querySelector('.\\@container')).toBeTruthy();
  });

  it('không có phân trang — 23 dòng cố định chia 7 nhóm', () => {
    expect(render().querySelector('ol-pagination')).toBeNull();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { KpiListItem, ReportKpiCardComponent } from './report-kpi-card.component';

const ITEMS: KpiListItem[] = [
  { label: 'Bài kiểm tra chương 1', value: '4,2', tone: 'danger' },
  { label: 'Bài kiểm tra chương 2', value: '6,8', tone: 'neutral' },
  { label: 'Bài kiểm tra chương 3', value: '8,1', tone: 'success' },
];

/**
 * Thẻ số liệu đầu màn báo cáo.
 *
 * Chế độ chọn theo `items` — không có cờ riêng. Test khoá cả hai chiều: có
 * `items` thì KHÔNG còn con số lớn, không có thì KHÔNG vẽ danh sách. Cùng khoá
 * tông màu đi qua `TONE_TEXT` (class `text-fg-*`, không phải `text-<tên>`).
 */
describe('ReportKpiCardComponent', () => {
  let fixture: ComponentFixture<ReportKpiCardComponent>;

  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ReportKpiCardComponent] }).compileComponents();

    fixture = TestBed.createComponent(ReportKpiCardComponent);
    fixture.componentRef.setInput('icon', 'solar:chart-bold-duotone');
    fixture.componentRef.setInput('label', 'Tỉ lệ hoàn thành');
  });

  it('đối chứng dương: chế độ giá trị vẽ nhãn, con số, đơn vị và ghi chú', () => {
    fixture.componentRef.setInput('value', '72');
    fixture.componentRef.setInput('unit', '%');
    fixture.componentRef.setInput('note', '1893/2632 bài');
    fixture.detectChanges();

    const text = el().textContent!;
    expect(text).toContain('Tỉ lệ hoàn thành');
    expect(text).toContain('72');
    expect(text).toContain('%');
    expect(el().querySelector('p')!.textContent?.trim()).toBe('1893/2632 bài');
    expect(el().querySelector('ul')).toBeNull();
  });

  it('không có ghi chú thì không để lại thẻ p trống', () => {
    fixture.componentRef.setInput('value', '72');
    fixture.detectChanges();

    expect(el().querySelector('p')).toBeNull();
  });

  it('valueTone tô con số bằng class text-fg-*, mặc định là text-heading', () => {
    fixture.componentRef.setInput('value', '72');
    fixture.detectChanges();

    const valueSpan = () => el().querySelector('.text-2xl') as HTMLElement;
    expect(valueSpan().className).toContain('text-heading');

    fixture.componentRef.setInput('valueTone', 'danger');
    fixture.detectChanges();
    expect(valueSpan().className).toContain('text-fg-danger');
    expect(valueSpan().className).not.toContain('text-heading');
  });

  it('iconTone gold dùng text-warning, mặc định brand dùng text-fg-brand', () => {
    fixture.detectChanges();
    const icon = () => el().querySelector('ol-icon') as HTMLElement;
    expect(icon().classList.contains('text-fg-brand')).toBe(true);

    fixture.componentRef.setInput('iconTone', 'gold');
    fixture.detectChanges();
    expect(icon().classList.contains('text-warning')).toBe(true);
    expect(icon().classList.contains('text-fg-brand')).toBe(false);
  });

  it('có items thì chuyển sang danh sách, mỗi dòng tô theo tông riêng', () => {
    fixture.componentRef.setInput('value', '72');
    fixture.componentRef.setInput('items', ITEMS);
    fixture.detectChanges();

    const rows = el().querySelectorAll('ul > li');
    expect(rows.length).toBe(3);
    expect(rows[0].textContent).toContain('Bài kiểm tra chương 1');
    expect(rows[0].textContent).toContain('4,2');

    const scoreOf = (row: Element) => row.querySelectorAll('span')[1] as HTMLElement;
    expect(scoreOf(rows[0]).className).toContain('text-fg-danger');
    expect(scoreOf(rows[1]).className).toContain('text-heading');
    expect(scoreOf(rows[2]).className).toContain('text-fg-success');

    // Chế độ danh sách thắng: con số lớn không còn.
    expect(el().querySelector('.text-2xl')).toBeNull();
  });
});

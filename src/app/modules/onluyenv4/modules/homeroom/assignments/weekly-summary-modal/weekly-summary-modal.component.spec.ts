import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  homeroomAssignments,
  homeroomStudents,
  homeroomSubmissions,
} from '../../../../common/data/homeroom-builder';
import { thisWeek } from '../../../../common/functions/homeroom-query';
import { assignmentsInRange, completionTiles } from '../../../../common/functions/homeroom-stats';
import type { CompletionBand } from '../../../../common/models/homeroom.types';
import { DateRangeFilterComponent } from '../../date-range-filter/date-range-filter.component';
import { BAND_STYLES, WeeklySummaryModalComponent } from './weekly-summary-modal.component';

/** Thứ Sáu 25/09/2026 — tuần này là 21/09 – 27/09. Ghim để tiêu đề và số ô cố định. */
const TODAY = new Date(2026, 8, 25);

/** Cùng phép tính popup dùng, chạy độc lập trong test để đối chiếu. */
const WEEK = thisWeek(TODAY);
const WEEK_ASSIGNMENTS = assignmentsInRange(homeroomAssignments(TODAY), WEEK);
const EXPECTED_TILES = completionTiles(
  homeroomStudents('6A1'),
  WEEK_ASSIGNMENTS,
  homeroomSubmissions('6A1', TODAY),
);

const BAND_ORDER: CompletionBand[] = ['excellent', 'good', 'improve', 'weak'];

/**
 * `isOpen` là `model()` — bọc trong host giữ signal hai chiều, đúng cách
 * `assignments.component` dùng (`[(isOpen)]="summaryOpen"`).
 */
@Component({
  standalone: true,
  imports: [WeeklySummaryModalComponent],
  template: `
    <app-weekly-summary-modal
      [(isOpen)]="open"
      [classId]="classId"
      [className]="className"
      [today]="today"
    />
  `,
})
class Host {
  readonly open = signal(false);
  readonly classId = '6A1';
  readonly className = 'Lớp 6A1';
  readonly today = TODAY;
}

describe('WeeklySummaryModalComponent', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection()],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  async function setOpen(value: boolean) {
    host.open.set(value);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const modal = () =>
    fixture.debugElement.query(By.directive(WeeklySummaryModalComponent))
      .componentInstance as WeeklySummaryModalComponent;
  const title = () => el.querySelector('ol-modal-header h3')?.textContent?.trim();
  const subtitle = () => el.querySelector('ol-modal-header p')?.textContent?.trim() ?? '';
  const tiles = () => [...el.querySelectorAll('ol-modal ul.grid > li')] as HTMLElement[];
  const legend = () => [...el.querySelectorAll('ol-modal ul.flex-1 > li')] as HTMLElement[];
  const hasClasses = (node: Element, classes: string) =>
    classes.split(' ').every((c) => node.classList.contains(c));

  it('mặc định đóng: không dựng hộp thoại, không ô học sinh nào', () => {
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(tiles()).toHaveLength(0);
  });

  it('đối chứng dương: mở ra tiêu đề theo lớp, phụ đề "Tuần này · 21/09 – 27/09 · … bài đã giao"', async () => {
    await setOpen(true);
    expect(el.querySelector('[role="dialog"]')).not.toBeNull();
    expect(title()).toBe('Tổng hợp bài tập Lớp 6A1');
    expect(subtitle().startsWith('Tuần này · 21/09 – 27/09')).toBe(true);
    expect(subtitle()).toContain(`${WEEK_ASSIGNMENTS.length} bài đã giao`);
    // Dữ liệu tuần ghim phải có bài, không thì các ca sau thử trên lưới rỗng.
    expect(WEEK_ASSIGNMENTS.length).toBeGreaterThan(0);
  });

  it('37 ô học sinh, làm nhiều bài nhất lên đầu, đúng thứ tự completionTiles', async () => {
    await setOpen(true);
    const items = tiles();
    expect(items).toHaveLength(37);
    expect(items.map((li) => li.querySelector('p')!.textContent!.trim())).toEqual(
      EXPECTED_TILES.map((t) => t.student.name),
    );
    const done = items.map((li) => Number(/(\d+)\/\d+/.exec(li.textContent!)![1]));
    for (let i = 1; i < done.length; i++) expect(done[i]).toBeLessThanOrEqual(done[i - 1]);
  });

  it('nền mỗi ô đúng dải hoàn thành theo BAND_STYLES, đủ cả bốn dải', async () => {
    await setOpen(true);
    const items = tiles();
    EXPECTED_TILES.forEach((t, i) => {
      expect(hasClasses(items[i], BAND_STYLES[t.band].tile)).toBe(true);
      const value = items[i].querySelector('span.text-lg')!;
      expect(value.textContent!.trim()).toBe(`${t.done}/${t.total}`);
      expect(hasClasses(value, BAND_STYLES[t.band].value)).toBe(true);
    });
    // Tuần ghim trải đủ bốn dải — ca này thử thật cả bốn bộ màu.
    expect(new Set(EXPECTED_TILES.map((t) => t.band))).toEqual(new Set(BAND_ORDER));
  });

  it('chú thích có 4 mục theo thứ tự tốt → cần cố gắng, ô màu khớp dải', async () => {
    await setOpen(true);
    const items = legend();
    expect(items).toHaveLength(4);
    BAND_ORDER.forEach((band, i) => {
      expect(items[i].textContent!.trim()).toBe(BAND_STYLES[band].label);
      expect(hasClasses(items[i].querySelector('span')!, BAND_STYLES[band].tile)).toBe(true);
    });
  });

  it('chọn khoảng không có bài nào thì hiện ol-empty thay cho lưới ô', async () => {
    await setOpen(true);
    const filter = fixture.debugElement.query(By.directive(DateRangeFilterComponent))
      .componentInstance as DateRangeFilterComponent;
    filter.rangeChange.emit({ from: '2020-01-01', to: '2020-01-31' });
    fixture.detectChanges();

    expect(tiles()).toHaveLength(0);
    expect(el.querySelector('ol-empty')).not.toBeNull();
    expect(el.textContent).toContain('Không có bài nào trong khoảng này');
    // Không còn là tuần này → bỏ tiền tố "Tuần này".
    expect(subtitle()).toBe('01/01 – 31/01 · tất cả môn · 0 bài đã giao');
  });

  it('đóng rồi mở lại thì khoảng ngày về tuần này', async () => {
    await setOpen(true);
    modal().range.set({ from: '2020-01-01', to: '2020-01-31' });
    fixture.detectChanges();
    expect(el.querySelector('ol-empty')).not.toBeNull();

    await setOpen(false);
    expect(el.querySelector('[role="dialog"]')).toBeNull();

    await setOpen(true);
    expect(modal().range()).toEqual(WEEK);
    expect(subtitle().startsWith('Tuần này · 21/09 – 27/09')).toBe(true);
    expect(tiles()).toHaveLength(37);
  });
});

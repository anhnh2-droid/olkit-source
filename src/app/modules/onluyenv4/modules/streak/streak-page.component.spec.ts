import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { StreakPageComponent } from './streak-page.component';

/**
 * Trang chuỗi ngày học.
 *
 * Dùng `StreakService` thật (dữ liệu đồng bộ từ JSON) chứ không bản giả: lỗi hay
 * nằm ở chỗ nối service với lịch — gom ngày theo tháng, đếm ô đệm — và bản giả
 * sẽ giấu đúng loại lỗi đó.
 */
describe('StreakPageComponent', () => {
  let fixture: ComponentFixture<StreakPageComponent>;
  let el: HTMLElement;

  const render = () => fixture.detectChanges();

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [StreakPageComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
    fixture = TestBed.createComponent(StreakPageComponent);
    el = fixture.nativeElement as HTMLElement;
  });

  /** Đối chứng dương: khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('vẽ được ba tiêu đề phần', () => {
    render();
    expect(el.textContent).toContain('Tuần này');
    expect(el.textContent).toContain('90 ngày gần nhất');
    expect(el.textContent).toContain('Kỷ lục');
  });

  it('vẽ đủ 90 ô lịch', () => {
    render();
    const cells = el.querySelectorAll('.grid-cols-7 [aria-label*="học"]');
    expect(cells.length).toBe(90);
  });

  /**
   * Ô đệm đầu tháng quyết định lịch có căn đúng cột thứ không. Thiếu nó thì mọi
   * tháng bắt đầu ở cột Chủ nhật — sai mà nhìn vẫn "ra dáng lịch".
   */
  it('mỗi tháng bắt đầu đúng cột thứ của ngày mùng 1', () => {
    render();

    const months = [...el.querySelectorAll('.grid-cols-7')].filter((g) =>
      g.querySelector('[aria-label*="học"]'),
    );
    expect(months.length).toBeGreaterThan(0);

    for (const month of months) {
      const children = [...month.children];
      const firstReal = children.findIndex((c) => c.hasAttribute('aria-label'));
      const firstDate = children[firstReal].getAttribute('aria-label')!.slice(0, 10);
      // số ô đệm phải bằng thứ của ngày đầu tiên CỦA THÁNG, chỉ xét tháng đầy đủ
      if (firstDate.endsWith('-01')) {
        const weekday = new Date(`${firstDate}T00:00:00`).getDay();
        expect(firstReal).toBe(weekday);
      }
    }
  });

  it('đúng MỘT ô được đánh dấu hôm nay', () => {
    render();
    const today = new Date().toLocaleDateString('sv-SE');
    const marked = [...el.querySelectorAll('.grid-cols-7 .ring-2')];
    expect(marked.length).toBe(1);
    expect(marked[0].getAttribute('aria-label')).toContain(today);
  });

  it('ô đã học và ô chưa học khác nền, tổng bằng 90', () => {
    render();
    const done = el.querySelectorAll('.grid-cols-7 [aria-label*="đã học"]').length;
    const missed = el.querySelectorAll('.grid-cols-7 [aria-label*="chưa học"]').length;

    expect(done).toBeGreaterThan(0);
    expect(missed).toBeGreaterThan(0); // có ngày nghỉ, nếu không nhánh kia không chạy
    expect(done + missed).toBe(90);
  });

  it('dải bảy ngày gần nhất có đúng bảy ô', () => {
    render();
    expect(el.querySelectorAll('ul li').length).toBe(7);
  });

  it('có đủ ba thẻ số liệu (ngày liên tiếp · kỷ lục · tháng qua)', () => {
    render();
    expect(el.querySelectorAll('ol-card').length).toBeGreaterThanOrEqual(3);
  });
});

import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { StreakService } from './streak.service';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * `StreakService` — dữ liệu chuỗi ngày học cho HEADER.
 *
 * Chuyển từ `DashboardService` sang `core/` ngày 2026-09-25 khi streak lên
 * header: khung gọi vào `features/` là ngược tầng (`docs/cau-truc.md`).
 */
describe('StreakService', () => {
  let service: StreakService;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    service = TestBed.inject(StreakService);
  });

  /** Đối chứng dương: khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('chưa gọi load thì chưa có dữ liệu, và không nổ', () => {
    expect(service.streak()).toBeNull();
    expect(service.days()).toEqual([]);
    expect(service.streakCount()).toBe(0);
  });

  it('load xong thì có bản ghi và đủ bảy ngày', async () => {
    service.load();
    await wait(700);

    expect(service.streak()).not.toBeNull();
    expect(service.days().length).toBe(7);
    expect(service.streakCount()).toBeGreaterThanOrEqual(0);
  });

  /**
   * Header sống suốt phiên nên không có lý do gọi mạng lại mỗi khi đổi màn.
   * Thiếu ca này thì một bản vá bỏ cờ chặn vẫn xanh, và mỗi lần điều hướng là
   * một lượt gọi thừa.
   */
  it('gọi load nhiều lần chỉ tải MỘT lượt', async () => {
    service.load();
    await wait(700);
    const firstReport = service.streak();

    service.load();
    service.load();
    await wait(700);

    // cùng THAM CHIẾU nghĩa là không có lượt tải thứ hai ghi đè
    expect(service.streak()).toBe(firstReport);
  });

  it('reload buộc tải lại dù đã load rồi', async () => {
    service.load();
    await wait(700);

    service.reload();
    expect(service.loading()).toBe(true);
    await wait(700);
    expect(service.loading()).toBe(false);
    expect(service.streak()).not.toBeNull();
  });

  describe('đổi ngày sang nhãn thứ', () => {
    it('đúng một ngày là hôm nay, nhãn "Nay"', async () => {
      service.load();
      await wait(700);

      const today = service.days().filter((d) => d.today);
      expect(today.length).toBe(1);
      expect(today[0].label).toBe('Nay');
    });

    it('ngày không phải hôm nay mang nhãn thứ tiếng Việt', async () => {
      service.load();
      await wait(700);

      const WEEKDAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
      for (const day of service.days().filter((d) => !d.today)) {
        expect(WEEKDAY_LABELS).toContain(day.label);
      }
    });

    /**
     * Mock có ngày nghỉ XEN GIỮA — nếu bỏ, nhánh vẽ ô "chưa học" không bao giờ
     * chạy và lỗi ở đấy chỉ lộ khi nối API thật.
     */
    it('giữ nguyên trạng thái học/nghỉ của từng ngày', async () => {
      service.load();
      await wait(700);

      const days = service.days();
      expect(days.some((d) => d.done)).toBe(true);
      expect(days.some((d) => !d.done)).toBe(true);
    });
  });
});

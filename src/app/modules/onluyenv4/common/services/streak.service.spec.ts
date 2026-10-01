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

  describe('lịch sử dài cho trang riêng', () => {
    /** Đối chứng dương: chưa gọi thì phải RỖNG, không phải đã có sẵn. */
    it('chưa gọi loadHistory thì lịch sử rỗng', () => {
      expect(service.history()).toEqual([]);
      expect(service.totalDone()).toBe(0);
      expect(service.doneLast30()).toBe(0);
    });

    it('loadHistory xong thì có 90 ngày', async () => {
      service.loadHistory();
      await wait(700);
      expect(service.history().length).toBe(90);
    });

    /**
     * Header nạp ở mọi màn nên hai lượt nạp phải độc lập: `load()` không được
     * kéo theo 90 ngày, `loadHistory()` không được ghi đè bảy ô.
     */
    it('load() KHÔNG kéo theo lịch sử dài', async () => {
      service.load();
      await wait(700);
      expect(service.days().length).toBe(7);
      expect(service.history()).toEqual([]);
    });

    it('gọi loadHistory nhiều lần chỉ tải MỘT lượt', async () => {
      service.loadHistory();
      await wait(700);
      const first = service.history();

      service.loadHistory();
      service.loadHistory();
      await wait(700);

      expect(service.history()).toBe(first);
    });

    it('lịch sử xếp cũ nhất trước, ngày cuối là hôm nay', async () => {
      service.loadHistory();
      await wait(700);

      const days = service.history();
      const today = new Date().toLocaleDateString('sv-SE');
      expect(days[days.length - 1].date).toBe(today);
      expect(days[0].date < days[days.length - 1].date).toBe(true);
    });

    /**
     * `doneLast30` phải cắt từ CUỐI mảng. Cắt nhầm từ đầu vẫn ra một con số
     * trông hợp lý, nên phải so với phép cắt độc lập chứ không chỉ kiểm > 0.
     */
    it('doneLast30 đếm đúng 30 ngày GẦN NHẤT', async () => {
      service.loadHistory();
      await wait(700);

      const last30 = service.history().slice(-30);
      expect(service.doneLast30()).toBe(last30.filter((d) => d.isDone).length);
      expect(service.doneLast30()).toBeLessThanOrEqual(30);
    });

    it('totalDone đếm toàn bộ lịch sử', async () => {
      service.loadHistory();
      await wait(700);

      const done = service.history().filter((d) => d.isDone).length;
      expect(service.totalDone()).toBe(done);
      expect(done).toBeGreaterThan(0);
      expect(done).toBeLessThan(90); // có ngày nghỉ, nếu không nhánh "chưa học" không chạy
    });

    /** Kỷ lục lấy từ API phải KHỚP chuỗi dài nhất tính được từ lịch sử. */
    it('longestStreak khớp chuỗi dài nhất trong lịch sử', async () => {
      service.load();
      service.loadHistory();
      await wait(700);

      let cur = 0;
      let max = 0;
      for (const d of service.history()) {
        cur = d.isDone ? cur + 1 : 0;
        max = Math.max(max, cur);
      }
      expect(service.longestStreak()).toBe(max);
    });
  });
});

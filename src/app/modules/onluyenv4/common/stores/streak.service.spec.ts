import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { STREAK_HISTORY, buildStreakHistory, longestStreakIn } from '../models/layout-data';
import { StreakService } from '../services/streak.service';

/**
 * `StreakService` — chuỗi ngày học cho header và trang `/streak`.
 *
 * Dữ liệu đồng bộ từ `common/data/layout.json`: có ngay khi tạo service.
 */
describe('StreakService', () => {
  let service: StreakService;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    service = TestBed.inject(StreakService);
  });

  /** Đối chứng dương: khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('có dữ liệu ngay: bảy ngày cho header, 90 ngày cho trang', () => {
    expect(service.days().length).toBe(7);
    expect(service.history().length).toBe(90);
    expect(service.streakCount()).toBe(1);
  });

  describe('đổi ngày sang nhãn thứ', () => {
    it('đúng một ngày là hôm nay, nhãn "Nay"', () => {
      const today = service.days().filter((d) => d.today);
      expect(today.length).toBe(1);
      expect(today[0].label).toBe('Nay');
    });

    it('ngày không phải hôm nay mang nhãn thứ tiếng Việt', () => {
      const WEEKDAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
      for (const day of service.days().filter((d) => !d.today)) {
        expect(WEEKDAY_LABELS).toContain(day.label);
      }
    });

    /**
     * Mẫu có ngày nghỉ XEN GIỮA — nếu bỏ, nhánh vẽ ô "chưa học" không bao giờ
     * chạy.
     */
    it('giữ nguyên trạng thái học/nghỉ của từng ngày', () => {
      const days = service.days();
      expect(days.some((d) => d.done)).toBe(true);
      expect(days.some((d) => !d.done)).toBe(true);
    });

    it('bảy ô header là bảy ngày CUỐI của lịch sử — hai màn không mâu thuẫn', () => {
      const last7 = service.history().slice(-7);
      expect(service.days().map((d) => d.done)).toEqual(last7.map((d) => d.isDone));
    });
  });

  describe('lịch sử dài', () => {
    it('xếp cũ nhất trước, ngày cuối là hôm nay', () => {
      const days = service.history();
      const today = new Date().toLocaleDateString('sv-SE');
      expect(days[days.length - 1].date).toBe(today);
      expect(days[0].date < days[days.length - 1].date).toBe(true);
    });

    /**
     * `doneLast30` phải cắt từ CUỐI mảng. Cắt nhầm từ đầu vẫn ra một con số
     * trông hợp lý, nên so với phép cắt độc lập — và mẫu có đợt nghỉ dài ở quãng
     * xa để hai phép cắt ra số khác nhau.
     */
    it('doneLast30 đếm đúng 30 ngày GẦN NHẤT', () => {
      const history = service.history();
      const last30 = history.slice(-30).filter((d) => d.isDone).length;
      const first30 = history.slice(0, 30).filter((d) => d.isDone).length;
      expect(service.doneLast30()).toBe(last30);
      expect(last30).not.toBe(first30);
    });

    it('totalDone đếm toàn bộ lịch sử, có ngày nghỉ', () => {
      const done = service.history().filter((d) => d.isDone).length;
      expect(service.totalDone()).toBe(done);
      expect(done).toBeGreaterThan(0);
      expect(done).toBeLessThan(90);
    });

    it('kỷ lục khớp chuỗi dài nhất tính lại từ lịch sử, và lớn hơn chuỗi hiện tại', () => {
      expect(service.longestStreak()).toBe(longestStreakIn(service.history()));
      expect(service.longestStreak()).toBeGreaterThan(service.streakCount());
    });
  });

  describe('luật sinh lịch từ JSON', () => {
    it('tất định: cùng một ngày gốc sinh ra cùng một lịch', () => {
      const now = new Date(2026, 9, 1);
      expect(buildStreakHistory(now)).toEqual(buildStreakHistory(now));
    });

    it('ngày nghỉ trong tuần là Chủ nhật (ngoài bảy ngày gần nhất và đợt nghỉ dài)', () => {
      const now = new Date(2026, 9, 1);
      const history = buildStreakHistory(now);
      const sunday = history
        .slice(0, 20)
        .find((d) => new Date(`${d.date}T00:00:00`).getDay() === 0);
      expect(sunday?.isDone).toBe(false);
    });

    it('lịch dùng chung giữa header và trang là cùng một mảng', () => {
      expect(service.history()).toBe(STREAK_HISTORY);
    });
  });
});

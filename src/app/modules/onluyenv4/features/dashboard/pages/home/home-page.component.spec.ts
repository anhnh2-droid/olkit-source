import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { HomePageComponent } from './home-page.component';
import { AssignmentStatus } from '../../../../data/api.types';

/**
 * Trang chủ học sinh — bản dựng theo Figma.
 *
 * Trang này chỉ LẮP RÁP: nạp dữ liệu rồi chuyển sang thứ bốn component con
 * cần. Phần nhìn của từng khối có spec riêng cạnh component đó.
 *
 * Nên spec này chỉ khoá ba việc thuộc về trang:
 *   1. ba khối tải SONG SONG, mỗi khối có cờ `loading` riêng
 *   2. phép lọc bài tập chưa xong — hero chỉ cần số đếm
 *   3. hai phép chuyển đổi: ngày -> nhãn thứ, giây -> phút
 *
 * ## Vì sao chờ bằng `await`, không dùng `fakeAsync`
 *
 * Dự án chạy **zoneless** (`provideZonelessChangeDetection`), mà `fakeAsync`
 * cần `zone.js/testing` — gọi nó ra lỗi "zone-testing.js is needed" ngay ở
 * mức nạp tệp, cả bộ test đỏ chứ không riêng một ca.
 *
 * Tầng dữ liệu giả trả `of(...).pipe(delay(600))`; độ trễ đó là CỐ Ý (xem
 * `data/mock.helper.ts`) để khung xương kịp hiện, nên test sống chung với nó.
 */

/** Chờ thật, vì zoneless không dùng được `tick()`. */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('HomePageComponent', () => {
  let fixture: ComponentFixture<HomePageComponent>;
  let component: HomePageComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePageComponent],
      // Route BẮT HẾT: `openTest()` gọi `navigateByUrl`. Mảng rỗng làm phép
      // điều hướng thất bại bất đồng bộ sau khi TestBed đã huỷ (`NG0205`).
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
  });

  /** Đối chứng dương: khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('dựng được, hai khối có khung xương bắt đầu ở trạng thái đang tải', () => {
    expect(component).toBeTruthy();
    expect(component.loadingStreak()).toBe(true);
    expect(component.loadingTrending()).toBe(true);
  });

  it('dữ liệu chưa về thì chưa có gì để hiện — khung xương phải kịp vẽ', async () => {
    await wait(50);
    expect(component.streak()).toBeNull();
    expect(component.trendingTests().length).toBe(0);
    expect(component.loadingStreak()).toBe(true);
  });

  it('sau độ trễ, cả ba khối đều có dữ liệu', async () => {
    fixture.detectChanges();
    await wait(700);

    expect(component.streak()).not.toBeNull();
    expect(component.trendingTests().length).toBeGreaterThan(0);
    expect(component.assignments().length).toBeGreaterThan(0);

    expect(component.loadingStreak()).toBe(false);
    expect(component.loadingTrending()).toBe(false);
  });

  describe('bài tập — hero chỉ cần số đếm', () => {
    it('lọc bỏ bài đã chấm xong và bài chưa mở', async () => {
      fixture.detectChanges();
      await wait(700);

      const all = component.assignments();
      const pending = component.pendingAssignments();

      // Đối chứng: dữ liệu mẫu PHẢI chứa cả hai loại bị lọc, nếu không phép
      // lọc chạy qua mà không lọc gì và test vẫn xanh.
      expect(all.some((a) => a.status === AssignmentStatus.Done)).toBe(true);
      expect(pending.length).toBeLessThan(all.length);

      for (const item of pending) {
        expect(item.status).not.toBe(AssignmentStatus.Done);
        expect(item.status).not.toBe(AssignmentStatus.NotOpen);
      }
    });
  });

  describe('chuỗi ngày học — đổi ngày sang nhãn thứ', () => {
    it('trả đúng bảy ngày, đúng một ngày là hôm nay', async () => {
      fixture.detectChanges();
      await wait(700);

      const days = component.streakDays();
      expect(days.length).toBe(7);

      const today = days.filter((d) => d.today);
      expect(today.length).toBe(1);
      expect(today[0].label).toBe('Nay');
    });

    it('ngày không phải hôm nay mang nhãn thứ tiếng Việt', async () => {
      fixture.detectChanges();
      await wait(700);

      const WEEKDAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
      for (const day of component.streakDays().filter((d) => !d.today)) {
        expect(WEEKDAY_LABELS).toContain(day.label);
      }
    });

    /**
     * Mock có ngày nghỉ XEN GIỮA — nếu bỏ, nhánh vẽ ô "chưa học" không bao giờ
     * chạy và lỗi ở đấy chỉ lộ khi nối API thật.
     */
    it('giữ nguyên trạng thái học/nghỉ của từng ngày', async () => {
      fixture.detectChanges();
      await wait(700);

      const days = component.streakDays();
      expect(days.some((d) => d.done)).toBe(true);
      expect(days.some((d) => !d.done)).toBe(true);
    });

    it('chưa có dữ liệu thì trả mảng rỗng, không phải lỗi', () => {
      expect(component.streakDays()).toEqual([]);
    });
  });

  describe('bài kiểm tra — đổi giây sang phút', () => {
    it('API trả giây, component nhận phút', async () => {
      fixture.detectChanges();
      await wait(700);

      const raw = component.trendingTests();
      const view = component.trendingForView();
      expect(view.length).toBe(raw.length);

      for (let i = 0; i < raw.length; i++) {
        expect(view[i].durationMinutes).toBe(Math.round(raw[i].duration / 60));
      }

      // Đối chứng: có bài 3600 giây -> phải ra 60 phút, không phải 3600.
      expect(view.some((v) => v.durationMinutes === 60)).toBe(true);
      expect(view.every((v) => v.durationMinutes < 200)).toBe(true);
    });

    it('giữ nguyên tiêu đề, môn và ảnh bìa', async () => {
      fixture.detectChanges();
      await wait(700);

      const raw = component.trendingTests();
      const view = component.trendingForView();

      for (let i = 0; i < raw.length; i++) {
        expect(view[i].title).toBe(raw[i].title);
        expect(view[i].subject).toBe(raw[i].subjectName);
        expect(view[i].thumbnailUrl).toBe(raw[i].thumbnail);
      }
    });

    it('chưa có dữ liệu thì trả mảng rỗng', () => {
      expect(component.trendingForView()).toEqual([]);
    });
  });

  /**
   * Ba khối của bản cũ đã gỡ (2026-09-24): "Bài tập sắp hạn + Nhiệm vụ",
   * "Bài giảng đang học", "Môn học của bạn". Figma đánh dấu `hidden` cho cả
   * ba; anh Vinh chốt thay hẳn theo thiết kế.
   *
   * Ca này khoá việc gỡ: thêm lại chúng vào trang là đi ngược thiết kế, mà
   * build vẫn xanh nên không ai biết.
   */
  it('trang chỉ còn năm khối theo Figma, không còn khối của bản cũ', async () => {
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    // Phải CHỜ dữ liệu: `app-streak-bar` nằm trong nhánh `@else` của
    // `loadingStreak`, trước đó chỉ có khung xương. Kiểm ngay sau
    // `detectChanges` thì nó là `null` vì lý do chẳng liên quan gì tới việc
    // đang khoá.
    await wait(700);
    fixture.detectChanges();

    expect(el.querySelector('app-home-hero')).toBeTruthy();
    expect(el.querySelector('app-streak-bar')).toBeTruthy();
    expect(el.querySelector('app-explore-grid')).toBeTruthy();
    expect(el.querySelector('app-trending-tests')).toBeTruthy();

    // Ba khối cũ dựng bằng `ol-card` — không còn cái nào trong trang.
    expect(el.querySelector('ol-card')).toBeNull();
    expect(el.textContent).not.toContain('Bài giảng đang học');
    expect(el.textContent).not.toContain('Môn học của bạn');
  });
});

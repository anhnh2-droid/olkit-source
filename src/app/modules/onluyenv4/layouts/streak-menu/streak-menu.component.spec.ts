import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { StreakMenuComponent } from './streak-menu.component';
import type { StreakDay } from '../../common/services/streak.service';

/**
 * Bảy ngày mẫu: bốn ngày học, HAI NGÀY NGHỈ XEN GIỮA, hôm nay đã học.
 *
 * Trộn cả hai loại là cố ý — mảng toàn `done: true` thì nhánh vẽ ô "chưa học"
 * không bao giờ chạy, và phép so ở ca "hai loại ô khác nền" mất ý nghĩa.
 */
const SEVEN_DAYS: StreakDay[] = [
  { label: 'T6', done: true, today: false },
  { label: 'T7', done: true, today: false },
  { label: 'CN', done: true, today: false },
  { label: 'T2', done: true, today: false },
  { label: 'T3', done: false, today: false },
  { label: 'T4', done: false, today: false },
  { label: 'Nay', done: true, today: true },
];

describe('StreakMenuComponent', () => {
  let fixture: ComponentFixture<StreakMenuComponent>;
  let el: HTMLElement;

  const render = (days: StreakDay[], streakCount: number) => {
    fixture.componentRef.setInput('days', days);
    fixture.componentRef.setInput('streakCount', streakCount);
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [StreakMenuComponent],
      // `provideRouter` vì panel có liên kết `routerLink` sang trang chuỗi ngày
      // học; thiếu nó thì mọi ca đỏ ở bước dựng, không phải ở điều đang kiểm.
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
    fixture = TestBed.createComponent(StreakMenuComponent);
    el = fixture.nativeElement as HTMLElement;
  });

  /** Đối chứng dương: khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('vẽ đúng số ô bằng số ngày truyền vào', () => {
    render(SEVEN_DAYS, 12);
    expect(el.querySelectorAll('li').length).toBe(7);
  });

  it('hiện số ngày của chuỗi', () => {
    render(SEVEN_DAYS, 12);
    expect(el.textContent).toContain('Chuỗi 12 ngày');
  });

  /**
   * Hai loại ô phải khác nền. Đếm cả hai phía rồi so tổng: chỉ đếm một phía
   * thì một ô mang CẢ HAI class vẫn lọt.
   *
   * Khoanh trong `li` chứ không quét cả panel: nút "Xem chi tiết" mang
   * `hover:bg-brand-softer`, và `[class*="bg-brand"]` trần đếm luôn nó — spec
   * đỏ vì một nút, trong khi bảy ô vẫn đúng.
   */
  it('ô đã học và ô chưa học khác nền', () => {
    render(SEVEN_DAYS, 12);
    const doneCount = el.querySelectorAll('li [class*="bg-brand"]').length;
    const missedCount = el.querySelectorAll('li [class*="bg-neutral-quaternary"]').length;

    expect({ doneCount, missedCount, total: doneCount + missedCount }).toEqual({
      doneCount: 5,
      missedCount: 2,
      total: 7,
    });
  });

  it('nhãn hôm nay in đậm màu thương hiệu', () => {
    render(SEVEN_DAYS, 12);
    // cùng lý do: nút "Xem chi tiết" cũng mang `text-fg-brand`
    const nay = [...el.querySelectorAll('li [class*="text-fg-brand"]')];
    expect(nay.length).toBe(1);
    expect(nay[0].textContent?.trim()).toBe('Nay');
  });

  it('chuỗi đang chạy thì nhắc GIỮ chuỗi', () => {
    render(SEVEN_DAYS, 3);
    expect(el.textContent).toContain('Học ngay để giữ chuỗi');
  });

  it('chuỗi bằng 0 thì nhắc BẮT ĐẦU chuỗi', () => {
    render(SEVEN_DAYS, 0);
    expect(el.textContent).toContain('Học hôm nay để bắt đầu chuỗi');
    expect(el.textContent).not.toContain('giữ chuỗi');
  });

  it('bảy ô nằm trong một danh sách, để trình đọc màn hình báo độ dài', () => {
    render(SEVEN_DAYS, 12);
    const ul = el.querySelector('ul');
    expect(ul).toBeTruthy();
    expect(ul!.querySelectorAll('li').length).toBe(7);
  });

  it('không có ngày nào thì không vẽ ô nào, nhưng vẫn hiện số ngày', () => {
    render([], 5);
    expect(el.querySelectorAll('li').length).toBe(0);
    expect(el.textContent).toContain('Chuỗi 5 ngày');
  });

  /**
   * Nút dẫn sang trang chuỗi ngày học. Neo vào ĐÍCH chứ không chữ hiển thị:
   * đổi chữ là việc thường, đổi đích là lỗi điều hướng.
   */
  it('có liên kết sang trang chuỗi ngày học', () => {
    render(SEVEN_DAYS, 12);
    const link = el.querySelector('a[href="/onluyenv4/chuoi-ngay-hoc"]');
    expect(link).toBeTruthy();
    expect(link!.textContent).toContain('Xem chi tiết');
  });
});

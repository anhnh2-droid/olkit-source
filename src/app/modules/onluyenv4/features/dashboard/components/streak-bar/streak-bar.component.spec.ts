import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { StreakBarComponent, type StreakDay } from './streak-bar.component';

/**
 * Spec thanh chuỗi ngày.
 *
 * Khoá hai thứ dễ vỡ mà nhìn bằng mắt không thấy:
 *   1. ô đã học và ô chưa học phải KHÁC class nền — hai ô giống nhau thì bảy
 *      ngày mất hết ý nghĩa, mà lỗi kiểu này chỉ lộ khi có dữ liệu trộn lẫn
 *   2. câu nhắc đổi theo chuỗi — "Học ngay để giữ chuỗi" khi chuỗi đã đứt là
 *      câu vô nghĩa, không có gì để giữ
 */
describe('StreakBarComponent', () => {
  let fixture: ComponentFixture<StreakBarComponent>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  /** Bảy ngày: bốn xong, hai nghỉ, hôm nay xong — giống mock thật. */
  const SEVEN_DAYS: StreakDay[] = [
    { label: 'T6', done: true, today: false },
    { label: 'T7', done: true, today: false },
    { label: 'CN', done: true, today: false },
    { label: 'T2', done: true, today: false },
    { label: 'T3', done: false, today: false },
    { label: 'T4', done: false, today: false },
    { label: 'Nay', done: true, today: true },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StreakBarComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    fixture = TestBed.createComponent(StreakBarComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /** Đối chứng dương. */
  it('vẽ đúng số ô bằng số ngày truyền vào', () => {
    setInputs({ days: SEVEN_DAYS });
    expect(el.querySelectorAll('li').length).toBe(7);
  });

  it('hiện số ngày của chuỗi', () => {
    setInputs({ days: SEVEN_DAYS, streakCount: 12 });
    expect(el.textContent).toContain('Chuỗi 12 ngày');
  });

  /**
   * Ca then chốt: hai loại ô phải khác nhau.
   *
   * Đối chứng nằm trong chính phép đo — dữ liệu mẫu có CẢ hai loại, nên nếu
   * cả bảy ô cùng class thì test đỏ. Dữ liệu toàn `done: true` thì phép so
   * này không kiểm được gì.
   */
  it('ô đã học và ô chưa học khác nền', () => {
    setInputs({ days: SEVEN_DAYS });
    const dots = [...el.querySelectorAll('li > span:first-child')];
    const doneDots = dots.filter((d) => d.className.includes('bg-brand'));
    const pendingDots = dots.filter((d) => d.className.includes('bg-neutral-quaternary'));

    expect(doneDots.length).toBe(5);
    expect(pendingDots.length).toBe(2);
    // Không ô nào mang cả hai — hai class nền cùng lúc thì trình duyệt tự chọn.
    expect(doneDots.length + pendingDots.length).toBe(dots.length);
  });

  it('nhãn hôm nay in đậm màu thương hiệu, ngày khác thì không', () => {
    setInputs({ days: SEVEN_DAYS });
    const labels = [...el.querySelectorAll('li > span:last-child')];
    const todayLabels = labels.filter((l) => l.className.includes('text-fg-brand'));
    expect(todayLabels.length).toBe(1);
    expect(todayLabels[0].textContent?.trim()).toBe('Nay');
  });

  /** Câu nhắc đổi theo chuỗi — hai nhánh, kiểm cả hai. */
  it('chuỗi đang chạy thì nhắc GIỮ chuỗi', () => {
    setInputs({ days: SEVEN_DAYS, streakCount: 3 });
    expect(el.textContent).toContain('Học ngay để giữ chuỗi');
  });

  it('chuỗi bằng 0 thì nhắc BẮT ĐẦU chuỗi', () => {
    setInputs({ days: SEVEN_DAYS, streakCount: 0 });
    expect(el.textContent).toContain('Học hôm nay để bắt đầu chuỗi');
    expect(el.textContent).not.toContain('giữ chuỗi');
  });

  /** Danh sách phải là `<ul>` thật để trình đọc màn hình báo độ dài. */
  it('bảy ô nằm trong một danh sách', () => {
    setInputs({ days: SEVEN_DAYS });
    const ul = el.querySelector('ul');
    expect(ul).toBeTruthy();
    expect(ul?.querySelectorAll('li').length).toBe(7);
  });

  it('không có ngày nào thì không vẽ ô nào', () => {
    setInputs({ days: [] });
    expect(el.querySelectorAll('li').length).toBe(0);
    // Nhưng phần chữ vẫn còn — khung không biến mất.
    expect(el.textContent).toContain('Chuỗi');
  });
});

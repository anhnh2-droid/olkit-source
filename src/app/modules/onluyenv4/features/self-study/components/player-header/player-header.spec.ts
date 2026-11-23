import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { formatClock } from '../../../../shared/utils/countdown';
import { PlayerHeader } from './player-header';

describe('PlayerHeader', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PlayerHeader],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(opts: {
    mode?: 'attempt' | 'result';
    title?: string;
    clock?: string;
    scoreLabel?: string;
  } = {}) {
    const fixture = TestBed.createComponent(PlayerHeader);
    if (opts.mode !== undefined) fixture.componentRef.setInput('mode', opts.mode);
    fixture.componentRef.setInput(
      'title',
      opts.title ?? 'Đề kiểm tra cuối học kì 1 - THPT Nguyễn Khuyến - An Giang năm 25-26',
    );
    fixture.componentRef.setInput('subjectName', 'Toán');
    fixture.componentRef.setInput('examDate', '16/11/2026');
    fixture.componentRef.setInput('clock', opts.clock ?? formatClock(5397));
    if (opts.scoreLabel !== undefined) fixture.componentRef.setInput('scoreLabel', opts.scoreLabel);
    fixture.detectChanges();
    return fixture;
  }

  const submitButton = (el: HTMLElement) =>
    [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Nộp bài'),
    ) as HTMLButtonElement;

  it('đối chứng dương: mã hs + email thi, tên đề + môn + ngày thi, đồng hồ, Nộp bài', () => {
    const el = render().nativeElement as HTMLElement;
    expect(el.textContent).toContain('hs1');
    expect(el.textContent).toContain('hs177@onluyen.edu.vn');
    expect(el.textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(el.textContent).toContain('Toán · Ngày thi: 16/11/2026');
    const timer = el.querySelector('[role="timer"]');
    expect(timer?.textContent?.trim()).toBe('01:29:57');
    expect(timer?.getAttribute('aria-label')).toBe('Thời gian còn lại 01:29:57');
    expect(el.textContent).toContain('Đang trực tuyến');
    expect(submitButton(el)).toBeTruthy();
    expect(el.querySelector('header')?.className).toContain('bg-brand');
  });

  it('tên đề ở hàng 2, trước môn, cắt ngắn khi dài — dấu ngăn cách là "·"', () => {
    const el = render().nativeElement as HTMLElement;
    const row2 = el.querySelector('header p:last-of-type') as HTMLElement;
    expect(row2.textContent).toContain('Đề kiểm tra cuối học kì 1');
    const titleSpan = row2.querySelector('span');
    expect(titleSpan?.className).toContain('truncate');
    // Tên đề đứng trước môn trong cùng hàng 2.
    expect((row2.textContent ?? '').indexOf('Đề kiểm tra')).toBeLessThan(
      (row2.textContent ?? '').indexOf('Toán ·'),
    );
    expect(row2.textContent).not.toContain('|');
  });

  it('nút Nộp luôn bật — bấm phát submit ngay cả khi chưa qua 2/3 thời gian (Q8: toast vàng do trang lo)', () => {
    const fixture = render();
    let count = 0;
    fixture.componentInstance.submit.subscribe(() => count++);
    const btn = submitButton(fixture.nativeElement);
    expect(btn.disabled).toBe(false);
    btn.click();
    expect(count).toBe(1);
  });

  it('đồng hồ: icon luôn trắng, không đổi màu cảnh báo khi sắp hết giờ (Stitch)', () => {
    const iconOf = (el: HTMLElement) => el.querySelector('[role="timer"] ol-icon')!;
    const calm = iconOf(render().nativeElement);
    expect(calm.classList).toContain('text-white');
    expect(calm.classList).not.toContain('text-fg-danger');

    const low = iconOf(render({ clock: formatClock(299) }).nativeElement);
    expect(low.classList).toContain('text-white');
    expect(low.classList).not.toContain('text-fg-danger');
  });

  it('chip email kiểu Stitch: nền brand-800, chữ brand-100', () => {
    const el = render().nativeElement as HTMLElement;
    const chip = [...el.querySelectorAll('span')].find((s) =>
      s.textContent?.includes('hs177@onluyen.edu.vn'),
    ) as HTMLElement;
    expect(chip.className).toContain('bg-brand-800');
    expect(chip.className).toContain('text-brand-100');
  });

  it('← Thoát phát exit; nút toàn màn hình phát toggleFullscreen', () => {
    const fixture = render();
    let exits = 0;
    let fullscreen = 0;
    fixture.componentInstance.exit.subscribe(() => exits++);
    fixture.componentInstance.toggleFullscreen.subscribe(() => fullscreen++);
    (
      fixture.nativeElement.querySelector('button[aria-label="Thoát bài làm"]') as HTMLButtonElement
    ).click();
    (
      fixture.nativeElement.querySelector(
        'button[aria-label="Toàn màn hình"]',
      ) as HTMLButtonElement
    ).click();
    expect(exits).toBe(1);
    expect(fullscreen).toBe(1);
  });

  it('màn kết quả: điểm + nút về danh sách, không còn đồng hồ hay Nộp', () => {
    const fixture = render({ mode: 'result', scoreLabel: '14/44 điểm' });
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('14/44 điểm');
    expect(el.textContent).toContain('Danh sách đề');
    expect(el.textContent).toContain('Đã nộp');
    expect(el.querySelector('[role="timer"]')).toBeNull();
    expect(submitButton(el)).toBeUndefined();
    let exits = 0;
    fixture.componentInstance.exit.subscribe(() => exits++);
    (
      el.querySelector('button[aria-label="Về danh sách đề"]') as HTMLButtonElement
    ).click();
    expect(exits).toBe(1);
  });
});

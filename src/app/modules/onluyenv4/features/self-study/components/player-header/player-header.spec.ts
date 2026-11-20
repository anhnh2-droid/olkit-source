import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { formatClock, formatWait } from '../../../../shared/utils/countdown';
import { PlayerHeader } from './player-header';

/** Hint đúng như `TestPlayer.submitHint` khi còn 5 phút mới được nộp. */
const LOCKED_HINT = `Chỉ nộp được sau 2/3 thời gian — còn ${formatWait(300)}`;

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
    urgent?: boolean;
    submitHint?: string;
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
    if (opts.urgent !== undefined) fixture.componentRef.setInput('urgent', opts.urgent);
    if (opts.submitHint !== undefined) fixture.componentRef.setInput('submitHint', opts.submitHint);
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
    expect(el.textContent).toContain('Toán | Ngày thi: 16/11/2026');
    const timer = el.querySelector('[role="timer"]');
    expect(timer?.textContent?.trim()).toBe('01:29:57');
    expect(timer?.getAttribute('aria-label')).toBe('Thời gian còn lại 01:29:57');
    expect(el.textContent).toContain('Đang trực tuyến');
    expect(submitButton(el)).toBeTruthy();
    expect(el.querySelector('header')?.className).toContain('bg-brand');
  });

  it('tên đề ở hàng 2, trước môn, cắt ngắn khi dài', () => {
    const el = render().nativeElement as HTMLElement;
    const row2 = el.querySelector('header p:last-of-type') as HTMLElement;
    expect(row2.textContent).toContain('Đề kiểm tra cuối học kì 1');
    const titleSpan = row2.querySelector('span');
    expect(titleSpan?.className).toContain('truncate');
    // Tên đề đứng trước môn trong cùng hàng 2.
    expect((row2.textContent ?? '').indexOf('Đề kiểm tra')).toBeLessThan(
      (row2.textContent ?? '').indexOf('Toán |'),
    );
  });

  it('không có lý do khoá: nút bật, bấm thì phát submit', () => {
    const fixture = render();
    let count = 0;
    fixture.componentInstance.submit.subscribe(() => count++);
    const btn = submitButton(fixture.nativeElement);
    expect(btn.disabled).toBe(false);
    btn.click();
    expect(count).toBe(1);
  });

  it('có lý do khoá (chưa qua 2/3 thời gian): nút khoá, bấm không phát', () => {
    const fixture = render({ submitHint: LOCKED_HINT });
    let count = 0;
    fixture.componentInstance.submit.subscribe(() => count++);
    const btn = submitButton(fixture.nativeElement);
    expect(btn.disabled).toBe(true);
    btn.click();
    expect(count).toBe(0);
  });

  it('bỏ lý do khoá thì nút mở lại', () => {
    const fixture = render({ submitHint: LOCKED_HINT });
    fixture.componentRef.setInput('submitHint', '');
    fixture.detectChanges();
    expect(submitButton(fixture.nativeElement).disabled).toBe(false);
  });

  it('đồng hồ: thường icon trắng, dưới 5 phút đổi màu nguy hiểm', () => {
    const iconOf = (el: HTMLElement) => el.querySelector('[role="timer"] ol-icon')!;
    const calm = iconOf(render().nativeElement);
    expect(calm.classList).toContain('text-white');
    expect(calm.classList).not.toContain('text-fg-danger');

    const urgent = iconOf(render({ clock: formatClock(299), urgent: true }).nativeElement);
    expect(urgent.classList).toContain('text-fg-danger');
    expect(urgent.classList).not.toContain('text-white');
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

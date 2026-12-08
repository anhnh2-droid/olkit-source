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

  function render(
    opts: {
      mode?: 'attempt' | 'result';
      title?: string;
      clock?: string;
      scoreLabel?: string;
    } = {},
  ) {
    const fixture = TestBed.createComponent(PlayerHeader);
    if (opts.mode !== undefined) fixture.componentRef.setInput('mode', opts.mode);
    fixture.componentRef.setInput(
      'title',
      opts.title ?? 'Đề kiểm tra cuối học kì 1 - THPT Nguyễn Khuyến - An Giang năm 25-26',
    );
    fixture.componentRef.setInput('subjectName', 'Toán');
    fixture.componentRef.setInput('clock', opts.clock ?? formatClock(5397));
    if (opts.scoreLabel !== undefined) fixture.componentRef.setInput('scoreLabel', opts.scoreLabel);
    fixture.detectChanges();
    return fixture;
  }

  const submitButton = (el: HTMLElement) =>
    [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Nộp bài'),
    ) as HTMLButtonElement;

  it('đối chứng dương: mã hs + email thi, môn + tên đề, đồng hồ, Nộp bài — không trạng thái, không ngày thi', () => {
    const el = render().nativeElement as HTMLElement;
    expect(el.textContent).toContain('hs1');
    expect(el.textContent).toContain('hs177@onluyen.edu.vn');
    expect(el.textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(el.textContent).toContain('Toán');
    const timer = el.querySelector('[role="timer"]');
    expect(timer?.textContent?.trim()).toBe('01:29:57');
    expect(timer?.getAttribute('aria-label')).toBe('Thời gian còn lại 01:29:57');
    expect(el.textContent).not.toContain('Đang trực tuyến');
    expect(el.textContent).not.toContain('Ngày thi');
    expect(submitButton(el)).toBeTruthy();
    expect(el.querySelector('header')?.className).toContain('bg-brand');
  });

  it('tên đề ở hàng 2, sau môn, cắt ngắn khi dài — môn semibold, ngăn cách "|" (user 2026-11-23 13:38)', () => {
    const el = render().nativeElement as HTMLElement;
    const row2 = el.querySelector('header p:last-of-type') as HTMLElement;
    expect(row2.textContent).toContain('Đề kiểm tra cuối học kì 1');
    const titleSpan = [...row2.querySelectorAll('span')].find((s) =>
      s.textContent?.includes('Đề kiểm tra'),
    );
    expect(titleSpan?.className).toContain('truncate');
    // Môn đứng trước tên đề trong cùng hàng 2, ngăn cách bằng "|".
    // (textContent nối các span không khoảng trắng: "Toán|Đề kiểm tra…".)
    const text = row2.textContent ?? '';
    expect(text.indexOf('Toán')).toBeLessThan(text.indexOf('|'));
    expect(text.indexOf('|')).toBeLessThan(text.indexOf('Đề kiểm tra'));
    expect(row2.textContent).not.toContain('Ngày thi');
    // Tên môn semi bold; hàng 2 thụt pl-12 để thẳng dưới mã hs (căn trái tạm).
    const subjectSpan = [...row2.querySelectorAll('span')].find((s) =>
      s.textContent?.includes('Toán'),
    );
    expect(subjectSpan?.className).toContain('font-semibold');
    expect(row2.className).toContain('pl-12');
  });

  it('bên phải (attempt): thứ tự đồng hồ → toàn màn hình → Nộp bài; đồng hồ text thường, không box', () => {
    const el = render().nativeElement as HTMLElement;
    const timer = el.querySelector('[role="timer"]') as HTMLElement;
    // Đồng hồ chỉ là text thường: không nền box, không bo pill.
    expect(timer.className).not.toContain('bg-brand-strong');
    expect(timer.className).not.toContain('rounded-md');
    const fullscreenBtn = el.querySelector(
      'button[aria-label="Toàn màn hình"]',
    ) as HTMLButtonElement;
    const submitBtn = submitButton(el);
    expect(
      timer.compareDocumentPosition(fullscreenBtn) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      fullscreenBtn.compareDocumentPosition(submitBtn) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    // Nộp bài là nút cuối cùng bên phải.
    const rightGroup = submitBtn.closest('div') as HTMLElement;
    expect(rightGroup.lastElementChild?.textContent).toContain('Nộp bài');
  });

  it('nút Nộp luôn bật — bấm phát submit ngay, mọi thời điểm (quy định mới 2026-11-25: không còn luật khóa 2/3 / toast nộp sớm Q8 cũ)', () => {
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

  it('chip email kiểu Stitch: nền bg-brand-strong (brand-800), chữ text-fg-brand-soft (brand-100)', () => {
    const el = render().nativeElement as HTMLElement;
    const chip = [...el.querySelectorAll('span')].find((s) =>
      s.textContent?.includes('hs177@onluyen.edu.vn'),
    ) as HTMLElement;
    expect(chip.className).toContain('bg-brand-strong');
    expect(chip.className).toContain('text-fg-brand-soft');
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
      fixture.nativeElement.querySelector('button[aria-label="Toàn màn hình"]') as HTMLButtonElement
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
    (el.querySelector('button[aria-label="Về danh sách đề"]') as HTMLButtonElement).click();
    expect(exits).toBe(1);
  });

  it('mobile (< sm): hàng 2 ẩn — header chỉ còn back + đồng hồ + Nộp bài (user 2026-11-23 16:42)', () => {
    const el = render().nativeElement as HTMLElement;
    const row2 = el.querySelector('header p:last-of-type') as HTMLElement;
    // jsdom không đánh giá media query — khóa bằng class responsive.
    expect(row2.className).toContain('hidden');
    expect(row2.className).toContain('sm:flex');
  });

  it('mobile (< sm): đồng hồ căn giữa header — absolute left-1/2 -translate-x-1/2, về static từ sm (user 2026-11-23 17:01)', () => {
    const el = render().nativeElement as HTMLElement;
    const timer = el.querySelector('[role="timer"]') as HTMLElement;
    // jsdom không đo được layout thật — khóa bằng class/cấu trúc căn giữa;
    // số đo tâm thật thuộc về verify browser.
    expect(timer.className).toContain('absolute');
    expect(timer.className).toContain('left-1/2');
    expect(timer.className).toContain('-translate-x-1/2');
    expect(timer.className).toContain('sm:static');
    expect(timer.className).toContain('sm:translate-x-0');
    // Hàng header phải là offset parent (relative) của đồng hồ.
    const row = el.querySelector('header > div') as HTMLElement;
    expect(row.className).toContain('relative');
  });
});

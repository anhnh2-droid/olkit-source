import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { findTest } from '../../../../../core/data/test-builder';
import { formatClock, formatWait } from '../../../../../shared/utils/countdown';
import { PlayerHeader } from './player-header';

const TITLE = findTest('TOANTHPT-1')!.title;
/** Hint đúng như `TestPlayer.submitHint` khi còn 5 phút mới được nộp. */
const LOCKED_HINT = `Chỉ nộp được sau 2/3 thời gian — còn ${formatWait(300)}`;

describe('PlayerHeader', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PlayerHeader],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(opts: { clock?: string; urgent?: boolean; submitHint?: string } = {}) {
    const fixture = TestBed.createComponent(PlayerHeader);
    fixture.componentRef.setInput('clock', opts.clock ?? formatClock(5397));
    fixture.componentRef.setInput('title', TITLE);
    if (opts.urgent !== undefined) fixture.componentRef.setInput('urgent', opts.urgent);
    if (opts.submitHint !== undefined) fixture.componentRef.setInput('submitHint', opts.submitHint);
    fixture.detectChanges();
    return fixture;
  }

  const submitButton = (el: HTMLElement) =>
    [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Nộp bài'),
    ) as HTMLButtonElement;

  it('đối chứng dương: đồng hồ, tên đề và nút Nộp bài', () => {
    const el = render().nativeElement as HTMLElement;
    const timer = el.querySelector('[role="timer"]');
    expect(timer?.textContent?.trim()).toBe('01:29:57');
    expect(timer?.getAttribute('aria-label')).toBe('Thời gian còn lại 01:29:57');
    const title = el.querySelector('p');
    expect(title?.textContent?.trim()).toBe(TITLE);
    expect(title?.getAttribute('title')).toBe(TITLE);
    expect(submitButton(el)).toBeTruthy();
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

  it('đồng hồ: thường màu cảnh báo, dưới 5 phút đổi màu nguy hiểm', () => {
    const iconOf = (el: HTMLElement) => el.querySelector('[role="timer"] ol-icon')!;
    const calm = iconOf(render().nativeElement);
    expect(calm.classList).toContain('text-fg-warning');
    expect(calm.classList).not.toContain('text-fg-danger');

    const urgent = iconOf(render({ clock: formatClock(299), urgent: true }).nativeElement);
    expect(urgent.classList).toContain('text-fg-danger');
    expect(urgent.classList).not.toContain('text-fg-warning');
  });

  it('tiến trình: "Đã làm X/Y câu" (hẹp: "X/Y"), thanh theo phần trăm, có tên đọc', () => {
    const fixture = render();
    fixture.componentRef.setInput('answered', 6);
    fixture.componentRef.setInput('total', 24);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Đã làm 6/24 câu');
    expect(el.textContent).toContain('6/24');
    const bar = el.querySelector('ol-progress') as HTMLElement;
    expect(bar.getAttribute('aria-label')).toBe('Đã làm 6/24 câu');
    expect(el.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('25');
  });

  it('đối chứng: chưa có câu nào thì 0% (không chia cho 0)', () => {
    const el = render().nativeElement as HTMLElement;
    expect(el.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('0');
  });

  it('← Thoát phát exit', () => {
    const fixture = render();
    let exits = 0;
    fixture.componentInstance.exit.subscribe(() => exits++);
    (
      fixture.nativeElement.querySelector('button[aria-label="Thoát bài làm"]') as HTMLButtonElement
    ).click();
    expect(exits).toBe(1);
  });
});

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlTooltipDirective } from './tooltip.directive';

@Component({
  imports: [OlTooltipDirective],
  template: `<button olTooltip="Một">1</button><button olTooltip="Hai">2</button>`,
})
class Host {}

describe('OlTooltip — lướt chuột qua nhiều phần tử', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const open = () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const [a, b] = [...f.nativeElement.querySelectorAll('button')] as HTMLElement[];
    const tips = () => [...document.querySelectorAll<HTMLElement>('[role="tooltip"]')];
    const texts = () => tips().map((t) => t.textContent!.trim());
    const fire = (el: HTMLElement, type: string) => el.dispatchEvent(new MouseEvent(type));
    return { a, b, tips, texts, fire };
  };

  it('sang phần tử kế: hiện ngay, thay cái cũ, không bao giờ có hai cái', () => {
    const { a, b, texts, fire } = open();
    fire(a, 'mouseenter');
    expect(texts()).toEqual([]);
    vi.advanceTimersByTime(150);
    expect(texts()).toEqual(['Một']);
    fire(a, 'mouseleave');
    fire(b, 'mouseenter');
    expect(texts()).toEqual(['Hai']);
    vi.advanceTimersByTime(1000);
    expect(texts()).toEqual(['Hai']);
  });

  it('nghỉ quá 400ms thì lại chờ như lần đầu', () => {
    const { a, b, texts, fire } = open();
    fire(a, 'mouseenter');
    vi.advanceTimersByTime(150);
    fire(a, 'mouseleave');
    vi.advanceTimersByTime(401);
    fire(b, 'mouseenter');
    expect(texts()).toEqual([]);
    vi.advanceTimersByTime(150);
    expect(texts()).toEqual(['Hai']);
  });

  it('rời đi rồi quay lại lúc đang mờ dần: giữ đúng tooltip đó, không tắt giữa chừng', () => {
    const { a, tips, fire } = open();
    fire(a, 'mouseenter');
    vi.advanceTimersByTime(150);
    const [tip] = tips();
    fire(a, 'mouseleave');
    expect(tip.classList).toContain('tooltip-leave');
    vi.advanceTimersByTime(50);
    fire(a, 'mouseenter');
    vi.advanceTimersByTime(1000);
    expect(tips()).toEqual([tip]);
    expect(tip.classList).not.toContain('tooltip-leave');
  });

  it('lướt nhanh qua (dưới 150ms) thì không hiện gì', () => {
    const { a, b, texts, fire } = open();
    for (const el of [a, b, a, b]) {
      fire(el, 'mouseenter');
      vi.advanceTimersByTime(60);
      fire(el, 'mouseleave');
    }
    vi.advanceTimersByTime(1000);
    expect(texts()).toEqual([]);
  });
});

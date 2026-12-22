import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlTooltipDirective } from './tooltip.directive';

@Component({
  imports: [OlTooltipDirective],
  template: `<button olTooltip="Chức năng">Mở</button>`,
})
class Host {}

describe('OlTooltipDirective — bấm thì ẩn', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const tip = () => document.querySelector('[role="tooltip"]');

  it('đang hiện thì ẩn, đang chờ hiện thì huỷ — không đè menu vừa mở', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const button = f.nativeElement.querySelector('button') as HTMLButtonElement;

    button.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(200);
    expect(tip()).not.toBeNull();
    button.click();
    vi.advanceTimersByTime(400);
    expect(tip()).toBeNull();

    button.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(50);
    button.click();
    vi.advanceTimersByTime(400);
    expect(tip()).toBeNull();
  });
});

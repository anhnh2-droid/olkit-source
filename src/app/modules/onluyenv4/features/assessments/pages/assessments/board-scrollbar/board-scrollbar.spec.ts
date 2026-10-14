import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BoardScrollbar } from './board-scrollbar';

function render(scrollLeft: number, scrollWidth: number, clientWidth: number) {
  const fixture = TestBed.createComponent(BoardScrollbar);
  fixture.componentRef.setInput('scrollLeft', scrollLeft);
  fixture.componentRef.setInput('scrollWidth', scrollWidth);
  fixture.componentRef.setInput('clientWidth', clientWidth);
  fixture.detectChanges();
  return { fixture, bar: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

const thumb = (el: HTMLElement) => el.querySelector('[aria-hidden] > div') as HTMLElement | null;

describe('BoardScrollbar', () => {
  it('dải không tràn → không vẽ thanh', () => {
    expect(thumb(render(0, 1000, 1000).el)).toBeNull();
  });

  it('dải tràn → luôn vẽ thanh, con trượt rộng theo tỉ lệ khung nhìn', () => {
    const t = thumb(render(0, 3000, 1000).el)!;
    expect(t).not.toBeNull();
    expect(parseFloat(t.style.width)).toBeCloseTo(100 / 3);
    expect(parseFloat(t.style.left)).toBe(0);
  });

  it('cuộn tới cuối → con trượt sát mép phải', () => {
    const t = thumb(render(2000, 3000, 1000).el)!;
    expect(parseFloat(t.style.left) + parseFloat(t.style.width)).toBeCloseTo(100);
  });

  it('bấm rãnh phát jump (trượt mượt); kéo con trượt phát seek (đi theo tay)', () => {
    const { fixture, bar, el } = render(0, 3000, 1000);
    const jumps: number[] = [];
    const seeks: number[] = [];
    bar.jump.subscribe((v) => jumps.push(v));
    bar.seek.subscribe((v) => seeks.push(v));
    const track = el.querySelector('[aria-hidden]') as HTMLElement;
    track.getBoundingClientRect = () => ({ left: 0, width: 300 }) as DOMRect;
    track.dispatchEvent(new PointerEvent('pointerdown', { clientX: 300, bubbles: true }));
    expect(jumps).toEqual([2000]);
    bar.onThumbDown(new PointerEvent('pointerdown', { clientX: 10 }));
    bar.onThumbMove(new PointerEvent('pointermove', { clientX: 110 }));
    expect(seeks.at(-1)).toBe(1000);
    fixture.destroy();
  });
});

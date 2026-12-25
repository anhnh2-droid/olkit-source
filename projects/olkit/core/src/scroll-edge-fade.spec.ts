import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { OlEdgeFade } from './scroll-edge-fade.directive';

@Component({
  imports: [OlEdgeFade],
  template: `<div olEdgeFade><span>a</span></div>`,
})
class Host {}

describe('olEdgeFade', () => {
  afterEach(() => TestBed.resetTestingModule());

  const setup = async (scrollWidth: number, clientWidth: number) => {
    const fixture = TestBed.createComponent(Host);
    const el = fixture.nativeElement.querySelector('div') as HTMLElement;
    let left = 0;
    // jsdom bỏ giá trị gradient có `calc()`; trình duyệt thật thì nhận.
    let mask = '';
    Object.defineProperty(el.style, 'maskImage', {
      get: () => mask,
      set: (value: string) => (mask = value),
    });
    Object.defineProperties(el, {
      scrollWidth: { get: () => scrollWidth },
      clientWidth: { get: () => clientWidth },
      scrollLeft: { get: () => left, set: (value: number) => (left = value) },
    });
    fixture.detectChanges();
    await fixture.whenStable();
    const scrollTo = (value: number) => {
      el.scrollLeft = value;
      el.dispatchEvent(new Event('scroll'));
    };
    return { el, scrollTo };
  };

  it('mờ đúng mép còn cuộn được', async () => {
    const { el, scrollTo } = await setup(500, 300);
    expect(el.style.maskImage).toContain('black 0px');
    expect(el.style.maskImage).toContain('calc(100% - 40px)');
    scrollTo(100);
    expect(el.style.maskImage).toContain('black 40px');
    expect(el.style.maskImage).toContain('calc(100% - 40px)');
    scrollTo(200);
    expect(el.style.maskImage).toContain('black 40px');
    expect(el.style.maskImage).toContain('calc(100% - 0px)');
  });

  it('không tràn thì không đụng gì', async () => {
    const { el } = await setup(300, 300);
    expect(el.style.maskImage).toBe('');
  });
});

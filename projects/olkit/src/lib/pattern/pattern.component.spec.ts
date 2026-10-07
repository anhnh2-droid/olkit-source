import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  OL_PATTERN_TYPES,
  OlPattern,
  type PatternFit,
  type PatternPosition,
  type PatternType,
} from './pattern.component';

@Component({
  standalone: true,
  imports: [OlPattern],
  template: `<ol-pattern
    [type]="type()"
    [fit]="fit()"
    [position]="position()"
    [opacity]="opacity()"
    class="text-white"
  />`,
})
class Host {
  readonly type = signal<PatternType>('lines');
  readonly fit = signal<PatternFit>('cover');
  readonly position = signal<PatternPosition>('absolute');
  readonly opacity = signal(1);
}

describe('OlPattern', () => {
  const mount = () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = () => fixture.nativeElement.querySelector('ol-pattern') as HTMLElement;
    return { fixture, host: fixture.componentInstance, el };
  };

  it('đối chứng dương: lớp trang trí phủ khối cha, ẩn khỏi trình đọc, không chặn bấm', () => {
    const { el } = mount();
    const cls = el().className;
    for (const c of [
      'ol-pattern',
      'ol-pattern--lines',
      'absolute',
      'inset-0',
      'pointer-events-none',
    ]) {
      expect(cls).toContain(c);
    }
    expect(el().getAttribute('aria-hidden')).toBe('true');
    expect(cls).toContain('text-white'); // class nơi dùng (màu) vẫn giữ
  });

  it('type / fit / position / opacity đổi class và style', () => {
    const { host, fixture, el } = mount();
    host.type.set('tech');
    host.fit.set('repeat');
    host.position.set('fixed');
    host.opacity.set(0.2);
    fixture.detectChanges();
    expect(el().className).toContain('ol-pattern--tech');
    expect(el().className).toContain('ol-pattern--fit-repeat');
    expect(el().className).toContain('fixed');
    expect(el().className).not.toContain('absolute');
    expect(el().style.opacity).toBe('0.2');
  });

  it('20 kiểu, không trùng — file SVG + luật CSS gác ở `npm run check:patterns`', () => {
    expect(OL_PATTERN_TYPES).toHaveLength(20);
    expect(new Set(OL_PATTERN_TYPES).size).toBe(20);
  });
});

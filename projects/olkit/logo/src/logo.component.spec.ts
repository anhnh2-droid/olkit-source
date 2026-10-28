import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OlLogo, type LogoTone, type LogoVariant } from './logo.component';

@Component({
  standalone: true,
  imports: [OlLogo],
  template: `<ol-logo [variant]="variant()" [tone]="tone()" [height]="height()" />
    <ol-logo variant="mark" tone="color" />`,
})
class Host {
  readonly variant = signal<LogoVariant>('full');
  readonly tone = signal<LogoTone>('auto');
  readonly height = signal(32);
}

/** `ol-logo` — Figma `Logo ol` (#6603:1269): dài/vuông × màu/trắng. */
describe('OlLogo', () => {
  const mount = () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const logos = () => [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('ol-logo'),
    ];
    const parts = (i = 0) =>
      [...logos()[i].querySelectorAll<HTMLElement>('[data-tone]')].map((p) => ({
        tone: p.getAttribute('data-tone'),
        cls: p.className,
        viewBox: p.querySelector('svg')!.getAttribute('viewBox'),
      }));
    return { fixture, host: fixture.componentInstance, logos, parts };
  };

  it('đối chứng dương: tên đọc + role img, svg ẩn khỏi trình đọc', () => {
    const { logos } = mount();
    expect(logos()[0].getAttribute('role')).toBe('img');
    expect(logos()[0].getAttribute('aria-label')).toBe('Ôn Luyện');
    expect(logos()[0].querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('auto: vẽ cả hai bản — màu ẩn trong .dark, trắng chỉ hiện trong .dark', () => {
    const { parts } = mount();
    const [color, white] = parts();
    expect(color.tone).toBe('color');
    expect(color.cls).toContain('dark:hidden');
    expect(white.tone).toBe('white');
    expect(white.cls).toContain('hidden');
    expect(white.cls).toContain('dark:block');
  });

  it('color / white: chỉ một bản, không class ẩn hiện theo chế độ', () => {
    const { host, fixture, parts } = mount();
    host.tone.set('white');
    fixture.detectChanges();
    expect(parts().map((p) => p.tone)).toEqual(['white']);
    expect(parts()[0].cls).not.toContain('dark:');
  });

  it('variant: dài 1000×195 (bản màu), vuông 200×200', () => {
    const { host, fixture, parts } = mount();
    expect(parts()[0].viewBox).toBe('0 0 1000 195');
    host.variant.set('mark');
    fixture.detectChanges();
    expect(parts().map((p) => p.viewBox)).toEqual(['0 0 200 200', '0 0 200 200']);
  });

  it('height đặt chiều cao host theo px', () => {
    const { host, fixture, logos } = mount();
    expect(logos()[0].style.height).toBe('32px');
    host.height.set(48);
    fixture.detectChanges();
    expect(logos()[0].style.height).toBe('48px');
  });

  it('id gradient riêng từng lần vẽ — bản ẩn không cướp gradient của bản đang hiện', () => {
    const { logos } = mount();
    const ids = logos()
      .flatMap((l) => [...l.querySelectorAll('linearGradient')])
      .map((g) => g.id);
    expect(ids.length).toBeGreaterThanOrEqual(2);
    expect(new Set(ids).size).toBe(ids.length);
    // fill trỏ đúng gradient trong CÙNG svg
    for (const svg of logos().flatMap((l) => [...l.querySelectorAll('svg')])) {
      const ref = svg.innerHTML.match(/url\(#([^)]+)\)/)?.[1];
      if (ref) expect(svg.querySelector(`[id="${ref}"]`)).toBeTruthy();
    }
    expect(document.body.innerHTML).not.toContain('__ID__');
  });

  it('không còn nền xám / khung nét đứt của frame Figma', () => {
    const { logos } = mount();
    const html = logos()[0].innerHTML.toUpperCase();
    expect(html).not.toContain('#F0F0F0');
    expect(html).not.toContain('#9747FF');
  });
});

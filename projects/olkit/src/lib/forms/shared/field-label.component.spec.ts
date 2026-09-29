import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlFieldLabel } from './field-label.component';
import { FIELD_LABEL_GAP } from './field-tokens';

@Component({
  standalone: true,
  imports: [OlFieldLabel],
  template: `
    <ol-field-label
      text="Họ tên"
      [forId]="forId()"
      [labelId]="labelId()"
      [required]="required()"
      [helpIcon]="helpIcon()"
      [helpTooltip]="helpTooltip()"
      [flush]="flush()"
    />
  `,
})
class Host {
  forId = signal('');
  labelId = signal('');
  required = signal(false);
  helpIcon = signal(false);
  helpTooltip = signal('');
  flush = signal(false);
}

describe('OlFieldLabel', () => {
  let host: Host;
  let el: HTMLElement;

  const render = async () => {
    TestBed.tick();
    await Promise.resolve();
  };
  const label = () => el.querySelector('label') as HTMLLabelElement;
  const row = () => el.querySelector('ol-field-label > div') as HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    el = fixture.nativeElement;
    await render();
  });

  it('hiện chữ nhãn, không có for/id khi không truyền', () => {
    expect(label().textContent?.trim()).toBe('Họ tên');
    expect(label().hasAttribute('for')).toBe(false);
    expect(label().hasAttribute('id')).toBe(false);
  });

  it('nối for và id', async () => {
    host.forId.set('o-ho-ten');
    host.labelId.set('nhan-ho-ten');
    await render();
    expect(label().getAttribute('for')).toBe('o-ho-ten');
    expect(label().id).toBe('nhan-ho-ten');
  });

  it('dấu * chỉ hiện khi required', async () => {
    expect(label().textContent).not.toContain('*');
    host.required.set(true);
    await render();
    expect(label().textContent).toContain('*');
  });

  it('icon trợ giúp có tooltip mặc định và tuỳ chỉnh', async () => {
    expect(el.querySelector('ol-icon')).toBeNull();
    host.helpIcon.set(true);
    await render();
    const help = el.querySelector('span[title]') as HTMLElement;
    expect(help.querySelector('ol-icon')).not.toBeNull();
    expect(help.title).toBe('Trợ giúp');
    host.helpTooltip.set('Ghi đủ họ và tên');
    await render();
    expect(help.title).toBe('Ghi đủ họ và tên');
  });

  it('flush bỏ lề dưới của hàng nhãn', async () => {
    const gap = FIELD_LABEL_GAP.split(' ');
    expect(gap.every((c) => row().classList.contains(c))).toBe(true);
    host.flush.set(true);
    await render();
    expect(gap.some((c) => row().classList.contains(c))).toBe(false);
  });
});

import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlButton, type OlButtonAlign } from './button.component';

@Component({
  imports: [OlButton],
  template: `
    <form (submit)="submitted($event)">
      <div (click)="bubbled()">
        <ol-button
          type="submit"
          size="sm"
          color="secondary"
          [align]="align()"
          [active]="active()"
          [dashed]="dashed()"
          [disabled]="disabled()"
          [disabledReason]="reason()"
          (btnClick)="clicked()"
          >Cấp 3</ol-button
        >
      </div>
    </form>
  `,
})
class Host {
  readonly align = signal<OlButtonAlign>('center');
  readonly active = signal(false);
  readonly dashed = signal(false);
  readonly disabled = signal(false);
  readonly reason = signal('');
  readonly clicked = vi.fn();
  readonly bubbled = vi.fn();
  readonly submitted = vi.fn((event: Event) => event.preventDefault());
}

describe('OlButton — dạng dòng, đang bật, viền đứt, lý do khóa', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const button = () => fixture.nativeElement.querySelector('button') as HTMLButtonElement;
  const classes = () => [...button().classList];

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => fixture.destroy());

  it('`align="start"`: chữ canh trái, xuống dòng được, cao theo chữ', () => {
    expect(classes()).toEqual(expect.arrayContaining(['h-9', 'whitespace-nowrap']));
    host.align.set('start');
    fixture.detectChanges();
    expect(classes()).toEqual(
      expect.arrayContaining(['min-h-9', 'text-start', 'whitespace-normal', 'justify-start!']),
    );
    // `h-*` bị isolation.css ghim cứng nên không được có, không thì chữ hai dòng tràn ra ngoài.
    expect(classes().filter((c) => /^h-\d/.test(c))).toEqual([]);
    expect(classes()).not.toContain('whitespace-nowrap');
  });

  it('`active` thay màu của `color` và bỏ viền đứt', () => {
    host.dashed.set(true);
    fixture.detectChanges();
    expect(classes()).toEqual(expect.arrayContaining(['border-dashed!', 'bg-transparent']));

    host.active.set(true);
    fixture.detectChanges();
    expect(classes()).toEqual(expect.arrayContaining(['bg-brand-soft', 'text-fg-brand-strong']));
    expect(classes()).not.toContain('border-dashed!');
    expect(classes()).not.toContain('bg-transparent');
  });

  it('khóa có lý do: vẫn nhận chuột và Tab, bấm không chạy, không gửi form, không nổi lên cha', () => {
    host.disabled.set(true);
    host.reason.set('Chưa có quyền');
    fixture.detectChanges();
    expect(button().disabled).toBe(false);
    expect(button().getAttribute('aria-disabled')).toBe('true');
    expect(classes()).not.toContain('pointer-events-none');

    button().click();
    expect(host.clicked).not.toHaveBeenCalled();
    expect(host.bubbled).not.toHaveBeenCalled();
    expect(host.submitted).not.toHaveBeenCalled();
  });

  it('khóa không lý do: `disabled` thật như cũ', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    expect(button().disabled).toBe(true);
    expect(button().hasAttribute('aria-disabled')).toBe(false);
  });

  it('có lý do mà không khóa thì bấm được như thường', () => {
    host.reason.set('Chưa có quyền');
    fixture.detectChanges();
    expect(button().hasAttribute('aria-disabled')).toBe(false);
    button().click();
    expect(host.clicked).toHaveBeenCalledTimes(1);
  });
});

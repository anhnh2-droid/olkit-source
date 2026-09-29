import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlFieldFrame } from './field-frame.component';
import type { FieldState, FloatingVariant } from './field-tokens';

@Component({
  standalone: true,
  imports: [OlFieldFrame],
  template: `
    <ol-field-frame
      [enabled]="enabled()"
      label="Email"
      forId="ô-email"
      labelId="nhãn-email"
      [variant]="variant()"
      [state]="state()"
      [disabled]="disabled()"
      [required]="required()"
      [hasValue]="hasValue()"
      [open]="open()"
    >
      <div class="ol-field-box"><input id="ô-email" placeholder="ten@truong.vn" /></div>
    </ol-field-frame>
    <button id="ngoài">ngoài</button>
  `,
})
class Host {
  enabled = signal(true);
  variant = signal<FloatingVariant>('outlined');
  state = signal<FieldState>('default');
  disabled = signal(false);
  required = signal(false);
  hasValue = signal(false);
  open = signal(false);
}

describe('OlFieldFrame', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  const mount = async () => {
    const f = TestBed.createComponent(Host);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    return {
      host: f.componentInstance,
      stable: () => f.whenStable(),
      shell: () => el.querySelector('ol-field-frame > div') as HTMLElement,
      label: () => el.querySelector('ol-field-frame label') as HTMLLabelElement | null,
      input: () => el.querySelector('input') as HTMLInputElement,
      outside: () => el.querySelector('#ngoài') as HTMLButtonElement,
    };
  };

  it('đối chứng: tắt thì trong suốt — không nhãn, không đè class', async () => {
    const t = await mount();
    t.host.enabled.set(false);
    await t.stable();
    expect(t.label()).toBeNull();
    expect(t.shell().className).toBe('');
    expect(t.shell().hasAttribute('data-floated')).toBe(false);
  });

  it('bật: nhãn nối for + id, không nổi khi trống; placeholder bị ẩn', async () => {
    const t = await mount();
    expect(t.label()!.getAttribute('for')).toBe('ô-email');
    expect(t.label()!.id).toBe('nhãn-email');
    expect(t.shell().hasAttribute('data-floated')).toBe(false);
    expect(t.shell().classList).toContain('[&_input]:placeholder:text-transparent');
  });

  it('nổi khi focus vào ô, hạ khi focus ra ngoài khung', async () => {
    const t = await mount();
    t.input().dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await t.stable();
    expect(t.shell().hasAttribute('data-floated')).toBe(true);
    expect(t.shell().classList).not.toContain('[&_input]:placeholder:text-transparent');
    t.input().dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: t.outside() }),
    );
    await t.stable();
    expect(t.shell().hasAttribute('data-floated')).toBe(false);
  });

  it('focus chuyển giữa hai phần tử TRONG khung thì vẫn nổi', async () => {
    const t = await mount();
    t.input().dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    t.input().dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: t.input() }),
    );
    await t.stable();
    expect(t.shell().hasAttribute('data-floated')).toBe(true);
  });

  it('nổi khi có giá trị hoặc bảng chọn đang mở', async () => {
    const t = await mount();
    t.host.hasValue.set(true);
    await t.stable();
    expect(t.shell().hasAttribute('data-floated')).toBe(true);
    t.host.hasValue.set(false);
    t.host.open.set(true);
    await t.stable();
    expect(t.shell().hasAttribute('data-floated')).toBe(true);
  });

  it('outlined nổi: nhãn ở top -10px, có nền cắt viền', async () => {
    const t = await mount();
    t.host.hasValue.set(true);
    await t.stable();
    expect(t.label()!.style.top).toBe('-10px');
    // Nửa trên theo nền trang (--ol-field-surface), nửa dưới theo nền khung.
    expect(t.label()!.style.background).toContain('--ol-field-surface');
    expect(t.label()!.style.background).toContain('50%');
  });

  it('nền cắt viền chừa 4px hai bên chữ; chữ nhãn vẫn thẳng mép chữ trong ô', async () => {
    const t = await mount();
    t.host.hasValue.set(true);
    await t.stable();
    expect(t.label()!.classList).toContain('px-1');
    // base: đệm 12 + viền 1 − px-1 4 = 9 → CHỮ bắt đầu ở 13px, như chữ trong ô.
    expect(t.label()!.style.left).toBe('9px');
    // Filled không có viền hai bên: đệm 12 − 4 = 8.
    t.host.variant.set('filled');
    await t.stable();
    expect(t.label()!.style.left).toBe('8px');
  });

  it('filled / standard nổi: nhãn ở hàng trên (top 0), khung chừa pt-5, gạch chân 2px', async () => {
    const t = await mount();
    for (const v of ['filled', 'standard'] as FloatingVariant[]) {
      t.host.variant.set(v);
      t.host.hasValue.set(true);
      await t.stable();
      expect(t.label()!.style.top).toBe('0px');
      expect(t.shell().classList).toContain('pt-5');
      expect(t.shell().classList).toContain('[&_.ol-field-box]:border-b-2!');
      expect(t.label()!.style.background).toBe('');
    }
  });

  it('filled: nền theo trạng thái, phủ hàng nhãn khi nổi và chỉ khung nhập khi yên', async () => {
    const t = await mount();
    t.host.variant.set('filled');
    t.host.state.set('error');
    await t.stable();
    expect(t.shell().classList).toContain('[&_.ol-field-box]:bg-danger-soft!');
    t.host.hasValue.set(true);
    await t.stable();
    expect(t.shell().classList).toContain('bg-danger-soft');
    expect(t.shell().classList).toContain('[&_.ol-field-box]:bg-transparent!');
  });

  it('màu nhãn: lỗi / thành công / khoá thắng màu focus', async () => {
    const t = await mount();
    const color = () =>
      [...t.label()!.classList].find((c) => c.startsWith('text-') && c !== 'text-sm')!;
    expect(color()).toBe('text-body-subtle');
    t.input().dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await t.stable();
    expect(color()).toBe('text-fg-brand');
    t.host.state.set('error');
    await t.stable();
    expect(color()).toBe('text-fg-danger');
    t.host.state.set('success');
    await t.stable();
    expect(color()).toBe('text-fg-success');
    t.host.disabled.set(true);
    await t.stable();
    expect(color()).toBe('text-fg-disabled');
  });

  it('bắt buộc: nhãn có dấu *', async () => {
    const t = await mount();
    t.host.required.set(true);
    await t.stable();
    expect(t.label()!.textContent).toContain('*');
  });

  /** Trình duyệt tự điền không bắn `input` — khung bắt qua animationstart. */
  it('autofill: animationstart ol-field-autofill → nổi; người dùng gõ → theo hasValue', async () => {
    const t = await mount();
    const ev = new Event('animationstart', { bubbles: true }) as Event & { animationName: string };
    Object.defineProperty(ev, 'animationName', { value: 'ol-field-autofill' });
    t.input().dispatchEvent(ev);
    await t.stable();
    expect(t.shell().hasAttribute('data-floated')).toBe(true);
    t.input().dispatchEvent(new Event('input', { bubbles: true }));
    await t.stable();
    expect(t.shell().hasAttribute('data-floated')).toBe(false);
  });

  it('animation khác (không phải autofill) không làm nhãn nổi', async () => {
    const t = await mount();
    const ev = new Event('animationstart', { bubbles: true }) as Event & { animationName: string };
    Object.defineProperty(ev, 'animationName', { value: 'fade-in' });
    t.input().dispatchEvent(ev);
    await t.stable();
    expect(t.shell().hasAttribute('data-floated')).toBe(false);
  });
});

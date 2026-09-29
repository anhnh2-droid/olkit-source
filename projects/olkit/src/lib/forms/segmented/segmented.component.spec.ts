import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlSegmented, SegmentedOption } from './segmented.component';

const OPTIONS: SegmentedOption[] = [
  { value: 'off', label: 'Bật tắt' },
  { value: 'a', label: 'Chế độ A' },
  { value: 'x', label: 'Khoá', disabled: true },
  { value: 'b', label: 'Chế độ B' },
];

@Component({
  standalone: true,
  imports: [OlSegmented],
  template: `<ol-segmented
    [options]="options"
    [(value)]="value"
    [fullWidth]="full()"
    ariaLabel="Chế độ"
  />`,
})
class Host {
  options = OPTIONS;
  value = signal<string | number | null>('off');
  full = signal(false);
}

@Component({
  standalone: true,
  imports: [OlSegmented, ReactiveFormsModule],
  template: `<ol-segmented [options]="options" [formControl]="ctrl" />`,
})
class FormHost {
  options = OPTIONS;
  ctrl = new FormControl<string | number | null>('a');
}

describe('OlSegmented', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  const mount = async <T>(host: new () => T) => {
    const fixture = TestBed.createComponent(host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const radios = () => [...el.querySelectorAll<HTMLButtonElement>('[role=radio]')];
    const key = async (i: number, k: string) => {
      radios()[i].dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      await fixture.whenStable();
    };
    return { fixture, el, radios, key, host: fixture.componentInstance };
  };

  it('đối chứng: vẽ đủ mục, nhóm là radiogroup có tên', async () => {
    const { el, radios } = await mount(Host);
    expect(radios().map((r) => r.textContent!.trim())).toEqual([
      'Bật tắt',
      'Chế độ A',
      'Khoá',
      'Chế độ B',
    ]);
    expect(el.querySelector('[role=radiogroup]')!.getAttribute('aria-label')).toBe('Chế độ');
  });

  it('mục đang chọn: aria-checked, nền trắng nổi; mục khác không', async () => {
    const { radios } = await mount(Host);
    expect(radios()[0].getAttribute('aria-checked')).toBe('true');
    expect(radios()[0].classList).toContain('bg-neutral-primary');
    expect(radios()[1].getAttribute('aria-checked')).toBe('false');
    expect(radios()[1].classList).not.toContain('bg-neutral-primary');
  });

  it('bấm đổi giá trị qua [(value)]', async () => {
    const { radios, host, fixture } = await mount(Host);
    radios()[3].click();
    await fixture.whenStable();
    expect(host.value()).toBe('b');
    expect(radios()[3].getAttribute('aria-checked')).toBe('true');
  });

  it('mục disabled không chọn được', async () => {
    const { radios, host } = await mount(Host);
    expect(radios()[2].disabled).toBe(true);
    radios()[2].click();
    expect(host.value()).toBe('off');
  });

  it('chỉ mục đang chọn nằm trong thứ tự Tab', async () => {
    const { radios } = await mount(Host);
    expect(radios().map((r) => r.tabIndex)).toEqual([0, -1, -1, -1]);
  });

  it('mũi tên phải chọn mục kế, nhảy qua mục disabled, vòng về đầu', async () => {
    const { host, key } = await mount(Host);
    await key(0, 'ArrowRight');
    expect(host.value()).toBe('a');
    await key(1, 'ArrowRight');
    expect(host.value()).toBe('b');
    await key(3, 'ArrowRight');
    expect(host.value()).toBe('off');
  });

  it('mũi tên trái từ đầu vòng về cuối; End/Home', async () => {
    const { host, key } = await mount(Host);
    await key(0, 'ArrowLeft');
    expect(host.value()).toBe('b');
    await key(3, 'Home');
    expect(host.value()).toBe('off');
    await key(0, 'End');
    expect(host.value()).toBe('b');
  });

  it('fullWidth: các mục chia đều', async () => {
    const { radios, host, fixture } = await mount(Host);
    host.full.set(true);
    await fixture.whenStable();
    expect(radios().every((r) => r.classList.contains('flex-1'))).toBe(true);
  });

  it('Reactive Forms: nhận giá trị, ghi ngược, disable cả nhóm', async () => {
    const { radios, host, fixture } = await mount(FormHost);
    expect(radios()[1].getAttribute('aria-checked')).toBe('true');
    radios()[0].click();
    expect(host.ctrl.value).toBe('off');
    host.ctrl.disable();
    await fixture.whenStable();
    expect(radios().every((r) => r.disabled)).toBe(true);
  });

  describe('color — màu mục đang chọn', () => {
    @Component({
      standalone: true,
      imports: [OlSegmented],
      template: `<ol-segmented [options]="options" [(value)]="value" />`,
    })
    class ColorHost {
      options: SegmentedOption[] = [
        { value: 'pass', label: 'Đạt', color: 'success' },
        { value: 'fail', label: 'Chưa đạt', color: 'danger' },
        { value: 'none', label: 'Chưa chấm' },
      ];
      value = signal<string | number | null>('none');
    }

    const mountColor = async () => {
      const fixture = TestBed.createComponent(ColorHost);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const radios = () => [...el.querySelectorAll<HTMLButtonElement>('[role=radio]')];
      return { fixture, host: fixture.componentInstance, radios };
    };

    it('đối chứng: mục không có color chọn thì nền trắng như mặc định', async () => {
      const { radios } = await mountColor();
      expect(radios()[2].classList).toContain('bg-neutral-primary');
      expect(radios()[2].classList).not.toContain('ring-1');
    });

    it('mục có color: chỉ tô màu KHI đang chọn; chọn thì nền soft + chữ strong + viền cùng tông', async () => {
      const { radios, host, fixture } = await mountColor();
      // Chưa chọn: không mang màu.
      expect(radios()[0].classList).not.toContain('bg-success-soft');
      host.value.set('pass');
      await fixture.whenStable();
      expect([...radios()[0].classList]).toEqual(
        expect.arrayContaining([
          'bg-success-soft',
          'text-fg-success-strong',
          'ring-success-subtle',
        ]),
      );
      host.value.set('fail');
      await fixture.whenStable();
      expect([...radios()[1].classList]).toEqual(
        expect.arrayContaining(['bg-danger-soft', 'text-fg-danger-strong', 'ring-danger-subtle']),
      );
      expect(radios()[0].classList).not.toContain('bg-success-soft');
    });
  });
});

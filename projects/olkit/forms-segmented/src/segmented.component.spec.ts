import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlSegmented, SegmentedOption, type SegmentedVariant } from './segmented.component';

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

@Component({
  standalone: true,
  imports: [OlSegmented],
  template: `<ol-segmented
    [options]="options"
    value="off"
    [variant]="variant()"
    [trackClass]="trackClass()"
  />`,
})
class ColorHost {
  options = OPTIONS;
  variant = signal<SegmentedVariant>('default');
  trackClass = signal('');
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
    expect(radios()[0].classList).toContain('bg-neutral-primary-strong');
    expect(radios()[1].getAttribute('aria-checked')).toBe('false');
    expect(radios()[1].classList).not.toContain('bg-neutral-primary-strong');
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
      expect(radios()[2].classList).toContain('bg-neutral-primary-strong');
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

  describe('variant / trackClass — màu khung theo nền', () => {
    const parts = (el: HTMLElement) => {
      const radios = [...el.querySelectorAll<HTMLElement>('[role=radio]')];
      return {
        track: el.querySelector('[role=radiogroup]') as HTMLElement,
        checked: radios.find((r) => r.getAttribute('aria-checked') === 'true')!,
        idle: radios.find(
          (r) => r.getAttribute('aria-checked') === 'false' && !r.hasAttribute('disabled'),
        )!,
      };
    };
    const mountColor = async (variant: SegmentedVariant, trackClass = '') => {
      const { fixture, el } = await mount(ColorHost);
      fixture.componentInstance.variant.set(variant);
      fixture.componentInstance.trackClass.set(trackClass);
      await fixture.whenStable();
      return parts(el);
    };

    it('đối chứng dương: mặc định rãnh xám, chữ mục chưa chọn text-body', async () => {
      const { track, idle } = await mountColor('default');
      expect(track.className).toContain('bg-neutral-tertiary');
      expect(idle.className).toContain('text-body');
    });

    it('inverse: rãnh trắng 15% lộ nền; mục chọn nền trắng + chữ brand-900 ghim; mục khác chữ trắng', async () => {
      const { track, checked, idle } = await mountColor('inverse');
      expect(track.className).toContain('bg-white/15');
      expect(track.className).not.toContain('bg-neutral-tertiary');
      expect(checked.className).toContain('bg-white');
      expect(checked.className).toContain('text-[var(--color-brand-900');
      expect(idle.className).toContain('text-white/85');
      expect(idle.className).not.toContain('text-body');
    });

    it('trackClass thay nền khung của variant, mục chọn giữ nguyên', async () => {
      const { track, checked } = await mountColor('inverse', 'bg-brand');
      expect(track.className).toContain('bg-brand');
      expect(track.className).not.toContain('bg-white/15');
      expect(checked.className).toContain('bg-white');
    });
  });
});

describe('OlSegmented equalWidth', () => {
  it('các mục rộng bằng nhau; mặc định rộng theo chữ', () => {
    const fixture = TestBed.createComponent(OlSegmented);
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.detectChanges();
    const track = () =>
      (fixture.nativeElement as HTMLElement).querySelector('[role=radiogroup]')!.classList;
    expect(track()).not.toContain('auto-cols-fr');
    fixture.componentRef.setInput('equalWidth', true);
    fixture.detectChanges();
    expect(track()).toContain('auto-cols-fr');
  });
});

describe('OlSegmented — chỉ icon', () => {
  it('nhãn vào `sr-only`; mục không icon vẫn hiện chữ', () => {
    const fixture = TestBed.createComponent(OlSegmented);
    fixture.componentRef.setInput('options', [
      { value: 'a', label: 'Sáng', icon: 'check' },
      { value: 'b', label: 'Tối' },
    ]);
    fixture.componentRef.setInput('iconOnly', true);
    fixture.detectChanges();
    const labels = [...fixture.nativeElement.querySelectorAll('[role=radio] > span')].filter(
      (s: Element) => /Sáng|Tối/.test(s.textContent ?? ''),
    ) as HTMLElement[];
    expect(labels.map((l) => l.className)).toEqual(['sr-only', 'truncate']);
  });
});

describe('OlSegmented — mục chọn nằm trong khung', () => {
  it('rãnh tràn: cuộn mục đang chọn vào giữa, không gọi scrollIntoView (kéo cả trang)', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const track = f.nativeElement.querySelector('[role=radiogroup]') as HTMLElement;
    const items = [...track.querySelectorAll<HTMLElement>('[role=radio]')];
    Object.defineProperties(track, {
      scrollWidth: { value: 400 },
      clientWidth: { value: 200 },
    });
    items.forEach((el, i) => {
      Object.defineProperty(el, 'offsetWidth', { value: 100 });
      el.getBoundingClientRect = () => ({ left: i * 100 - track.scrollLeft }) as DOMRect;
    });
    f.componentInstance.value.set('b');
    f.detectChanges();
    await f.whenStable();
    expect(track.scrollLeft).toBe(250);
  });
});

import { Component, provideZonelessChangeDetection, signal, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { OlInput } from '../input/input.component';
import { OlTextarea } from '../textarea/textarea.component';
import { OlTagInput } from '../tag-input/tag-input.component';
import { OlSelect } from '../select/select.component';
import { OlAutocomplete } from '../autocomplete/autocomplete.component';
import { OlTimepicker } from '../timepicker/timepicker.component';
import { OlDatepicker } from '../../datepicker/datepicker.component';
import { OlDateRangePicker } from '../../datepicker/date-range-picker.component';

/**
 * Tám host dùng chung `ol-field-frame`. Mỗi host kiểm cùng ba điều:
 *   1. tắt `floatingLabel` → nhãn TRÊN ĐẦU như cũ, không nhãn nổi (đối chứng);
 *   2. bật → nhãn nằm trong khung, không còn nhãn trên đầu;
 *   3. có giá trị → nhãn nổi (`data-floated`); trống → nằm yên.
 */
const OPTS = [
  { value: 'a', label: 'Lớp 10A1' },
  { value: 'b', label: 'Lớp 10A2' },
];

@Component({
  standalone: true,
  imports: [
    OlInput,
    OlTextarea,
    OlTagInput,
    OlSelect,
    OlAutocomplete,
    OlTimepicker,
    OlDatepicker,
    OlDateRangePicker,
  ],
  template: `
    @switch (kind()) {
      @case ('input') {
        <ol-input label="Nhãn" [floatingLabel]="on()" [value]="$any(val())" type="number" />
      }
      @case ('textarea') {
        <ol-textarea label="Nhãn" [floatingLabel]="on()" [value]="$any(val())" />
      }
      @case ('tag-input') {
        <ol-tag-input label="Nhãn" [floatingLabel]="on()" [tags]="$any(val())" />
      }
      @case ('select') {
        <ol-select label="Nhãn" [options]="opts" [floatingLabel]="on()" [value]="val()" />
      }
      @case ('select-multi') {
        <ol-select
          label="Nhãn"
          [multiple]="true"
          [options]="opts"
          [floatingLabel]="on()"
          [value]="val()"
        />
      }
      @case ('autocomplete') {
        <ol-autocomplete label="Nhãn" [options]="opts" [floatingLabel]="on()" [value]="val()" />
      }
      @case ('timepicker') {
        <ol-timepicker label="Nhãn" [floatingLabel]="on()" [value]="$any(val())" />
      }
      @case ('datepicker') {
        <ol-datepicker label="Nhãn" [floatingLabel]="on()" [value]="$any(val())" />
      }
      @case ('range-joined') {
        <ol-date-range-picker
          label="Nhãn"
          variant="joined"
          [floatingLabel]="on()"
          [value]="$any(val())"
        />
      }
      @case ('range-dual') {
        <ol-date-range-picker
          fromLabel="Nhãn"
          toLabel="Đến"
          variant="dual-inputs"
          [floatingLabel]="on()"
          [value]="$any(val())"
        />
      }
    }
  `,
})
class Host {
  kind = signal('input');
  on = signal(false);
  val = signal<unknown>(null);
  opts = OPTS;
}

const DAY = new Date(2026, 8, 28);
// [host, giá trị rỗng, giá trị có]
const CASES: [string, unknown, unknown][] = [
  ['input', '', 0], // 0 là CÓ giá trị — bản ol-floating-label cũ coi 0 là rỗng
  ['textarea', '', 'Nhận xét'],
  ['tag-input', [], ['Toán']],
  ['select', null, 'a'],
  ['select-multi', [], ['a', 'b']],
  ['autocomplete', null, 'a'],
  ['timepicker', '', '08:30'],
  ['datepicker', null, DAY],
  ['range-joined', null, [DAY, DAY]],
  ['range-dual', null, [DAY, DAY]],
];

describe('Nhãn nổi — 8 host dùng chung ol-field-frame', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  const mount = async (kind: string, on: boolean, val: unknown) => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.kind.set(kind);
    f.componentInstance.on.set(on);
    f.componentInstance.val.set(val);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const floatLabels = [...el.querySelectorAll('ol-field-frame label')];
    const allLabels = [...el.querySelectorAll('label')].filter((l) =>
      l.textContent!.includes('Nhãn'),
    );
    const topLabels = allLabels.filter((l) => !l.closest('ol-field-frame'));
    const shell = el.querySelector('ol-field-frame > div') as HTMLElement | null;
    return { el, floatLabels, topLabels, floated: !!shell?.hasAttribute('data-floated'), shell };
  };

  for (const [kind, empty, filled] of CASES) {
    describe(kind, () => {
      it('đối chứng: tắt → nhãn trên đầu như cũ, không nhãn nổi', async () => {
        const t = await mount(kind, false, empty);
        expect(t.topLabels.length).toBeGreaterThan(0);
        expect(t.floatLabels).toHaveLength(0);
      });

      it('bật + trống → nhãn nằm trong khung, không còn nhãn trên đầu, chưa nổi', async () => {
        const t = await mount(kind, true, empty);
        expect(t.floatLabels.map((l) => l.textContent!.trim())).toContain('Nhãn');
        expect(t.topLabels).toHaveLength(0);
        expect(t.floated).toBe(false);
      });

      it('bật + có giá trị → nhãn nổi', async () => {
        const t = await mount(kind, true, filled);
        expect(t.floated).toBe(true);
      });

      it('mọi ô có class ol-field-box để khung đè kiểu', async () => {
        const t = await mount(kind, true, empty);
        expect(t.el.querySelector('ol-field-frame .ol-field-box')).not.toBeNull();
      });
    });
  }

  it('select / timepicker: nhãn nổi mang id để combobox nối aria-labelledby', async () => {
    for (const kind of ['select', 'timepicker']) {
      const t = await mount(kind, true, null);
      const label = t.floatLabels[0];
      const combo = t.el.querySelector('[role=combobox]')!;
      expect(label.id).toBeTruthy();
      expect(combo.getAttribute('aria-labelledby')).toBe(label.id);
    }
  });

  it('khoảng ngày 2 ô: mỗi ô một nhãn nối for với id của ô', async () => {
    const t = await mount('range-dual', true, null);
    expect(t.floatLabels).toHaveLength(2);
    for (const label of t.floatLabels) {
      // jsdom không có CSS.escape — tra thẳng theo id.
      const target = document.getElementById(label.getAttribute('for')!);
      expect(target?.tagName).toBe('INPUT');
    }
  });

  describe('Reactive Forms', () => {
    @Component({
      standalone: true,
      imports: [OlInput, ReactiveFormsModule],
      template: `<ol-input label="Email" [floatingLabel]="true" [formControl]="ctrl" />`,
    })
    class FormHost {
      ctrl = new FormControl('');
    }

    it('setValue từ code → nổi; reset() → hạ; disable() → màu khoá', async () => {
      const f = TestBed.createComponent(FormHost);
      await f.whenStable();
      const el = f.nativeElement as HTMLElement;
      const shell = () => el.querySelector('ol-field-frame > div')!;
      const label = () => el.querySelector('ol-field-frame label')!;
      expect(shell().hasAttribute('data-floated')).toBe(false);
      f.componentInstance.ctrl.setValue('a@b.vn');
      await f.whenStable();
      expect(shell().hasAttribute('data-floated')).toBe(true);
      f.componentInstance.ctrl.reset();
      await f.whenStable();
      expect(shell().hasAttribute('data-floated')).toBe(false);
      f.componentInstance.ctrl.disable();
      await f.whenStable();
      expect(label().classList).toContain('text-fg-disabled');
      expect((el.querySelector('input') as HTMLInputElement).disabled).toBe(true);
    });
  });
});

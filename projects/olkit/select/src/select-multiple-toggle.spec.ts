import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlSelect, SelectOption } from './select.component';
import {
  clearOverlayContainer,
  queryAllOverlay,
  queryOverlay,
} from '../../core/src/testing/overlay-query';

/**
 * Công tắc "Chọn nhiều" trong Ô (`multipleToggle`) — plan 001.
 *
 * Công tắc nằm trong trigger, ngay trước ô xoá / chevron, không có nhãn chữ:
 *   · bật: `v` → `[v]`, trống → `[]`
 *   · tắt: giữ mục ĐẦU, trống → `null`
 *   · bấm công tắc KHÔNG mở/đóng panel; lần chọn kế tiếp đóng/không theo `multiple()`.
 */
@Component({
  standalone: true,
  imports: [OlSelect, ReactiveFormsModule],
  template: `
    <ol-select
      [options]="opts"
      [formControl]="ctrl"
      [searchable]="false"
      [readonly]="ro()"
      [multipleToggle]="toggleOn()"
      [(multiple)]="multi"
      (multipleChange)="multiEvents.push($event)"
    />
  `,
})
class Host {
  opts: SelectOption[] = [
    { label: 'Toán', value: 'a' },
    { label: 'Vật lí', value: 'b' },
    { label: 'Hoá học', value: 'c' },
  ];
  ctrl = new FormControl<unknown>(null);
  toggleOn = signal(true);
  ro = signal(false);
  multi = signal(false);
  multiEvents: boolean[] = [];
}

describe('OlSelect — công tắc "Chọn nhiều" trong ô', () => {
  let f: ComponentFixture<Host>;
  let host: Host;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    host = f.componentInstance;
    f.detectChanges();
  });

  afterEach(() => clearOverlayContainer());

  const el = () => f.nativeElement as HTMLElement;
  const combobox = () => el().querySelector<HTMLElement>('[role="combobox"]')!;
  const sw = () => combobox().querySelector<HTMLButtonElement>('[role="switch"]');
  const listbox = () => queryOverlay<HTMLElement>(el(), '[role="listbox"]');
  const options = () => queryAllOverlay<HTMLElement>(el(), '[role="option"]');
  const isOpen = () => combobox().getAttribute('aria-expanded') === 'true';

  function openPanel(): void {
    combobox().click();
    f.detectChanges();
  }

  function clickToggle(): void {
    sw()!.click();
    f.detectChanges();
  }

  function keyOnSwitch(key: string): KeyboardEvent {
    const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    sw()!.dispatchEvent(ev);
    f.detectChanges();
    return ev;
  }

  describe('vị trí công tắc', () => {
    it('không bật multipleToggle thì không có công tắc', () => {
      host.toggleOn.set(false);
      f.detectChanges();
      openPanel();
      expect(listbox()).toBeTruthy(); // đối chứng: panel đã mở
      expect(el().querySelector('[role="switch"]')).toBeNull();
      expect(queryOverlay(el(), '[role="switch"]')).toBeNull();
    });

    it('bật multipleToggle thì công tắc nằm trong trigger, không có nhãn chữ', () => {
      expect(sw()).toBeTruthy();
      expect(sw()!.type).toBe('button');
      expect(sw()!.getAttribute('aria-label')).toBe('Chọn nhiều');
      expect(sw()!.textContent!.trim()).toBe('');
      expect(combobox().textContent).not.toContain('Chọn nhiều');
    });

    it('panel không còn dòng công tắc', () => {
      openPanel();
      expect(listbox()).toBeTruthy();
      // `appendTo` mặc định `'body'`: cả panel nằm trong overlay container.
      const panel = listbox()!.closest<HTMLElement>('.ol-overlay-container')!;
      expect(panel).toBeTruthy();
      expect(panel.querySelector('[role="switch"]')).toBeNull();
      expect(panel.querySelector('[data-ol-multiple-toggle]')).toBeNull();
      expect(panel.textContent).not.toContain('Chọn nhiều');
    });

    it('công tắc đứng ngay trước ô chevron, cùng cụm điều khiển bên phải', () => {
      const cell = sw()!.parentElement!;
      expect(cell.classList).toContain('absolute');
      expect(sw()!.nextElementSibling?.tagName.toLowerCase()).toBe('ol-icon');
    });

    it('khung chừa thêm chỗ cuối cho công tắc', () => {
      expect(combobox().classList).toContain('pe-18');
      host.toggleOn.set(false);
      f.detectChanges();
      expect(combobox().classList).toContain('pe-9');
      expect(combobox().classList).not.toContain('pe-18');
    });

    it('lật chế độ không dựng lại nút công tắc', () => {
      const before = sw();
      clickToggle();
      expect(sw()).toBe(before);
      clickToggle();
      expect(sw()).toBe(before);
    });
  });

  describe('bấm công tắc', () => {
    it('panel đang đóng thì vẫn đóng', () => {
      clickToggle();
      expect(isOpen()).toBe(false);
      expect(listbox()).toBeNull();
      expect(host.multi()).toBe(true);
    });

    it('panel đang mở thì vẫn mở; aria-checked và aria-multiselectable cùng lật', () => {
      openPanel();
      expect(sw()!.getAttribute('aria-checked')).toBe('false');
      expect(listbox()!.hasAttribute('aria-multiselectable')).toBe(false);

      clickToggle();
      expect(isOpen()).toBe(true);
      expect(sw()!.getAttribute('aria-checked')).toBe('true');
      expect(listbox()!.getAttribute('aria-multiselectable')).toBe('true');

      clickToggle();
      expect(isOpen()).toBe(true);
      expect(sw()!.getAttribute('aria-checked')).toBe('false');
      expect(listbox()!.hasAttribute('aria-multiselectable')).toBe(false);
    });

    it('mousedown trên công tắc bị preventDefault để giữ focus', () => {
      const ev = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
      sw()!.dispatchEvent(ev);
      expect(ev.defaultPrevented).toBe(true);
    });
  });

  /**
   * Công tắc là `<button>` thật: Enter/Space do trình duyệt tự đổi thành
   * `click`. jsdom không tự sinh `click` đó, nên ở đây kiểm hai nửa: phím
   * KHÔNG bị `onKeyDown` của combobox nuốt (không `preventDefault`, không mở
   * panel), rồi `click` kích hoạt thì lật chế độ.
   */
  describe('bàn phím', () => {
    it('Tab tới được: không có tabindex âm', () => {
      expect(sw()!.tabIndex).toBe(0);
    });

    for (const key of ['Enter', ' ']) {
      it(`${key === ' ' ? 'Space' : key} trên công tắc không mở panel, để nút tự kích hoạt`, () => {
        const ev = keyOnSwitch(key);
        expect(ev.defaultPrevented).toBe(false);
        expect(isOpen()).toBe(false);

        clickToggle(); // kích hoạt mặc định của trình duyệt
        expect(isOpen()).toBe(false);
        expect(host.multi()).toBe(true);
        expect(sw()!.getAttribute('aria-checked')).toBe('true');
      });
    }

    it('đối chứng: Enter trên combobox vẫn mở panel', () => {
      combobox().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
      );
      f.detectChanges();
      expect(isOpen()).toBe(true);
    });

    it('panel đang mở, Enter trên công tắc không chọn mục đang tô', () => {
      host.ctrl.setValue('b');
      f.detectChanges();
      openPanel();
      keyOnSwitch('Enter');
      expect(isOpen()).toBe(true);
      expect(host.ctrl.value).toBe('b');
    });

    it('Escape trên công tắc vẫn đóng panel', () => {
      openPanel();
      keyOnSwitch('Escape');
      expect(isOpen()).toBe(false);
    });
  });

  describe('bật: đổi giá trị đơn thành mảng', () => {
    it("giá trị 'a' thành ['a']", () => {
      host.ctrl.setValue('a');
      f.detectChanges();
      clickToggle();
      expect(host.ctrl.value).toEqual(['a']);
      expect(host.multi()).toBe(true);
      expect(host.multiEvents).toEqual([true]);
    });

    it('giá trị null thành []', () => {
      clickToggle();
      expect(host.ctrl.value).toEqual([]);
      expect(host.multiEvents).toEqual([true]);
    });
  });

  describe('tắt: giữ mục đầu', () => {
    beforeEach(() => {
      host.multi.set(true);
      f.detectChanges();
    });

    it("['a','b','c'] thành 'a'", () => {
      host.ctrl.setValue(['a', 'b', 'c']);
      f.detectChanges();
      clickToggle();
      expect(host.ctrl.value).toBe('a');
      expect(host.multi()).toBe(false);
      expect(host.multiEvents).toEqual([false]);
    });

    it('[] thành null', () => {
      host.ctrl.setValue([]);
      f.detectChanges();
      clickToggle();
      expect(host.ctrl.value).toBeNull();
      expect(host.multiEvents).toEqual([false]);
    });
  });

  describe('chọn mục sau khi lật', () => {
    it('sau khi BẬT, chọn mục thì panel vẫn mở', () => {
      openPanel();
      clickToggle();
      options()[1].click();
      f.detectChanges();
      expect(isOpen()).toBe(true);
      expect(host.ctrl.value).toEqual(['b']);
    });

    it('sau khi TẮT, chọn mục thì panel đóng', () => {
      host.multi.set(true);
      host.ctrl.setValue(['a']);
      f.detectChanges();
      openPanel();
      clickToggle();
      expect(isOpen()).toBe(true);
      options()[2].click();
      f.detectChanges();
      expect(isOpen()).toBe(false);
      expect(host.ctrl.value).toBe('c');
    });
  });

  describe('disabled / readonly', () => {
    function expectNoop(): void {
      // `click()` của jsdom bỏ qua nút disabled — bắn thẳng sự kiện để chắc
      // `toggleMultiple()` tự chặn chứ không chỉ nhờ thuộc tính `disabled`.
      sw()!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      f.detectChanges();
      expect(host.multi()).toBe(false);
      expect(host.ctrl.value).toBe('a');
      expect(host.multiEvents).toEqual([]);
      expect(isOpen()).toBe(false);
    }

    it('disabled: công tắc disabled, bấm không làm gì', () => {
      host.ctrl.setValue('a');
      host.ctrl.disable();
      f.detectChanges();
      expect(sw()!.disabled).toBe(true);
      expectNoop();
    });

    it('readonly: công tắc disabled, bấm không làm gì', () => {
      host.ctrl.setValue('a');
      host.ro.set(true);
      f.detectChanges();
      expect(sw()!.disabled).toBe(true);
      expectNoop();
    });
  });
});

import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlIcon } from '@edmicro/olkit-icons';
import { OlSelect, SelectOption } from './select.component';
import {
  clearOverlayContainer,
  queryAllOverlay,
  queryOverlay,
} from '../../core/src/testing/overlay-query';

/**
 * Công tắc "Chọn nhiều" trong Ô (`multipleToggle`) — plan 001.
 *
 * Công tắc nằm trong trigger, ngay trước ô xoá / chevron, không có nhãn chữ.
 * Có công tắc thì giá trị LUÔN là mảng, ở cả hai chế độ:
 *   · đơn: mảng tối đa một mục — chọn ghi `[v]`, xoá ghi `[]` (không `null`)
 *   · bật: giữ nguyên mảng
 *   · tắt: giữ mục ĐẦU, `[a, b]` → `[a]`, `[]` → `[]`
 *   · `writeValue` nhận giá trị trần: `'a'` → `['a']`, `null` → `[]`
 *   · mảng giữ ĐÚNG mục đã chọn — chọn mục `null` ("Tất cả") ghi `[null]`; `[]` chỉ là chưa chọn
 *   · chế độ đơn: `writeValue` mảng chỉ cắt còn tối đa một, không lọc mục rỗng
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
      [maxSelectedItems]="maxSel()"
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
    { label: 'Tất cả', value: null },
  ];
  ctrl = new FormControl<unknown>(null);
  toggleOn = signal(true);
  ro = signal(false);
  maxSel = signal(0);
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
  const select = () => f.debugElement.query(By.directive(OlSelect)).componentInstance as OlSelect;
  const clearBtn = () => el().querySelector<HTMLElement>('[aria-label="Xoá lựa chọn"]');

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

  it('thẻ đã chọn co được theo ô, nhãn dài cắt "…", nút gỡ vẫn còn', () => {
    host.multi.set(true);
    host.ctrl.setValue(['a']);
    f.detectChanges();
    const remove = combobox().querySelector('[aria-label="Gỡ Toán"]')!;
    const chip = remove.parentElement!;
    expect(chip.classList.contains('shrink-0')).toBe(false);
    expect(chip.classList.contains('max-w-full')).toBe(true);
    expect(chip.querySelector('span')!.classList.contains('truncate')).toBe(true);
    expect(remove.classList.contains('shrink-0')).toBe(true);
  });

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

    // base: lề 12 + nút icon 16 + gap 8 + chevron 16 + 8 = 60px = pe-15.
    it('khung chừa thêm chỗ cuối cho công tắc', () => {
      expect(combobox().classList).toContain('pe-15');
      expect(combobox().classList).not.toContain('pe-18'); // cỡ cũ của rãnh 28px
      host.toggleOn.set(false);
      f.detectChanges();
      expect(combobox().classList).toContain('pe-9');
      expect(combobox().classList).not.toContain('pe-15');
    });

    it('lật chế độ không dựng lại nút công tắc', () => {
      const before = sw();
      clickToggle();
      expect(sw()).toBe(before);
      clickToggle();
      expect(sw()).toBe(before);
    });
  });

  /**
   * Hình công tắc là một icon `text-brand` ở CẢ hai trạng thái, cỡ như nút ×;
   * chỉ hình icon đổi:
   *   · tắt: `mynaui_select_multiple` (viền)
   *   · bật: `mynaui_select_multiple_solid` (đặc)
   */
  describe('hình công tắc: icon đổi theo trạng thái', () => {
    const icon = () =>
      f.debugElement.query(By.css('[data-ol-multiple-toggle]')).query(By.directive(OlIcon))
        .componentInstance as OlIcon;
    const svg = () => sw()!.querySelector('ol-icon svg');
    const expectBrandOnly = () => {
      expect(sw()!.classList).toContain('text-brand');
      expect(sw()!.classList).not.toContain('text-body-subtle');
      expect(sw()!.classList).not.toContain('hover:text-heading');
    };

    it('tắt: icon viền select_multiple, màu brand', () => {
      expect(icon().name).toBe('mynaui_select_multiple');
      // SVG thật đã đăng ký: bản viền vẽ bằng nét (`stroke`), không tô.
      expect(svg()).toBeTruthy();
      expect(svg()!.querySelector('[stroke="currentColor"]')).toBeTruthy();
      expectBrandOnly();
    });

    it('bật: icon đặc select_multiple_solid, màu brand', () => {
      clickToggle();
      expect(icon().name).toBe('mynaui_select_multiple_solid');
      // Bản đặc tô kín (`fill`), không còn nét.
      expect(svg()!.querySelector('path[fill="currentColor"]')).toBeTruthy();
      expect(svg()!.querySelector('[stroke="currentColor"]')).toBeNull();
      expectBrandOnly();
    });

    it('tắt lại thì về icon viền, vẫn màu brand', () => {
      clickToggle();
      clickToggle();
      expect(icon().name).toBe('mynaui_select_multiple');
      expectBrandOnly();
    });

    it('cỡ như nút ×: size-4, căn giữa icon; không còn rãnh/nút gạt kiểu pill', () => {
      for (const c of ['inline-flex', 'size-4', 'shrink-0', 'items-center', 'justify-center']) {
        expect(sw()!.classList).toContain(c);
      }
      for (const c of ['h-4', 'w-7', 'bg-brand', 'bg-neutral-quaternary']) {
        expect(sw()!.classList).not.toContain(c);
      }
      clickToggle();
      expect(sw()!.classList).not.toContain('bg-brand');
      expect(sw()!.querySelector('.translate-x-3')).toBeNull();
      expect(sw()!.children.length).toBe(1);
      expect(sw()!.firstElementChild!.tagName.toLowerCase()).toBe('ol-icon');
    });

    it('giữ vòng focus-visible và kiểu disabled', () => {
      for (const c of [
        'focus-visible:ring-2',
        'focus-visible:ring-brand-subtle',
        'disabled:cursor-not-allowed',
        'disabled:opacity-50',
      ]) {
        expect(sw()!.classList).toContain(c);
      }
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
      host.ctrl.setValue(['b']);
      f.detectChanges();
      openPanel();
      keyOnSwitch('Enter');
      expect(isOpen()).toBe(true);
      expect(host.ctrl.value).toEqual(['b']);
    });

    it('Escape trên công tắc vẫn đóng panel', () => {
      openPanel();
      keyOnSwitch('Escape');
      expect(isOpen()).toBe(false);
    });
  });

  describe('bật: giữ nguyên mảng', () => {
    it("['a'] vẫn là ['a']", () => {
      host.ctrl.setValue(['a']);
      f.detectChanges();
      clickToggle();
      expect(host.ctrl.value).toEqual(['a']);
      expect(host.multi()).toBe(true);
      expect(host.multiEvents).toEqual([true]);
    });

    it('null (đã gói thành []) vẫn là []', () => {
      clickToggle();
      expect(host.ctrl.value).toEqual([]);
      expect(host.multiEvents).toEqual([true]);
    });

    it("giá trị trần 'a' (đã gói qua writeValue) thành ['a']", () => {
      host.ctrl.setValue('a');
      f.detectChanges();
      clickToggle();
      expect(host.ctrl.value).toEqual(['a']);
    });
  });

  describe('tắt: giữ mục đầu, vẫn là mảng', () => {
    beforeEach(() => {
      host.multi.set(true);
      f.detectChanges();
    });

    it("['a','b','c'] thành ['a']", () => {
      host.ctrl.setValue(['a', 'b', 'c']);
      f.detectChanges();
      clickToggle();
      expect(host.ctrl.value).toEqual(['a']);
      expect(host.multi()).toBe(false);
      expect(host.multiEvents).toEqual([false]);
    });

    it('[] vẫn là [], không thành null', () => {
      host.ctrl.setValue([]);
      f.detectChanges();
      clickToggle();
      expect(host.ctrl.value).toEqual([]);
      expect(host.multiEvents).toEqual([false]);
    });
  });

  describe('chế độ đơn: giá trị là mảng tối đa một mục', () => {
    it('chọn mục ghi [val] và đóng panel', () => {
      openPanel();
      options()[1].click();
      f.detectChanges();
      expect(host.ctrl.value).toEqual(['b']);
      expect(isOpen()).toBe(false);
    });

    it('chọn mục khác thì thay, không cộng dồn', () => {
      host.ctrl.setValue(['a']);
      f.detectChanges();
      openPanel();
      options()[2].click();
      f.detectChanges();
      expect(host.ctrl.value).toEqual(['c']);
    });

    it('chọn lại mục đang chọn vẫn giữ [val] (không bỏ chọn)', () => {
      host.ctrl.setValue(['b']);
      f.detectChanges();
      openPanel();
      options()[1].click();
      f.detectChanges();
      expect(host.ctrl.value).toEqual(['b']);
    });

    it('chọn mục giá trị null ghi [null], không ghi []', () => {
      host.ctrl.setValue(['a']);
      f.detectChanges();
      openPanel();
      options()[3].click();
      f.detectChanges();
      expect(host.ctrl.value).toEqual([null]);
      expect(isOpen()).toBe(false);
    });

    it('giá trị [null]: mục null được đánh dấu chọn, ô hiện nhãn, có nút xoá', () => {
      host.ctrl.setValue([null]);
      f.detectChanges();
      expect(select().hasValue()).toBe(true);
      expect(combobox().textContent).toContain('Tất cả');
      expect(clearBtn()).toBeTruthy();
      openPanel();
      expect(options()[3].getAttribute('aria-selected')).toBe('true');
      expect(options()[0].getAttribute('aria-selected')).toBe('false');
    });

    it('nút xoá trên [null] ghi []', () => {
      host.ctrl.setValue([null]);
      f.detectChanges();
      clearBtn()!.click();
      f.detectChanges();
      expect(host.ctrl.value).toEqual([]);
      expect(select().hasValue()).toBe(false);
    });

    it('đối chứng: không có công tắc thì null trần vẫn là chưa chọn', () => {
      host.toggleOn.set(false);
      f.detectChanges();
      host.ctrl.setValue(null);
      f.detectChanges();
      expect(select().hasValue()).toBe(false);
      openPanel();
      expect(options()[3].getAttribute('aria-selected')).toBe('false');
    });

    it('ô đóng hiện nhãn của mục trong mảng, không vẽ chip', () => {
      host.ctrl.setValue(['b']);
      f.detectChanges();
      expect(combobox().textContent).toContain('Vật lí');
      expect(combobox().querySelector('[aria-label^="Gỡ "]')).toBeNull();
    });

    it('nút xoá ghi [], không ghi null', () => {
      host.ctrl.setValue(['a']);
      f.detectChanges();
      expect(clearBtn()).toBeTruthy();
      clearBtn()!.click();
      f.detectChanges();
      expect(host.ctrl.value).toEqual([]);
    });

    it('Enter chọn mục đang tô cũng ghi [val]', () => {
      openPanel();
      combobox().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }),
      );
      f.detectChanges();
      combobox().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
      );
      f.detectChanges();
      expect(Array.isArray(host.ctrl.value)).toBe(true);
      expect((host.ctrl.value as unknown[]).length).toBe(1);
    });
  });

  /**
   * Đa chọn: mục giá trị rỗng ("Tất cả") loại trừ mục khác — giao diện không
   * bao giờ sinh ra `[null, 'b']`. Chỉ lượt chọn mới ép; `writeValue` để nguyên.
   */
  describe('đa chọn: mục null "Tất cả" loại trừ mục khác', () => {
    const pickByLabel = (label: string) => {
      options()
        .find((o) => o.textContent!.includes(label))!
        .click();
      f.detectChanges();
    };

    for (const toggle of [true, false]) {
      describe(toggle ? 'có multipleToggle' : 'chỉ [multiple], không công tắc', () => {
        beforeEach(() => {
          host.toggleOn.set(toggle);
          host.multi.set(true);
          f.detectChanges();
        });

        it("chọn 'Tất cả' bỏ mọi mục khác: ['a','b'] → [null]", () => {
          host.ctrl.setValue(['a', 'b']);
          f.detectChanges();
          openPanel();
          pickByLabel('Tất cả');
          expect(host.ctrl.value).toEqual([null]);
          expect(isOpen()).toBe(true);
        });

        it("chọn mục thường bỏ 'Tất cả': [null] → ['b']", () => {
          host.ctrl.setValue([null]);
          f.detectChanges();
          openPanel();
          pickByLabel('Vật lí');
          expect(host.ctrl.value).toEqual(['b']);
        });

        it("bấm lại 'Tất cả' đang chọn là bỏ chọn: [null] → []", () => {
          host.ctrl.setValue([null]);
          f.detectChanges();
          openPanel();
          pickByLabel('Tất cả');
          expect(host.ctrl.value).toEqual([]);
        });

        it("[null, 'a'] (form ghi) chọn 'a' → ['a'], không bỏ chọn 'a'", () => {
          host.ctrl.setValue([null, 'a']);
          f.detectChanges();
          openPanel();
          pickByLabel('Toán');
          expect(host.ctrl.value).toEqual(['a']);
        });

        it("[null, 'a'] (form ghi) chọn 'Tất cả' → [null]", () => {
          host.ctrl.setValue([null, 'a']);
          f.detectChanges();
          openPanel();
          pickByLabel('Tất cả');
          expect(host.ctrl.value).toEqual([null]);
        });

        it("không dính mục rỗng thì bỏ chọn như thường: ['a','b'] bấm 'a' → ['b']", () => {
          host.ctrl.setValue(['a', 'b']);
          f.detectChanges();
          openPanel();
          pickByLabel('Toán');
          expect(host.ctrl.value).toEqual(['b']);
        });

        it('writeValue không chuẩn hoá: [null, b] giữ nguyên', () => {
          host.ctrl.setValue([null, 'b']);
          f.detectChanges();
          expect(select().value()).toEqual([null, 'b']);
        });
      });
    }

    it("loại trừ thắng mục khoá: ['a' khoá,'b'] chọn 'Tất cả' → [null]", () => {
      host.opts = host.opts.map((o) => (o.value === 'a' ? { ...o, locked: true } : o));
      host.multi.set(true);
      f.detectChanges(); // đẩy multiple=true vào trước writeValue
      host.ctrl.setValue(['a', 'b']);
      f.detectChanges();
      openPanel();
      pickByLabel('Tất cả');
      expect(host.ctrl.value).toEqual([null]);
    });

    it("loại trừ thắng mục khoá: [null khoá] chọn 'b' → ['b']", () => {
      host.opts = host.opts.map((o) => (o.value === null ? { ...o, locked: true } : o));
      host.multi.set(true);
      f.detectChanges(); // đẩy multiple=true vào trước writeValue
      host.ctrl.setValue([null]);
      f.detectChanges();
      openPanel();
      pickByLabel('Vật lí');
      expect(host.ctrl.value).toEqual(['b']);
    });

    it("maxSelectedItems=1: [null] chọn 'b' → ['b'] (mục rỗng bỏ trước khi xét trần)", () => {
      host.maxSel.set(1);
      host.multi.set(true);
      f.detectChanges(); // đẩy multiple=true vào trước writeValue
      host.ctrl.setValue([null]);
      f.detectChanges();
      openPanel();
      pickByLabel('Vật lí');
      expect(host.ctrl.value).toEqual(['b']);
    });

    it("maxSelectedItems=2: [null,'a','b'] (form ghi) chọn 'c' bị chặn ở trần", () => {
      host.maxSel.set(2);
      host.multi.set(true);
      f.detectChanges(); // đẩy multiple=true vào trước writeValue
      host.ctrl.setValue([null, 'a', 'b']);
      f.detectChanges();
      openPanel();
      pickByLabel('Hoá học');
      expect(host.ctrl.value).toEqual([null, 'a', 'b']);
    });

    it('sự kiện: bỏ mục do loại trừ thì phát removed cho từng mục, rồi added', () => {
      host.multi.set(true);
      f.detectChanges(); // đẩy multiple=true vào trước writeValue
      host.ctrl.setValue(['a', 'b']);
      f.detectChanges();
      const log: string[] = [];
      select().removed.subscribe((v) => log.push(`-${v}`));
      select().added.subscribe((v) => log.push(`+${v}`));
      openPanel();
      pickByLabel('Tất cả');
      expect(log).toEqual(['-a', '-b', '+null']);
    });
  });

  describe('writeValue nhận giá trị trần', () => {
    it("'a' được gói thành ['a']", () => {
      host.ctrl.setValue('a');
      f.detectChanges();
      expect(select().value()).toEqual(['a']);
      expect(combobox().textContent).toContain('Toán');
    });

    for (const [name, empty] of [
      ['null', null],
      ['undefined', undefined],
      ["''", ''],
    ] as const) {
      it(`${name} thành []`, () => {
        host.ctrl.setValue(empty);
        f.detectChanges();
        expect(select().value()).toEqual([]);
        expect(select().hasValue()).toBe(false);
      });
    }

    it('chế độ đơn: mảng chỉ cắt còn tối đa một, không lọc mục rỗng', () => {
      host.ctrl.setValue([null, '', 'a', 'c']);
      f.detectChanges();
      expect(select().value()).toEqual([null]);
      expect(combobox().textContent).toContain('Tất cả');
    });

    it("chế độ đơn: ['a', 'c'] thành ['a']", () => {
      host.ctrl.setValue(['a', 'c']);
      f.detectChanges();
      expect(select().value()).toEqual(['a']);
      expect(combobox().textContent).toContain('Toán');
    });

    it('chế độ đa: mảng giữ nguyên', () => {
      host.multi.set(true);
      f.detectChanges();
      host.ctrl.setValue(['a', 'c']);
      f.detectChanges();
      expect(select().value()).toEqual(['a', 'c']);
    });

    it('đối chứng: không có công tắc thì không gói', () => {
      host.toggleOn.set(false);
      f.detectChanges();
      host.ctrl.setValue('a');
      f.detectChanges();
      expect(select().value()).toBe('a');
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
      expect(host.ctrl.value).toEqual(['c']);
    });
  });

  describe('disabled / readonly', () => {
    function expectNoop(): void {
      // `click()` của jsdom bỏ qua nút disabled — bắn thẳng sự kiện để chắc
      // `toggleMultiple()` tự chặn chứ không chỉ nhờ thuộc tính `disabled`.
      sw()!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      f.detectChanges();
      expect(host.multi()).toBe(false);
      expect(host.ctrl.value).toEqual(['a']);
      expect(host.multiEvents).toEqual([]);
      expect(isOpen()).toBe(false);
    }

    it('disabled: công tắc disabled, bấm không làm gì', () => {
      host.ctrl.setValue(['a']);
      host.ctrl.disable();
      f.detectChanges();
      expect(sw()!.disabled).toBe(true);
      expectNoop();
    });

    it('readonly: công tắc disabled, bấm không làm gì', () => {
      host.ctrl.setValue(['a']);
      host.ro.set(true);
      f.detectChanges();
      expect(sw()!.disabled).toBe(true);
      expectNoop();
    });
  });
});

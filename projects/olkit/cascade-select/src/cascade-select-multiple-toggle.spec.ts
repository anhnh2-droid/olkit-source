import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlCascadeSelect, type CascadeOption } from './cascade-select.component';
import {
  clearOverlayContainer,
  queryAllOverlay,
  queryOverlay,
} from '../../core/src/testing/overlay-query';

/**
 * Công tắc "Chọn nhiều" (`multipleToggle`) trong trigger CON, ngay trước ô
 * ✕ / ⌄: người dùng tự lật đơn chọn ↔ đa chọn, `multiple` hai chiều qua
 * `[(multiple)]`. Bấm công tắc không mở / đóng danh sách.
 *
 * Có công tắc thì giá trị con LUÔN là mảng ở cả hai chế độ — đơn chọn là mảng
 * tối đa một phần tử, lật chỉ đổi số phần tử chứ không đổi kiểu.
 */
@Component({
  standalone: true,
  imports: [OlCascadeSelect, ReactiveFormsModule],
  template: `
    <ol-cascade-select
      label="Lớp"
      parentKey="grade"
      [parentOptions]="grades"
      [options]="classes"
      [(parentValue)]="grade"
      [formControl]="ctrl"
      [(multiple)]="multiple"
      [multipleToggle]="multipleToggle()"
      (closed)="closedSides.push($event)"
    />
  `,
})
class Host {
  grades: CascadeOption[] = [
    { label: 'Khối 10', value: 10 },
    { label: 'Khối 11', value: 11 },
  ];
  classes: CascadeOption[] = [
    { label: '10A1', value: 101, grade: 10 },
    { label: '10A2', value: 102, grade: 10 },
    { label: '10A3', value: 103, grade: 10 },
    { label: '11A1', value: 111, grade: 11 },
  ];
  grade = signal<any>(null);
  ctrl = new FormControl<any>(null);
  multiple = signal(false);
  multipleToggle = signal(true);
  closedSides: string[] = [];
}

describe('OlCascadeSelect — công tắc Chọn nhiều trong trigger con', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;
  let cmp: OlCascadeSelect;
  let multipleChanges: boolean[];
  let formValues: unknown[];

  beforeEach(async () => {
    // Repo chạy ZONELESS — dùng hẹn giờ giả của Vitest thay `fakeAsync`.
    vi.useFakeTimers();
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    // Gắn vào `document` để focus và `composedPath()` chạy như trên trình duyệt.
    document.body.appendChild(el);
    f.detectChanges();
    cmp = f.debugElement.query(By.directive(OlCascadeSelect)).componentInstance;
    multipleChanges = [];
    formValues = [];
    // `model()` cũng là output `multipleChange` — chỉ phát khi component tự `set()`.
    cmp.multiple.subscribe((v) => multipleChanges.push(v));
    h().ctrl.valueChanges.subscribe((v) => formValues.push(v));
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    f?.destroy();
    el?.remove();
    clearOverlayContainer();
    document.querySelectorAll('[role=tooltip]').forEach((t) => t.remove());
    TestBed.resetTestingModule();
  });

  const h = () => f.componentInstance;
  const on = () => {
    f.detectChanges();
    vi.advanceTimersByTime(0);
    f.detectChanges();
  };
  const parentTrigger = () => el.querySelector('[id$="-parent"][role=combobox]') as HTMLElement;
  const childTrigger = () => el.querySelector('[id$="-child"][role=combobox]') as HTMLElement;
  const listbox = () => queryOverlay<HTMLElement>(el, '[role=listbox]');
  /** Panel chung — `listbox` là con trực tiếp của nó. */
  const panel = () => listbox()!.parentElement as HTMLElement;
  const toggleSwitch = () => el.querySelector('button[role=switch]') as HTMLButtonElement | null;
  const removeBtn = (label: string) =>
    el.querySelector(`button[aria-label="Gỡ ${label}"]`) as HTMLButtonElement | null;
  const clickOption = (label: string) => {
    const o = queryAllOverlay<HTMLElement>(el, '[role=option]').find(
      (x) => x.textContent!.trim() === label,
    );
    expect(o, `không thấy mục "${label}"`).toBeTruthy();
    o!.click();
    on();
  };
  const openChild = () => {
    childTrigger().click();
    on();
  };
  const clickToggle = () => {
    toggleSwitch()!.click();
    on();
  };
  /** Bắn keydown nổi bọt trên công tắc; trả về `defaultPrevented`. */
  const keyOnSwitch = (key: string): boolean => {
    const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    toggleSwitch()!.dispatchEvent(ev);
    on();
    return ev.defaultPrevented;
  };

  describe('hiện ở đâu', () => {
    it('nằm trong trigger CON, ngay trước ô chevron — không ở trigger cha, không ở panel nào', () => {
      const sw = toggleSwitch();
      expect(sw).toBeTruthy();
      expect(childTrigger().contains(sw)).toBe(true);
      expect(parentTrigger().contains(sw)).toBe(false);
      expect(sw!.getAttribute('aria-label')).toBe('Chọn nhiều');
      // Không nhãn chữ — chỉ có tên đọc.
      expect(sw!.textContent!.trim()).toBe('');
      expect(sw!.nextElementSibling!.tagName.toLowerCase()).toBe('ol-icon');

      parentTrigger().click();
      on();
      expect(panel().querySelector('[role=switch]')).toBeNull();
      cmp.close();
      on();

      h().grade.set(10);
      on();
      openChild();
      expect(panel().querySelector('[role=switch]')).toBeNull();
    });

    it('đa chọn có chip: công tắc vẫn đứng ngay trước nút ✕ xoá, ngoài hộp chip', () => {
      h().multiple.set(true);
      on();
      h().ctrl.setValue([101, 102]);
      on();
      const sw = toggleSwitch()!;
      expect(sw.nextElementSibling!.getAttribute('aria-label')).toBe('Xoá lựa chọn');
      expect(removeBtn('10A1')!.closest('.flex-wrap')!.contains(sw)).toBe(false);
    });

    it('giao diện: nút icon cỡ nút ✕, luôn màu brand — tắt là icon viền, bật là icon đặc', () => {
      const sw = toggleSwitch()!;
      // Không còn rãnh + núm trượt của công tắc kiểu viên thuốc.
      expect(sw.children.length).toBe(1);
      expect(sw.firstElementChild!.tagName.toLowerCase()).toBe('ol-icon');
      for (const c of [
        'size-4',
        'inline-flex',
        'items-center',
        'justify-center',
        'shrink-0',
        'text-brand',
      ]) {
        expect(sw.classList, c).toContain(c);
      }
      for (const c of [
        'w-7',
        'bg-brand',
        'bg-neutral-quaternary',
        'text-body-subtle',
        'hover:text-heading',
      ]) {
        expect(sw.classList, c).not.toContain(c);
      }
      const svg = () => sw.querySelector('ol-icon svg')!;

      // Tắt: icon `mynaui_select_multiple` (nét viền).
      expect(svg()).toBeTruthy();
      expect(svg().querySelector('g[stroke="currentColor"]')).toBeTruthy();
      expect(svg().querySelector('path[fill="currentColor"]')).toBeNull();

      // Bật: icon `mynaui_select_multiple_solid` (đặc); màu không đổi.
      clickToggle();
      expect(svg().querySelector('path[fill="currentColor"]')).toBeTruthy();
      expect(svg().querySelector('g[stroke="currentColor"]')).toBeNull();
      expect(sw.classList).toContain('text-brand');

      // Tắt lại thì về icon viền, vẫn màu brand.
      clickToggle();
      expect(svg().querySelector('g[stroke="currentColor"]')).toBeTruthy();
      expect(sw.classList).toContain('text-brand');
    });

    it('đối chứng âm: tắt multipleToggle thì không có công tắc ở đâu cả', () => {
      h().multipleToggle.set(false);
      h().grade.set(10);
      on();
      expect(toggleSwitch()).toBeNull();
      openChild();
      expect(panel().querySelector('[role=switch]')).toBeNull();
      expect(toggleSwitch()).toBeNull();
    });
  });

  describe('bấm công tắc', () => {
    it('panel đang ĐÓNG thì bấm không mở', () => {
      clickToggle();
      expect(h().multiple()).toBe(true);
      expect(listbox()).toBeNull();
      expect(cmp.activeSide()).toBeNull();
      clickToggle();
      expect(h().multiple()).toBe(false);
      expect(listbox()).toBeNull();
    });

    it('panel con đang MỞ thì bấm không đóng; aria-checked và aria-multiselectable lật', () => {
      h().grade.set(10);
      on();
      openChild();
      expect(toggleSwitch()!.getAttribute('aria-checked')).toBe('false');
      expect(listbox()!.getAttribute('aria-multiselectable')).toBeNull();

      clickToggle();
      expect(toggleSwitch()!.getAttribute('aria-checked')).toBe('true');
      expect(listbox()!.getAttribute('aria-multiselectable')).toBe('true');
      expect(h().multiple()).toBe(true);

      clickToggle();
      expect(toggleSwitch()!.getAttribute('aria-checked')).toBe('false');
      expect(listbox()!.getAttribute('aria-multiselectable')).toBeNull();
      expect(listbox()).toBeTruthy();
      expect(h().closedSides).toEqual([]);
      expect(multipleChanges).toEqual([true, false]);
    });

    it('lật chế độ không dựng lại công tắc — focus Ở YÊN trên công tắc', () => {
      const sw = toggleSwitch()!;
      sw.focus();
      clickToggle();
      expect(toggleSwitch()).toBe(sw);
      expect(document.activeElement).toBe(sw);

      // Panel mở và có ô tìm inline: vẫn không kéo focus về ô tìm.
      h().grade.set(10);
      on();
      openChild();
      sw.focus();
      clickToggle();
      expect(cmp.activeSide()).toBe('child');
      expect(document.activeElement).toBe(sw);
    });

    it('ô tìm inline đang giữ focus bị dựng lại khi lật — focus về ô tìm mới, giữ từ khoá', () => {
      h().grade.set(10);
      on();
      openChild();
      const input = childTrigger().querySelector('input') as HTMLInputElement;
      expect(document.activeElement).toBe(input);
      input.value = '10A';
      input.dispatchEvent(new Event('input'));
      on();

      // `click()` không dời focus (như Safari): focus còn ở ô tìm cũ rồi rơi về body.
      clickToggle();
      const after = childTrigger().querySelector('input') as HTMLInputElement;
      expect(after).not.toBe(input);
      expect(document.activeElement).toBe(after);
      expect(after.value).toBe('10A');

      clickToggle();
      expect(document.activeElement).toBe(childTrigger().querySelector('input'));
    });

    it('ô bị vô hiệu: công tắc disabled, bấm không làm gì', () => {
      h().ctrl.disable();
      on();
      expect(toggleSwitch()!.disabled).toBe(true);
      clickToggle();
      expect(h().multiple()).toBe(false);
      expect(multipleChanges).toEqual([]);
      expect(listbox()).toBeNull();
      cmp.toggleMultiple();
      on();
      expect(h().multiple()).toBe(false);
    });
  });

  describe('bàn phím', () => {
    it('Tab tới được công tắc (không tabindex âm)', () => {
      expect(toggleSwitch()!.tabIndex).toBe(0);
      expect(toggleSwitch()!.hasAttribute('tabindex')).toBe(false);
    });

    it('Space/Enter trên công tắc: trigger không chặn mặc định, không mở panel, chỉ lật chế độ', () => {
      toggleSwitch()!.focus();
      for (const key of ['Enter', ' ']) {
        const before = h().multiple();
        // jsdom không tự kích `click` từ phím trên nút: kiểm trigger KHÔNG
        // `preventDefault` (trình duyệt mới kích được), rồi tự kích thay nó.
        expect(keyOnSwitch(key), `phím "${key}"`).toBe(false);
        expect(listbox()).toBeNull();
        clickToggle();
        expect(h().multiple()).toBe(!before);
        expect(listbox()).toBeNull();
        expect(document.activeElement).toBe(toggleSwitch());
      }
      expect(multipleChanges).toEqual([true, false]);
    });

    it('ArrowLeft / Backspace / ArrowDown trên công tắc không bị coi là phím của trigger', () => {
      h().multiple.set(true);
      on();
      h().ctrl.setValue([101, 102]);
      on();
      toggleSwitch()!.focus();

      expect(keyOnSwitch('ArrowLeft')).toBe(false);
      expect(document.activeElement).toBe(toggleSwitch());
      expect(keyOnSwitch('Backspace')).toBe(false);
      expect(h().ctrl.value).toEqual([101, 102]);
      expect(keyOnSwitch('ArrowDown')).toBe(false);
      expect(listbox()).toBeNull();
    });

    it('Tab rời công tắc khi panel con đang mở thì vẫn đóng panel', () => {
      h().grade.set(10);
      on();
      openChild();
      toggleSwitch()!.focus();
      keyOnSwitch('Tab');
      expect(listbox()).toBeNull();
      expect(h().closedSides).toEqual(['child']);
    });
  });

  describe('giá trị LUÔN là mảng khi có công tắc', () => {
    it('bật khi đang [102] thì giữ nguyên [102]; form và multipleChange đều nhận', () => {
      h().ctrl.setValue([102]);
      on();
      formValues.length = 0;
      openChild();
      clickToggle();
      expect(h().ctrl.value).toEqual([102]);
      expect(formValues).toEqual([[102]]);
      expect(multipleChanges).toEqual([true]);
      expect(h().multiple()).toBe(true);
    });

    it('bật khi đang [] thì vẫn []', () => {
      h().grade.set(10);
      on();
      openChild();
      clickToggle();
      expect(h().ctrl.value).toEqual([]);
      expect(formValues).toEqual([[]]);
      expect(cmp.hasChild()).toBe(false);
    });

    it('tắt khi đang [101, 102] thì còn [101]', () => {
      h().multiple.set(true);
      on();
      h().ctrl.setValue([101, 102]);
      on();
      formValues.length = 0;
      openChild();
      clickToggle();
      expect(h().ctrl.value).toEqual([101]);
      expect(formValues).toEqual([[101]]);
      expect(multipleChanges).toEqual([false]);
      expect(h().multiple()).toBe(false);
    });

    it('tắt khi đang [] thì vẫn [], không về null', () => {
      h().multiple.set(true);
      h().grade.set(10);
      on();
      h().ctrl.setValue([]);
      on();
      formValues.length = 0;
      openChild();
      clickToggle();
      expect(h().ctrl.value).toEqual([]);
      expect(formValues).toEqual([[]]);
      expect(multipleChanges).toEqual([false]);
    });

    it('đơn chọn: chọn một mục thì ghi [v] và panel ĐÓNG như đơn chọn', () => {
      h().grade.set(10);
      on();
      openChild();
      clickOption('10A2');
      expect(h().ctrl.value).toEqual([102]);
      expect(formValues).toEqual([[102]]);
      expect(listbox()).toBeNull();
      expect(h().closedSides).toEqual(['child']);
      expect(childTrigger().textContent).toContain('10A2');
      // Đơn chọn: một nhãn, không chip.
      expect(removeBtn('10A2')).toBeNull();

      // Chọn mục khác thì THAY, không cộng dồn.
      openChild();
      clickOption('10A3');
      expect(h().ctrl.value).toEqual([103]);
    });

    it('đơn chọn: mở lại panel thì đánh dấu đúng mục trong [v]', () => {
      h().ctrl.setValue([102]);
      on();
      openChild();
      const selected = queryAllOverlay<HTMLElement>(el, '[role=option][aria-selected=true]');
      expect(selected.map((o) => o.textContent!.trim())).toEqual(['10A2']);
    });

    it('đơn chọn: nút ✕ ghi [], không ghi null', () => {
      h().ctrl.setValue([102]);
      on();
      formValues.length = 0;
      const clearBtn = el.querySelector('button[aria-label="Xoá lựa chọn"]') as HTMLButtonElement;
      expect(clearBtn).toBeTruthy();
      clearBtn.click();
      on();
      expect(h().ctrl.value).toEqual([]);
      expect(formValues).toEqual([[]]);
      expect(cmp.hasChild()).toBe(false);
      expect(el.querySelector('button[aria-label="Xoá lựa chọn"]')).toBeNull();
    });

    it('đơn chọn: đổi cha thì con về [], không về null', () => {
      h().ctrl.setValue([102]);
      on();
      expect(h().grade()).toBe(10);
      formValues.length = 0;
      parentTrigger().click();
      on();
      clickOption('Khối 11');
      expect(h().grade()).toBe(11);
      expect(h().ctrl.value).toEqual([]);
      expect(formValues).toEqual([[]]);
    });

    it('writeValue: giá trị trần được bọc [v], rỗng thì []', () => {
      h().ctrl.setValue(102);
      on();
      expect(cmp.value()).toEqual([102]);
      expect(childTrigger().textContent).toContain('10A2');
      // Cha vẫn được điền theo mục con.
      expect(h().grade()).toBe(10);

      for (const empty of [null, undefined, '']) {
        h().ctrl.setValue(empty);
        on();
        expect(cmp.value(), `ghi ${String(empty)}`).toEqual([]);
        expect(cmp.hasChild()).toBe(false);
      }

      h().multiple.set(true);
      on();
      h().ctrl.setValue(101);
      on();
      expect(cmp.value()).toEqual([101]);
      expect(removeBtn('10A1')).toBeTruthy();
    });

    it('writeValue mảng khi đơn chọn: giữ đúng phần tử ĐẦU, kể cả rỗng', () => {
      h().classes = [{ label: 'Tất cả', value: null, grade: 10 }, ...h().classes];
      h().grade.set(10);
      on();

      h().ctrl.setValue([null, 102, 103]);
      on();
      expect(cmp.value()).toEqual([null]);
      expect(cmp.hasChild()).toBe(true);
      expect(childTrigger().textContent).toContain('Tất cả');
      expect(el.querySelector('button[aria-label="Xoá lựa chọn"]')).toBeTruthy();

      h().ctrl.setValue([101, 102]);
      on();
      expect(cmp.value()).toEqual([101]);

      h().ctrl.setValue([]);
      on();
      expect(cmp.value()).toEqual([]);
      expect(cmp.hasChild()).toBe(false);

      // Đối chứng: đa chọn giữ nguyên mảng, không tỉa.
      h().multiple.set(true);
      on();
      h().ctrl.setValue([101, 102]);
      on();
      expect(cmp.value()).toEqual([101, 102]);
    });

    it('[null] mà không có mục value null: trigger để trống, không in chữ "null"', () => {
      h().grade.set(10);
      on();
      h().ctrl.setValue([null]);
      on();
      expect(cmp.hasChild()).toBe(true);
      expect(childTrigger().textContent).not.toContain('null');
    });

    it('đơn chọn: chọn "Tất cả" (value null) thì ghi [null], đánh dấu và hiện nhãn; ✕ về []', () => {
      h().classes = [{ label: 'Tất cả', value: null, grade: 10 }, ...h().classes];
      h().ctrl.setValue([102]);
      on();
      expect(h().grade()).toBe(10);
      formValues.length = 0;

      openChild();
      clickOption('Tất cả');
      expect(h().ctrl.value).toEqual([null]);
      expect(formValues).toEqual([[null]]);
      expect(cmp.hasChild()).toBe(true);
      expect(listbox()).toBeNull();
      expect(childTrigger().textContent).toContain('Tất cả');
      const clearBtn = el.querySelector('button[aria-label="Xoá lựa chọn"]') as HTMLButtonElement;
      expect(clearBtn).toBeTruthy();

      openChild();
      const marked = () =>
        queryAllOverlay<HTMLElement>(el, '[role=option][aria-selected=true]').map((o) =>
          o.textContent!.trim(),
        );
      expect(marked()).toEqual(['Tất cả']);
      cmp.close();
      on();

      // ✕ về `[]` = chưa chọn: như đơn chọn không công tắc đang `null` —
      // placeholder trên trigger, mục `value: null` vẫn được đánh dấu.
      clearBtn.click();
      on();
      expect(h().ctrl.value).toEqual([]);
      expect(cmp.hasChild()).toBe(false);
      expect(childTrigger().querySelector('[data-ol-field-placeholder]')).toBeTruthy();
      openChild();
      expect(marked()).toEqual(['Tất cả']);
    });

    it('form đang giữ giá trị trần: lật công tắc thì form nhận về mảng', () => {
      h().ctrl.setValue(102);
      on();
      formValues.length = 0;
      clickToggle();
      expect(h().ctrl.value).toEqual([102]);
      expect(formValues).toEqual([[102]]);
    });

    it('đối chứng âm: không có công tắc thì đơn chọn vẫn là giá trị trần / null', () => {
      h().multipleToggle.set(false);
      h().grade.set(10);
      on();
      openChild();
      clickOption('10A2');
      expect(h().ctrl.value).toBe(102);

      (el.querySelector('button[aria-label="Xoá lựa chọn"]') as HTMLButtonElement).click();
      on();
      expect(h().ctrl.value).toBeNull();

      h().ctrl.setValue(103);
      on();
      expect(cmp.value()).toBe(103);
    });
  });

  describe('đa chọn: mục giá trị rỗng ("Tất cả") loại trừ mục khác', () => {
    const marked = () =>
      queryAllOverlay<HTMLElement>(el, '[role=option][aria-selected=true]').map((o) =>
        o.textContent!.trim(),
      );
    const setup = (withToggle: boolean, value: any[]) => {
      h().multipleToggle.set(withToggle);
      h().multiple.set(true);
      h().classes = [{ label: 'Tất cả', value: null, grade: 10 }, ...h().classes];
      h().grade.set(10);
      on();
      h().ctrl.setValue(value);
      on();
      openChild();
    };

    it('chọn "Tất cả" thì bỏ hết mục khác; chọn mục thường thì bỏ "Tất cả"; chọn lại "Tất cả" thì về []', () => {
      setup(true, [101, 102]);

      clickOption('Tất cả');
      expect(h().ctrl.value).toEqual([null]);
      expect(listbox()).toBeTruthy();
      expect(marked()).toEqual(['Tất cả']);
      expect(removeBtn('Tất cả')).toBeTruthy();
      expect(removeBtn('10A1')).toBeNull();

      clickOption('10A3');
      expect(h().ctrl.value).toEqual([103]);
      expect(marked()).toEqual(['10A3']);
      expect(removeBtn('Tất cả')).toBeNull();

      clickOption('Tất cả');
      expect(h().ctrl.value).toEqual([null]);
      clickOption('Tất cả');
      expect(h().ctrl.value).toEqual([]);
      // Đa chọn: `[]` thì KHÔNG đánh dấu "Tất cả" — dấu chọn luôn khớp chip.
      expect(marked()).toEqual([]);
    });

    it('áp cả cho [multiple] thường, không có công tắc', () => {
      setup(false, [101]);
      expect(toggleSwitch()).toBeNull();

      clickOption('Tất cả');
      expect(h().ctrl.value).toEqual([null]);
      clickOption('10A2');
      expect(h().ctrl.value).toEqual([102]);
      clickOption('10A1');
      expect(h().ctrl.value).toEqual([102, 101]);
    });

    it('form ghi [null, 102] thì giữ nguyên; chọn 102 thì bỏ "Tất cả" và GIỮ 102, không bỏ chọn', () => {
      setup(true, [null, 102]);
      expect(cmp.value()).toEqual([null, 102]);
      expect(marked()).toEqual(['Tất cả', '10A2']);

      clickOption('10A2');
      expect(h().ctrl.value).toEqual([102]);
      expect(marked()).toEqual(['10A2']);

      // Hết mục rỗng thì bật/tắt như thường.
      clickOption('10A2');
      expect(h().ctrl.value).toEqual([]);
    });

    it('form ghi [null, 102]; chọn "Tất cả" (đã có) thì về [null], không bỏ chọn', () => {
      setup(true, [null, 102]);
      clickOption('Tất cả');
      expect(h().ctrl.value).toEqual([null]);
      expect(marked()).toEqual(['Tất cả']);
      // Chỉ còn mục rỗng thì bật/tắt như thường.
      clickOption('Tất cả');
      expect(h().ctrl.value).toEqual([]);
    });

    it('form ghi [null, 102]; chọn mục chưa có thì bỏ "Tất cả" và thêm vào', () => {
      setup(false, [null, 102]);
      clickOption('10A1');
      expect(h().ctrl.value).toEqual([102, 101]);
    });
  });

  describe('mỗi cha có mục "Tất cả" (value null) riêng — không suy cha từ giá trị rỗng', () => {
    beforeEach(() => {
      h().grades = [...h().grades, { label: 'Khối 12', value: 12 }];
      h().classes = [
        ...[10, 11, 12].map((g) => ({ label: 'Tất cả', value: null, grade: g })),
        ...h().classes,
        { label: '12A1', value: 121, grade: 12 },
      ];
      on();
    });

    for (const multiple of [true, false]) {
      it(`${multiple ? 'đa chọn' : 'đơn chọn + công tắc'}: chọn "Tất cả" dưới Khối 12 thì cha GIỮ 12, giá trị [null]`, () => {
        h().multiple.set(multiple);
        h().grade.set(12);
        on();
        openChild();
        clickOption('Tất cả');
        expect(h().ctrl.value).toEqual([null]);
        expect(h().grade()).toBe(12);
        expect(parentTrigger().textContent).toContain('Khối 12');
      });
    }

    it('form ghi [null] khi chưa có cha thì cha vẫn trống; giá trị thường vẫn suy cha như cũ', () => {
      h().ctrl.setValue([null]);
      on();
      expect(h().grade()).toBeNull();

      h().multiple.set(true);
      on();
      h().ctrl.setValue([null, 121]);
      on();
      expect(h().grade()).toBe(12);
    });
  });

  describe('chọn sau khi lật', () => {
    it('bật xong: chọn thì panel GIỮ MỞ và trigger hiện chip', () => {
      h().ctrl.setValue([102]);
      on();
      openChild();
      clickToggle();
      expect(removeBtn('10A2')).toBeTruthy();

      clickOption('10A1');
      expect(h().ctrl.value).toEqual([102, 101]);
      expect(listbox()).toBeTruthy();
      expect(removeBtn('10A1')).toBeTruthy();
      expect(removeBtn('10A2')).toBeTruthy();
    });

    it('tắt xong: trigger về một nhãn, chọn thì ghi [v] và panel ĐÓNG', () => {
      h().multiple.set(true);
      on();
      h().ctrl.setValue([101, 102]);
      on();
      openChild();
      clickToggle();
      expect(removeBtn('10A1')).toBeNull();
      expect(listbox()).toBeTruthy();

      clickOption('10A3');
      expect(h().ctrl.value).toEqual([103]);
      expect(listbox()).toBeNull();
      expect(h().closedSides).toEqual(['child']);
      expect(childTrigger().textContent).toContain('10A3');
      expect(removeBtn('10A3')).toBeNull();
    });
  });

  it('rê chuột vào công tắc thì hiện tooltip', () => {
    h().grade.set(10);
    on();
    openChild();
    toggleSwitch()!.dispatchEvent(new Event('mouseenter'));
    vi.advanceTimersByTime(200);
    f.detectChanges();
    const tip = document.querySelector('[role=tooltip]');
    expect(tip?.textContent).toContain('Bật để chọn nhiều mục cùng lúc');
    toggleSwitch()!.dispatchEvent(new Event('mouseleave'));
    vi.advanceTimersByTime(300);
  });
});

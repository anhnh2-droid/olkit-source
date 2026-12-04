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

  describe('chuẩn hoá giá trị', () => {
    it('bật khi đang 102 thì ra [102]; form và multipleChange đều nhận', () => {
      h().ctrl.setValue(102);
      on();
      formValues.length = 0;
      openChild();
      clickToggle();
      expect(h().ctrl.value).toEqual([102]);
      expect(formValues).toEqual([[102]]);
      expect(multipleChanges).toEqual([true]);
      expect(h().multiple()).toBe(true);
    });

    it('bật khi đang null thì ra []', () => {
      h().grade.set(10);
      on();
      openChild();
      clickToggle();
      expect(h().ctrl.value).toEqual([]);
      expect(formValues).toEqual([[]]);
      expect(cmp.hasChild()).toBe(false);
    });

    it('tắt khi đang [101, 102] thì giữ 101', () => {
      h().multiple.set(true);
      on();
      h().ctrl.setValue([101, 102]);
      on();
      formValues.length = 0;
      openChild();
      clickToggle();
      expect(h().ctrl.value).toBe(101);
      expect(formValues).toEqual([101]);
      expect(multipleChanges).toEqual([false]);
      expect(h().multiple()).toBe(false);
    });

    it('tắt khi đang [] thì ra null', () => {
      h().multiple.set(true);
      h().grade.set(10);
      on();
      h().ctrl.setValue([]);
      on();
      formValues.length = 0;
      openChild();
      clickToggle();
      expect(h().ctrl.value).toBeNull();
      expect(formValues).toEqual([null]);
      expect(multipleChanges).toEqual([false]);
    });
  });

  describe('chọn sau khi lật', () => {
    it('bật xong: chọn thì panel GIỮ MỞ và trigger hiện chip', () => {
      h().ctrl.setValue(102);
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

    it('tắt xong: trigger về một nhãn, chọn thì panel ĐÓNG', () => {
      h().multiple.set(true);
      on();
      h().ctrl.setValue([101, 102]);
      on();
      openChild();
      clickToggle();
      expect(removeBtn('10A1')).toBeNull();
      expect(listbox()).toBeTruthy();

      clickOption('10A3');
      expect(h().ctrl.value).toBe(103);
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

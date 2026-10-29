import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OlOverlayContainer } from '@edmicro/olkit/core';
import { OlCascadeSelect, type CascadeOption } from './cascade-select.component';
import {
  clearOverlayContainer,
  queryAllOverlay,
  queryOverlay,
} from '../../core/src/testing/overlay-query';

/**
 * `ol-cascade-select` — một ô, hai danh sách liên kết: `Khối 10 ⌄ | 10A2 ⌄`.
 *
 * Danh sách cha (Khối) lọc danh sách con (Lớp). Giá trị form là giá trị CON.
 */
@Component({
  standalone: true,
  imports: [OlCascadeSelect, ReactiveFormsModule],
  template: `
    <ol-cascade-select
      label="Lớp"
      [required]="true"
      helperText="Chọn khối trước, rồi chọn lớp"
      parentAriaLabel="Khối"
      parentKey="grade"
      [parentOptions]="grades"
      [options]="classes()"
      [(parentValue)]="grade"
      [formControl]="ctrl"
      [parentSearchable]="parentSearchable()"
      [autoOpenChild]="autoOpenChild()"
      [state]="state()"
      [floatingLabel]="floating()"
      [floatingVariant]="floatingVariant()"
      [searchPosition]="searchPosition()"
      [multiple]="multiple()"
      (parentChange)="parentChanges.push($event)"
      (opened)="openedSides.push($event)"
      (closed)="closedSides.push($event)"
    />
  `,
})
class Host {
  grades: CascadeOption[] = [
    { label: 'Khối 10', value: 10 },
    { label: 'Khối 11', value: 11 },
    { label: 'Khối 12', value: 12, disabled: true },
  ];
  readonly allClasses: CascadeOption[] = [
    { label: '10A1', value: 101, grade: 10 },
    { label: '10A2', value: 102, grade: 10 },
    { label: '10A3', value: 103, grade: 10, disabled: true },
    { label: '10 Chuyên Hoá', value: 104, grade: 10 },
    { label: '11A1', value: 111, grade: 11 },
    { label: '11A2', value: 112, grade: 11 },
  ];
  classes = signal<CascadeOption[]>(this.allClasses);
  grade = signal<any>(null);
  ctrl = new FormControl<any>(null);
  parentSearchable = signal(false);
  autoOpenChild = signal(true);
  state = signal<'default' | 'error' | 'success'>('default');
  floating = signal(false);
  floatingVariant = signal<'outlined' | 'filled' | 'standard'>('outlined');
  searchPosition = signal<'inline' | 'panel'>('inline');
  multiple = signal(false);

  parentChanges: unknown[] = [];
  openedSides: string[] = [];
  closedSides: string[] = [];
}

/**
 * Bật `multiple` NGAY từ lần dựng đầu — kiểm thứ tự thật trên trình duyệt:
 * form gọi `writeValue(null)` lúc khởi tạo thì input `multiple` đã có chưa.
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
      [multiple]="true"
      [formControl]="ctrl"
    />
  `,
})
class MultiHost {
  grades: CascadeOption[] = [{ label: 'Khối 10', value: 10 }];
  classes: CascadeOption[] = [{ label: '10A1', value: 101, grade: 10 }];
  ctrl = new FormControl<any>(null);
}

describe('OlCascadeSelect — ô chọn liên kết Khối | Lớp', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;
  let cmp: OlCascadeSelect;

  beforeEach(async () => {
    // Repo chạy ZONELESS — `fakeAsync` không dùng được, thay bằng hẹn giờ giả của Vitest.
    vi.useFakeTimers();
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    // Gắn vào `document` để focus và `composedPath()` chạy như trên trình duyệt.
    document.body.appendChild(el);
    f.detectChanges();
    cmp = f.debugElement.query(By.directive(OlCascadeSelect)).componentInstance;
  });

  afterEach(() => {
    vi.useRealTimers();
    // Huỷ trước để component tự gỡ panel, rồi mới dọn container dùng chung.
    f?.destroy();
    el?.remove();
    clearOverlayContainer();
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
  const opts = () => queryAllOverlay<HTMLElement>(el, '[role=option]');
  const optLabels = () => opts().map((o) => o.textContent!.trim());
  const key = (target: HTMLElement, k: string) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    on();
  };
  const clickOption = (label: string) => {
    const o = opts().find((x) => x.textContent!.trim() === label);
    expect(o, `không thấy mục "${label}"`).toBeTruthy();
    o!.click();
    on();
  };

  describe('lọc con theo cha', () => {
    it('đối chứng dương: dựng được hai trigger, đóng thì KHÔNG có listbox', () => {
      expect(parentTrigger()).toBeTruthy();
      expect(childTrigger()).toBeTruthy();
      expect(listbox()).toBeNull();
    });

    it('danh sách con chỉ gồm lớp của khối đang chọn', () => {
      h().grade.set(10);
      on();
      childTrigger().click();
      on();
      expect(optLabels()).toEqual(['10A1', '10A2', '10A3', '10 Chuyên Hoá']);

      cmp.close();
      h().grade.set(11);
      on();
      childTrigger().click();
      on();
      expect(optLabels()).toEqual(['11A1', '11A2']);
    });

    it('chưa chọn khối thì danh sách con rỗng, hiện emptyText', () => {
      childTrigger().click();
      on();
      expect(opts().length).toBe(0);
      expect(listbox()!.textContent).toContain('Không có dữ liệu');
    });
  });

  describe('quy tắc liên kết', () => {
    it('chọn khối KHÁC thì xoá lớp, báo form, phát parentChange và tự mở danh sách con', () => {
      h().ctrl.setValue(102);
      on();
      expect(h().grade()).toBe(10);

      parentTrigger().click();
      on();
      clickOption('Khối 11');

      expect(h().grade()).toBe(11);
      expect(h().ctrl.value).toBeNull();
      expect(h().parentChanges).toEqual([11]);
      expect(childTrigger().getAttribute('aria-expanded')).toBe('true');
      expect(parentTrigger().getAttribute('aria-expanded')).toBe('false');
      expect(optLabels()).toEqual(['11A1', '11A2']);
      // Chuyển cha → con là panel vẫn mở: chỉ MỘT lần opened, chưa có closed.
      expect(h().openedSides).toEqual(['parent']);
      expect(h().closedSides).toEqual([]);
    });

    it('chọn LẠI đúng khối cũ thì GIỮ lớp', () => {
      h().ctrl.setValue(102);
      on();
      parentTrigger().click();
      on();
      clickOption('Khối 10');
      expect(h().ctrl.value).toBe(102);
      expect(h().parentChanges).toEqual([]);
    });

    it('autoOpenChild=false: chọn khối xong thì đóng hẳn, focus về trigger cha', () => {
      h().autoOpenChild.set(false);
      on();
      parentTrigger().click();
      on();
      clickOption('Khối 10');
      expect(listbox()).toBeNull();
      expect(document.activeElement).toBe(parentTrigger());
      expect(h().closedSides).toEqual(['parent']);
    });

    it('ghi giá trị lớp khi chưa có khối thì khối được điền theo lớp', () => {
      h().ctrl.setValue(111);
      on();
      expect(h().grade()).toBe(11);
      expect(parentTrigger().textContent).toContain('Khối 11');
      expect(childTrigger().textContent).toContain('11A1');
    });

    it('danh sách lớp về MUỘN (sau patchValue) vẫn điền được khối', () => {
      h().classes.set([]);
      on();
      h().ctrl.setValue(104);
      on();
      expect(h().grade()).toBeNull();

      h().classes.set(h().allClasses);
      on();
      expect(h().grade()).toBe(10);
      expect(childTrigger().textContent).toContain('10 Chuyên Hoá');
    });
  });

  describe('ControlValueAccessor', () => {
    it('chọn lớp thì form nhận giá trị, đóng panel và đánh dấu touched', () => {
      h().grade.set(10);
      on();
      expect(h().ctrl.touched).toBe(false);
      childTrigger().click();
      on();
      clickOption('10A2');
      expect(h().ctrl.value).toBe(102);
      expect(h().ctrl.touched).toBe(true);
      expect(listbox()).toBeNull();
      expect(childTrigger().textContent).toContain('10A2');
    });

    it('đơn chọn: mục "Tất cả" mang value null được đánh dấu khi ô đang null', () => {
      h().classes.set([{ label: 'Tất cả', value: null, grade: 10 }, ...h().allClasses]);
      h().grade.set(10);
      on();
      childTrigger().click();
      on();
      expect(opts()[0].getAttribute('aria-selected')).toBe('true');
      expect(cmp.activeIndex()).toBe(0);
    });

    it('nút xoá đưa giá trị về null và KHÔNG mở danh sách', () => {
      h().ctrl.setValue(101);
      on();
      const clear = el.querySelector('button[aria-label="Xoá lựa chọn"]') as HTMLButtonElement;
      expect(clear).toBeTruthy();
      clear.click();
      on();
      expect(h().ctrl.value).toBeNull();
      expect(listbox()).toBeNull();
    });

    it('form disable thì hai trigger aria-disabled, bấm không mở, không có nút xoá', () => {
      h().ctrl.setValue(101);
      h().ctrl.disable();
      on();
      expect(parentTrigger().getAttribute('aria-disabled')).toBe('true');
      expect(childTrigger().getAttribute('aria-disabled')).toBe('true');
      expect(parentTrigger().getAttribute('tabindex')).toBe('-1');
      parentTrigger().click();
      childTrigger().click();
      on();
      expect(listbox()).toBeNull();
      expect(el.querySelector('button[aria-label="Xoá lựa chọn"]')).toBeNull();
    });
  });

  describe('bàn phím', () => {
    beforeEach(() => {
      h().grade.set(10);
      on();
    });

    it('↓ mở, ↓ đi tiếp, BỎ QUA mục vô hiệu, vòng về đầu; Enter chọn', () => {
      childTrigger().focus();
      key(childTrigger(), 'ArrowDown');
      expect(listbox()).toBeTruthy();
      expect(cmp.activeIndex()).toBe(-1);

      key(childTrigger(), 'ArrowDown'); // 10A1
      expect(cmp.activeIndex()).toBe(0);
      key(childTrigger(), 'ArrowDown'); // 10A2
      key(childTrigger(), 'ArrowDown'); // 10A3 vô hiệu → 10 Chuyên Hoá
      expect(cmp.activeIndex()).toBe(3);
      key(childTrigger(), 'ArrowDown'); // vòng về 10A1
      expect(cmp.activeIndex()).toBe(0);
      key(childTrigger(), 'ArrowUp'); // vòng ngược về cuối
      expect(cmp.activeIndex()).toBe(3);

      key(childTrigger(), 'Enter');
      expect(h().ctrl.value).toBe(104);
      expect(listbox()).toBeNull();
    });

    it('↑ khi chưa đánh dấu nhảy tới mục CUỐI, không bỏ qua nó', () => {
      key(childTrigger(), 'ArrowDown');
      key(childTrigger(), 'ArrowUp');
      expect(cmp.activeIndex()).toBe(3);
    });

    it('mở lại thì đánh dấu đúng mục đang chọn', () => {
      h().ctrl.setValue(102);
      on();
      key(childTrigger(), 'Enter');
      expect(cmp.activeIndex()).toBe(1);
    });

    it('Escape đóng và trả focus về trigger', () => {
      key(parentTrigger(), 'Enter');
      expect(listbox()).toBeTruthy();
      key(parentTrigger(), 'Escape');
      expect(listbox()).toBeNull();
      expect(document.activeElement).toBe(parentTrigger());
    });

    /**
     * Ngăn xếp Escape nghe ở pha CAPTURE trên `document` và chặn lan truyền,
     * nên phím Escape trong ô tìm KHÔNG tới `onKeyDown`. Trả focus phải nằm
     * trong hàm đóng đã đăng ký — không thì ô tìm biến mất, focus rơi về body.
     */
    it('Escape trong ô tìm của bên con: đóng và trả focus về trigger con', () => {
      childTrigger().click();
      on();
      const input = childTrigger().querySelector('input') as HTMLInputElement;
      expect(document.activeElement).toBe(input);
      key(input, 'Escape');
      expect(listbox()).toBeNull();
      expect(document.activeElement).toBe(childTrigger());
    });

    it('Space mở bên KHÔNG tìm được (cha), không mở bên tìm được (con)', () => {
      key(parentTrigger(), ' ');
      expect(parentTrigger().getAttribute('aria-expanded')).toBe('true');
      cmp.close();
      on();
      key(childTrigger(), ' ');
      expect(childTrigger().getAttribute('aria-expanded')).toBe('false');
    });

    it('→ / ← chuyển focus giữa trigger cha và con khi đang đóng', () => {
      parentTrigger().focus();
      key(parentTrigger(), 'ArrowRight');
      expect(document.activeElement).toBe(childTrigger());
      key(childTrigger(), 'ArrowLeft');
      expect(document.activeElement).toBe(parentTrigger());
    });
  });

  describe('lớp nổi treo ở body', () => {
    it('panel nằm trong .ol-overlay-container, KHÔNG trong host', () => {
      parentTrigger().click();
      on();
      expect(el.querySelector('[role=listbox]')).toBeNull();
      expect(listbox()!.closest('.ol-overlay-container')).toBeTruthy();
    });

    it('bấm ra ngoài thì đóng, phát closed', () => {
      parentTrigger().click();
      on();
      document.body.click();
      on();
      expect(listbox()).toBeNull();
      expect(h().closedSides).toEqual(['parent']);
    });

    it('bấm vào CHÍNH panel (ngoài host) thì KHÔNG đóng', () => {
      parentTrigger().click();
      on();
      // Bấm vào hộp bọc, không vào mục — mục tự chặn nổi bọt nên sẽ qua vì lý do khác.
      const panel = listbox()!.parentElement as HTMLElement;
      expect(el.contains(panel)).toBe(false);
      panel.click();
      on();
      expect(listbox()).toBeTruthy();
    });

    /**
     * Chuyển cha → con giữ NGUYÊN phần tử panel; phải gỡ lớp Escape của bên
     * cha trước khi đăng ký bên con. Sót lại thì lớp ma nằm trên cùng ngăn
     * xếp và nuốt phím Escape của lớp bên dưới (ví dụ modal chứa ô này).
     */
    it('chuyển cha → con rồi đóng thì KHÔNG để sót lớp Escape', () => {
      const overlay = TestBed.inject(OlOverlayContainer);
      const lowerLayer = vi.fn();
      const release = overlay.register(lowerLayer);

      parentTrigger().click();
      on();
      clickOption('Khối 10');
      expect(childTrigger().getAttribute('aria-expanded')).toBe('true');
      cmp.close();
      on();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(lowerLayer).toHaveBeenCalledTimes(1);
      release();
    });

    it('đóng thì panel được gỡ khỏi container', () => {
      parentTrigger().click();
      on();
      cmp.close();
      on();
      expect(document.querySelector('.ol-overlay-container [role=listbox]')).toBeNull();
    });
  });

  describe('tìm kiếm', () => {
    it('bỏ dấu cả hai phía: gõ "hoa" ra "10 Chuyên Hoá"', () => {
      h().grade.set(10);
      on();
      childTrigger().click();
      on();
      const input = childTrigger().querySelector('input') as HTMLInputElement;
      expect(input).toBeTruthy();
      expect(document.activeElement).toBe(input);
      input.value = 'hoa';
      input.dispatchEvent(new Event('input'));
      on();
      expect(optLabels()).toEqual(['10 Chuyên Hoá']);
    });

    it('cha mặc định KHÔNG có ô tìm; bật parentSearchable thì có', () => {
      parentTrigger().click();
      on();
      expect(parentTrigger().querySelector('input')).toBeNull();
      cmp.close();
      h().parentSearchable.set(true);
      on();
      parentTrigger().click();
      on();
      const input = parentTrigger().querySelector('input') as HTMLInputElement;
      expect(input).toBeTruthy();
      input.value = 'khoi 11';
      input.dispatchEvent(new Event('input'));
      on();
      expect(optLabels()).toEqual(['Khối 11']);
    });
  });

  describe('ARIA', () => {
    it('nhóm mang nhãn ngoài, mỗi trigger có tên riêng và trỏ helper', () => {
      const group = el.querySelector('[role=group]') as HTMLElement;
      const labelEl = document.getElementById(group.getAttribute('aria-labelledby')!);
      expect(labelEl?.textContent).toContain('Lớp');

      expect(parentTrigger().getAttribute('aria-label')).toBe('Khối');
      expect(childTrigger().getAttribute('aria-label')).toBe('Lớp');
      const helper = document.getElementById(childTrigger().getAttribute('aria-describedby')!);
      expect(helper?.textContent).toContain('Chọn khối trước');
      expect(parentTrigger().getAttribute('aria-required')).toBe('true');
      expect(parentTrigger().getAttribute('aria-invalid')).toBeNull();

      h().state.set('error');
      on();
      expect(childTrigger().getAttribute('aria-invalid')).toBe('true');
    });

    it('aria-expanded / aria-controls / aria-activedescendant chỉ ở trigger đang mở', () => {
      h().ctrl.setValue(102);
      on();
      key(childTrigger(), 'Enter');
      const lb = listbox()!;
      expect(childTrigger().getAttribute('aria-expanded')).toBe('true');
      expect(childTrigger().getAttribute('aria-controls')).toBe(lb.id);
      expect(parentTrigger().getAttribute('aria-controls')).toBeNull();

      const activeId = childTrigger().getAttribute('aria-activedescendant')!;
      expect(document.getElementById(activeId)?.textContent).toContain('10A2');
      expect(parentTrigger().getAttribute('aria-activedescendant')).toBeNull();
    });

    it('mục có aria-selected và aria-disabled đúng', () => {
      h().ctrl.setValue(102);
      on();
      childTrigger().click();
      on();
      const byLabel = (l: string) => opts().find((o) => o.textContent!.trim() === l)!;
      expect(byLabel('10A2').getAttribute('aria-selected')).toBe('true');
      expect(byLabel('10A1').getAttribute('aria-selected')).toBe('false');
      expect(byLabel('10A3').getAttribute('aria-disabled')).toBe('true');
    });
  });

  /**
   * Nhãn nổi — cùng lối `ol-select`: nhãn nằm TRONG `ol-field-frame`, nổi khi
   * có cha HOẶC con, khi panel mở, hoặc khi focus ở trong khung.
   *
   * jsdom không có kích thước nên `measure()` của khung thoát sớm — test xét
   * thuộc tính `data-floated` và PHẦN TỬ được đo, không xét toạ độ.
   */
  describe('nhãn nổi', () => {
    const frame = () => el.querySelector('ol-field-frame') as HTMLElement;
    const shell = () => frame().firstElementChild as HTMLElement;
    const floatLabel = () => frame().querySelector('label') as HTMLLabelElement | null;
    const floated = () => shell().hasAttribute('data-floated');
    /** Đúng bộ chọn `OlFieldFrame.measure()` dùng — phần tử ĐẦU TIÊN là thứ được đo. */
    const measured = () =>
      frame().querySelector(
        '[data-ol-field-text], input:not([type=hidden]):not([type=file]), textarea',
      );

    beforeEach(() => {
      h().floating.set(true);
      on();
    });

    it('đối chứng âm: tắt thì nhãn ngoài như cũ, khung KHÔNG có nhãn, không đè class', () => {
      h().floating.set(false);
      on();
      expect(el.querySelector('ol-field-label')).toBeTruthy();
      expect(floatLabel()).toBeNull();
      expect(shell().className).toBe('');
    });

    it('nhãn nằm TRONG ol-field-frame, KHÔNG có ol-field-label; nhóm vẫn trỏ aria-labelledby tới nó', () => {
      expect(el.querySelector('ol-field-label')).toBeNull();
      const lbl = floatLabel()!;
      expect(lbl).toBeTruthy();
      expect(lbl.textContent).toContain('Lớp');
      // Khung ô nằm trong khung nổi và mang class mà khung đè lên.
      const box = el.querySelector('[role=group]') as HTMLElement;
      expect(frame().contains(box)).toBe(true);
      expect(box.classList.contains('ol-field-box')).toBe(true);
      expect(box.getAttribute('aria-labelledby')).toBe(lbl.id);
      expect(lbl.getAttribute('for')).toBe(parentTrigger().id);
    });

    it('outlined: khung đè nền trắng, tắt vòng focus; filled/standard có hàng nhãn pt-5', () => {
      expect(shell().className).toContain('[&_.ol-field-box]:bg-neutral-primary!');
      expect(shell().className).toContain('[&_.ol-field-box]:ring-0!');
      h().floatingVariant.set('filled');
      on();
      expect(shell().classList.contains('pt-5')).toBe(true);
      expect(shell().className).toContain('[&_.ol-field-box]:border-b-2!');
      h().floatingVariant.set('standard');
      on();
      expect(shell().classList.contains('pt-5')).toBe(true);
      expect(shell().className).toContain('[&_.ol-field-box]:bg-transparent!');
    });

    it('cả hai trống, không focus: nhãn NẰM YÊN và hai placeholder bị ẩn', () => {
      expect(floated()).toBe(false);
      expect(shell().className).toContain('[&_[data-ol-field-placeholder]]:invisible');
      expect(el.querySelectorAll('[data-ol-field-placeholder]').length).toBe(2);
    });

    it('có cha thì nổi; bỏ cha thì nằm yên; cha = 0 vẫn tính là có giá trị', () => {
      h().grade.set(10);
      on();
      expect(floated()).toBe(true);
      h().grade.set(null);
      on();
      expect(floated()).toBe(false);
      h().grade.set(0);
      on();
      expect(floated()).toBe(true);
    });

    it('chỉ ghi giá trị con (form sửa) thì nổi', () => {
      h().ctrl.setValue(102);
      on();
      expect(floated()).toBe(true);
      expect(h().grade()).toBe(10);
    });

    it('panel mở thì nổi; đóng mà focus còn ở trigger vẫn nổi; rời focus thì nằm yên', () => {
      parentTrigger().click();
      on();
      expect(listbox()).toBeTruthy();
      expect(floated()).toBe(true);
      cmp.close();
      on();
      expect(document.activeElement).toBe(parentTrigger());
      expect(floated()).toBe(true);
      parentTrigger().blur();
      on();
      expect(floated()).toBe(false);
    });

    it('bấm nhãn thì focus trigger CHA, KHÔNG mở danh sách', () => {
      floatLabel()!.click();
      on();
      expect(document.activeElement).toBe(parentTrigger());
      expect(parentTrigger().getAttribute('aria-expanded')).toBe('false');
      expect(listbox()).toBeNull();
      expect(floated()).toBe(true);
    });

    it('required: nhãn nổi có dấu * (aria-hidden)', () => {
      const star = floatLabel()!.querySelector('span[aria-hidden="true"]');
      expect(star?.textContent?.trim()).toBe('*');
    });

    it('khung đo vị trí nhãn từ trigger CHA — kể cả khi ô tìm inline của bên con đang mở', () => {
      expect(measured()).toBe(parentTrigger());
      h().grade.set(10);
      on();
      childTrigger().click();
      on();
      expect(childTrigger().querySelector('input')).toBeTruthy();
      expect(measured()).toBe(parentTrigger());
    });

    it('lối panel: trigger không có input, khung vẫn đo trigger CHA', () => {
      h().searchPosition.set('panel');
      h().parentSearchable.set(true);
      on();
      parentTrigger().click();
      on();
      expect(parentTrigger().querySelector('input')).toBeNull();
      expect(measured()).toBe(parentTrigger());
    });
  });

  /** `searchPosition="panel"` — ô tìm ở đầu panel, trigger giữ nhãn đang chọn. */
  describe('ô tìm trong panel', () => {
    const panelInput = () => queryOverlay<HTMLInputElement>(el, 'input');
    const type = (input: HTMLInputElement, text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      on();
    };

    beforeEach(() => {
      h().searchPosition.set('panel');
      h().ctrl.setValue(102);
      on();
    });

    it('ô tìm nằm ở ĐẦU panel trong .ol-overlay-container, có icon, nhận focus khi mở', () => {
      childTrigger().click();
      on();
      const input = panelInput()!;
      expect(input).toBeTruthy();
      expect(el.contains(input)).toBe(false);
      expect(input.closest('.ol-overlay-container')).toBeTruthy();
      // Đứng TRƯỚC listbox và NGOÀI nó (con của listbox chỉ được là option).
      const lb = listbox()!;
      expect(lb.contains(input)).toBe(false);
      expect(input.compareDocumentPosition(lb) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(input.parentElement!.querySelector('ol-icon svg')).toBeTruthy();
      expect(childTrigger().querySelector('input')).toBeNull();
      expect(document.activeElement).toBe(input);
    });

    it('trigger GIỮ nhãn đang chọn trong lúc gõ tìm', () => {
      childTrigger().click();
      on();
      type(panelInput()!, '11');
      expect(childTrigger().textContent).toContain('10A2');
      expect(parentTrigger().textContent).toContain('Khối 10');
    });

    it('lọc bỏ dấu ở cả hai bên', () => {
      childTrigger().click();
      on();
      type(panelInput()!, 'hoa');
      expect(optLabels()).toEqual(['10 Chuyên Hoá']);
      cmp.close();
      h().parentSearchable.set(true);
      on();
      parentTrigger().click();
      on();
      const input = panelInput()!;
      expect(document.activeElement).toBe(input);
      type(input, 'khoi 11');
      expect(optLabels()).toEqual(['Khối 11']);
      expect(parentTrigger().textContent).toContain('Khối 10');
    });

    it('↓ / Enter gõ trong ô tìm của panel: bỏ qua mục vô hiệu, chọn, đóng, focus về trigger', () => {
      childTrigger().click();
      on();
      const input = panelInput()!;
      expect(cmp.activeIndex()).toBe(1); // 10A2 đang chọn
      key(input, 'ArrowDown');
      expect(cmp.activeIndex()).toBe(3); // bỏ qua 10A3 (vô hiệu)
      expect(
        document.getElementById(input.getAttribute('aria-activedescendant')!)?.textContent,
      ).toContain('10 Chuyên Hoá');
      key(input, 'ArrowUp');
      expect(cmp.activeIndex()).toBe(1);
      key(input, 'ArrowDown');
      key(input, 'Enter');
      expect(h().ctrl.value).toBe(104);
      expect(listbox()).toBeNull();
      expect(document.activeElement).toBe(childTrigger());
    });

    it('Escape trong ô tìm của panel (qua ngăn xếp Escape): đóng, focus về trigger', () => {
      childTrigger().click();
      on();
      key(panelInput()!, 'Escape');
      expect(listbox()).toBeNull();
      expect(document.activeElement).toBe(childTrigger());
    });

    it('bấm vào ô tìm / hộp bọc ô tìm KHÔNG đóng panel; mousedown trên ô tìm không bị chặn', () => {
      childTrigger().click();
      on();
      const input = panelInput()!;
      const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
      input.dispatchEvent(down);
      expect(down.defaultPrevented).toBe(false);
      const wrapDown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
      input.parentElement!.dispatchEvent(wrapDown);
      expect(wrapDown.defaultPrevented).toBe(true);
      input.click();
      on();
      input.parentElement!.click();
      on();
      expect(listbox()).toBeTruthy();
    });

    /**
     * Chuyển cha → con ở lối panel: `@if` của ô tìm vẫn đúng nên GIỮ NGUYÊN
     * phần tử `<input>`, còn panel bị gỡ rồi neo lại (mất focus). Ô tìm phải
     * được xoá chữ và nhận focus lại, danh sách là lớp của khối mới.
     */
    it('chọn khối bằng bàn phím ở ô tìm panel: mở danh sách con, ô tìm trống và có focus', () => {
      h().ctrl.setValue(null);
      h().grade.set(null);
      h().parentSearchable.set(true);
      on();
      parentTrigger().click();
      on();
      type(panelInput()!, 'khoi 11');
      key(panelInput()!, 'Enter');
      expect(h().grade()).toBe(11);
      expect(childTrigger().getAttribute('aria-expanded')).toBe('true');
      const input = panelInput()!;
      expect(document.activeElement).toBe(input);
      expect(input.value).toBe('');
      expect(optLabels()).toEqual(['11A1', '11A2']);
    });

    it('lối inline (mặc định) KHÔNG có ô tìm trong panel', () => {
      h().searchPosition.set('inline');
      on();
      childTrigger().click();
      on();
      expect(childTrigger().querySelector('input')).toBeTruthy();
      expect(listbox()!.parentElement!.querySelectorAll('input').length).toBe(0);
    });
  });

  describe('đa chọn (multiple)', () => {
    beforeEach(() => {
      h().multiple.set(true);
      on();
    });

    const removeBtn = (label: string) =>
      el.querySelector(`button[aria-label="Gỡ ${label}"]`) as HTMLButtonElement | null;
    const clearBtn = () =>
      el.querySelector('button[aria-label="Xoá lựa chọn"]') as HTMLButtonElement | null;

    it('bấm mục là bật/tắt, panel GIỮ MỞ, focus và mục đánh dấu ở nguyên chỗ, form nhận MẢNG', () => {
      h().grade.set(10);
      on();
      childTrigger().click();
      on();
      const focused = document.activeElement;
      expect(focused).toBe(childTrigger().querySelector('input'));
      const idx = cmp.activeIndex();

      clickOption('10A1');
      expect(h().ctrl.value).toEqual([101]);
      clickOption('10A2');
      expect(h().ctrl.value).toEqual([101, 102]);
      expect(listbox()).toBeTruthy();
      expect(document.activeElement).toBe(focused);
      expect(cmp.activeIndex()).toBe(idx);

      clickOption('10A1');
      expect(h().ctrl.value).toEqual([102]);
      expect(listbox()).toBeTruthy();
      expect(h().closedSides).toEqual([]);
      expect(h().ctrl.touched).toBe(true);

      const sel = opts().map((o) => o.getAttribute('aria-selected'));
      expect(sel).toEqual(['false', 'true', 'false', 'false']);
      // Mục đã chọn có dấu check như `ol-select` đa chọn.
      expect(opts()[1].querySelector('ol-icon[name="check"]')).toBeTruthy();
      expect(opts()[0].querySelector('ol-icon[name="check"]')).toBeNull();
    });

    it('Enter trên mục đang đánh dấu cũng bật/tắt, panel giữ mở, mục đánh dấu không nhảy', () => {
      h().grade.set(10);
      on();
      childTrigger().click();
      on();
      const input = childTrigger().querySelector('input') as HTMLInputElement;
      key(input, 'ArrowDown');
      expect(cmp.activeIndex()).toBe(0);
      key(input, 'Enter');
      expect(h().ctrl.value).toEqual([101]);
      expect(listbox()).toBeTruthy();
      expect(cmp.activeIndex()).toBe(0);
      key(input, 'Enter');
      expect(h().ctrl.value).toEqual([]);
      expect(listbox()).toBeTruthy();
    });

    it('mục vô hiệu KHÔNG bật được', () => {
      h().ctrl.setValue([101]);
      on();
      childTrigger().click();
      on();
      clickOption('10A3');
      expect(h().ctrl.value).toEqual([101]);
      expect(listbox()).toBeTruthy();
    });

    it('đổi khối thì xoá về [] (không về null); chọn LẠI khối cũ thì giữ mảng', () => {
      h().ctrl.setValue([101, 102]);
      on();
      expect(h().grade()).toBe(10);

      parentTrigger().click();
      on();
      clickOption('Khối 10');
      expect(h().ctrl.value).toEqual([101, 102]);

      parentTrigger().click();
      on();
      clickOption('Khối 11');
      expect(h().ctrl.value).toEqual([]);
      expect(h().parentChanges).toEqual([11]);
      expect(optLabels()).toEqual(['11A1', '11A2']);
    });

    it('nút xoá đưa về [] và KHÔNG mở danh sách', () => {
      h().ctrl.setValue([101, 102]);
      on();
      clearBtn()!.click();
      on();
      expect(h().ctrl.value).toEqual([]);
      expect(listbox()).toBeNull();
      expect(clearBtn()).toBeNull();
    });

    it('form ghi null / undefined thì value là []; mảng rỗng tính là CHƯA CHỌN', () => {
      h().ctrl.setValue([101]);
      on();
      h().ctrl.setValue(null);
      on();
      expect(cmp.value()).toEqual([]);
      h().ctrl.setValue(undefined);
      on();
      expect(cmp.value()).toEqual([]);

      expect(cmp.hasChild()).toBe(false);
      expect(clearBtn()).toBeNull();
      const ph = childTrigger().querySelector('[data-ol-field-placeholder]');
      expect(ph?.textContent?.trim()).toBe('Chọn...');
    });

    it('mảng rỗng: nhãn nổi NẰM YÊN như khi chưa chọn', () => {
      h().floating.set(true);
      h().ctrl.setValue([]);
      on();
      expect(cmp.hasChild()).toBe(false);
      h().ctrl.setValue([101]);
      on();
      expect(cmp.hasChild()).toBe(true);
    });

    it('tự điền khối từ phần tử ĐẦU TIÊN tra ra được mục con', () => {
      h().ctrl.setValue([999, 112, 101]);
      on();
      expect(h().grade()).toBe(11);
      expect(parentTrigger().textContent).toContain('Khối 11');
    });

    it('trigger con hiện mỗi giá trị một chip; bấm × gỡ đúng chip và KHÔNG mở danh sách', () => {
      h().ctrl.setValue([101, 104]);
      on();
      const text = childTrigger().textContent!;
      expect(text).toContain('10A1');
      expect(text).toContain('10 Chuyên Hoá');
      expect(removeBtn('10A1')).toBeTruthy();
      expect(removeBtn('10 Chuyên Hoá')).toBeTruthy();

      removeBtn('10A1')!.click();
      on();
      expect(h().ctrl.value).toEqual([104]);
      expect(removeBtn('10A1')).toBeNull();
      expect(listbox()).toBeNull();
    });

    it('chip vẫn hiện khi ô tìm inline đang mở', () => {
      h().ctrl.setValue([101]);
      on();
      childTrigger().click();
      on();
      expect(childTrigger().querySelector('input')).toBeTruthy();
      expect(removeBtn('10A1')).toBeTruthy();
    });

    it('Backspace khi ô tìm TRỐNG gỡ chip cuối; ô tìm còn chữ thì không', () => {
      h().ctrl.setValue([101, 102]);
      on();
      childTrigger().click();
      on();
      const input = childTrigger().querySelector('input') as HTMLInputElement;
      input.value = '10';
      input.dispatchEvent(new Event('input'));
      on();
      key(input, 'Backspace');
      expect(h().ctrl.value).toEqual([101, 102]);

      input.value = '';
      input.dispatchEvent(new Event('input'));
      on();
      key(input, 'Backspace');
      expect(h().ctrl.value).toEqual([101]);
    });

    it('form disable thì chip KHÔNG có nút gỡ', () => {
      h().ctrl.setValue([101]);
      h().ctrl.disable();
      on();
      expect(childTrigger().textContent).toContain('10A1');
      expect(removeBtn('10A1')).toBeNull();
    });

    it('mở lại thì đánh dấu mục đã chọn ĐẦU TIÊN theo thứ tự danh sách', () => {
      h().ctrl.setValue([104, 102]);
      on();
      childTrigger().click();
      on();
      expect(cmp.activeIndex()).toBe(1);
    });

    it('listbox con có aria-multiselectable="true"; listbox cha và chế độ đơn thì không', () => {
      h().grade.set(10);
      on();
      childTrigger().click();
      on();
      expect(listbox()!.getAttribute('aria-multiselectable')).toBe('true');
      cmp.close();
      on();

      parentTrigger().click();
      on();
      expect(listbox()!.getAttribute('aria-multiselectable')).toBeNull();
      cmp.close();
      on();

      h().multiple.set(false);
      on();
      childTrigger().click();
      on();
      expect(listbox()!.getAttribute('aria-multiselectable')).toBeNull();
    });
  });
});

describe('OlCascadeSelect — multiple bật từ lần dựng đầu', () => {
  afterEach(() => {
    clearOverlayContainer();
    TestBed.resetTestingModule();
  });

  it('writeValue(null) lúc form khởi tạo đã ra [] — input multiple có trước writeValue', async () => {
    await TestBed.configureTestingModule({ imports: [MultiHost] }).compileComponents();
    const mf = TestBed.createComponent(MultiHost);
    mf.detectChanges();
    const mc: OlCascadeSelect = mf.debugElement.query(
      By.directive(OlCascadeSelect),
    ).componentInstance;
    expect(mc.value()).toEqual([]);
    expect(mc.hasChild()).toBe(false);
    mf.destroy();
  });
});

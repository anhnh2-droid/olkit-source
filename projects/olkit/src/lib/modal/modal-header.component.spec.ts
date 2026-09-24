import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlModalHeader } from './modal-header.component';
import { OlDrawerHeader } from '../drawer/drawer-header.component';
import { OlModal } from './modal.component';

/**
 * Spec cho `ol-modal-header` và `ol-drawer-header` sau đợt làm phẳng
 * (2026-09-23). Ba nhóm ràng buộc:
 *
 *  1. **Icon** — Figma `Type=Icon + Heading & helper text` (#1149:71412) đã vẽ
 *     sẵn nhưng code chưa hiện thực. Rỗng thì không được để lại thẻ trống.
 *  2. **Tên mô tả phụ** — `description` là tên chính; `supportingText` (modal)
 *     và `helperText` (drawer) là bí danh cũ. Luật: cái nào được TRUYỀN thì
 *     thắng. Đây chính là chỗ `ol-badge` từng làm sai — nó so với giá trị mặc
 *     định nên truyền cả hai thì một cái bị nuốt im lặng.
 *  3. **Phẳng** — không đường kẻ. Cố ý lệch Figma, nên phải có spec khoá, nếu
 *     không đợt đối chiếu Figma sau sẽ "sửa lại cho đúng thiết kế".
 */
/**
 * `icon` là SIGNAL, không phải thuộc tính thường: hai component con dùng
 * `OnPush`, nên gán thuộc tính thường rồi `detectChanges()` KHÔNG đẩy giá trị
 * mới xuống — test đỏ trông y như component không nhận input.
 */
@Component({
  standalone: true,
  imports: [OlModalHeader],
  template: `<ol-modal-header heading="Tiêu đề" [icon]="icon()" />`,
})
class ModalHeaderHost {
  readonly icon = signal('');
}

@Component({
  standalone: true,
  imports: [OlDrawerHeader],
  template: `<ol-drawer-header heading="Tiêu đề" [icon]="icon()" />`,
})
class DrawerHeaderHost {
  readonly icon = signal('');
}

describe('OlModalHeader — icon, mô tả phụ, phẳng', () => {
  let fixture: ComponentFixture<OlModalHeader>;

  const el = () => fixture.nativeElement as HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlModalHeader] }).compileComponents();
    fixture = TestBed.createComponent(OlModalHeader);
    fixture.detectChanges();
  });

  it('không đặt icon thì KHÔNG dựng khung — đối chứng âm', () => {
    setInputs({ heading: 'Xác nhận' });

    expect(el().querySelector('ol-icon-shape')).toBeNull();
    // ĐỐI CHỨNG DƯƠNG: tiêu đề vẫn render, không phải test đo nhầm chỗ
    expect(el().textContent).toContain('Xác nhận');
  });

  /**
   * Bốn số Figma #1149:71412: khung 48px · bo 12px · icon 28px · nền
   * `bg-neutral-primary-medium` kèm viền `border-default-medium`.
   *
   * Trong `ol-icon-shape` chỉ nhánh `color="white"` có cặp nền+viền đó;
   * `gray` ra nền xám đặc KHÔNG viền. Lượt dựng đầu dùng `gray` — đo /modal
   * ra nền rgb(243,244,246) và viền 0px, lệch Figma mà build vẫn xanh.
   */
  it('đặt icon thì dựng ol-icon-shape đúng khuôn Figma', () => {
    setInputs({ heading: 'Xác nhận', icon: 'danger-triangle' });

    const shape = el().querySelector('ol-icon-shape');
    expect(shape, 'phải dựng khung — đối chứng dương').toBeTruthy();

    // `size=lg` cho khung 48px + icon 28px; `white` cho nền trắng + viền
    expect(shape!.getAttribute('size')).toBe('lg');
    expect(shape!.getAttribute('color')).toBe('white');
    expect(shape!.getAttribute('type')).toBe('square');
  });

  /**
   * Ba tên cùng nghĩa. Bản `ol-badge` hoà giải bằng cách so giá trị với mặc
   * định nên `[color]="'brand'"` + `theme="danger"` thì `color` bị nuốt. Ở đây
   * chuỗi rỗng là "không truyền", nên chỉ cần lấy cái đầu tiên khác rỗng.
   */
  it('description là tên chính', () => {
    setInputs({ description: 'Mô tả mới' });
    expect(el().textContent).toContain('Mô tả mới');
  });

  it('supportingText và helperText vẫn chạy — bí danh cũ không gãy', () => {
    setInputs({ supportingText: 'Tên cũ modal' });
    expect(el().textContent).toContain('Tên cũ modal');

    setInputs({ supportingText: '', helperText: 'Tên cũ drawer' });
    expect(el().textContent).toContain('Tên cũ drawer');
  });

  it('truyền CẢ HAI thì description thắng, bí danh KHÔNG nuốt nó', () => {
    setInputs({ description: 'Bản mới', supportingText: 'Bản cũ' });

    expect(el().textContent).toContain('Bản mới');
    expect(el().textContent).not.toContain('Bản cũ');
  });

  /**
   * Cố ý lệch Figma — Figma #1149:71403 còn `border-b border-default`. Khoá lại
   * để đợt đối chiếu sau không lặng lẽ thêm vào.
   */
  it('PHẲNG: không đường kẻ dưới, đệm 12px', () => {
    const box = el().firstElementChild as HTMLElement;

    expect([...box.classList]).toContain('p-3');
    expect([...box.classList].some((c) => c.startsWith('border-b'))).toBe(false);
  });
});

/**
 * Ba phần của hộp thoại phải cùng một con số đệm, nếu không chữ thân bài thụt
 * vào sâu hơn tiêu đề và trông như lỗi căn lề.
 *
 * Thân từng là `p-6` (24px) trong khi header/footer `p-3` — lệch đúng gấp đôi.
 * Đo /modal cổng 4201 sau khi sửa: tiêu đề · chữ thân · nút X đều cách mép
 * khung 13px (12 đệm + 1 viền), nút cuối footer cách mép PHẢI cũng 13px.
 */
describe('OlModal — ba phần cùng đệm', () => {
  it('thân bài dùng p-3 như header và footer, không phải p-6', async () => {
    await TestBed.configureTestingModule({ imports: [OlModal] }).compileComponents();
    const f = TestBed.createComponent(OlModal);
    f.componentRef.setInput('isOpen', true);
    f.detectChanges();

    const el = f.nativeElement as HTMLElement;
    const than = [...el.querySelectorAll('div')].find((d) =>
      [...d.classList].includes('space-y-4'),
    );

    expect(than, 'phải tìm được khối thân — đối chứng dương').toBeTruthy();
    expect([...than!.classList]).toContain('p-3');
    expect([...than!.classList]).not.toContain('p-6');
  });
});

describe('ol-modal-header và ol-drawer-header — cùng một khuôn', () => {
  const build = async <T>(t: new () => T): Promise<ComponentFixture<T>> => {
    await TestBed.configureTestingModule({ imports: [t as never] }).compileComponents();
    const f = TestBed.createComponent(t);
    f.detectChanges();
    return f;
  };

  afterEach(() => TestBed.resetTestingModule());

  /**
   * Hai component này vốn lệch nhau ba chỗ: tên mô tả phụ, token viền, đệm.
   * Người dùng chuyển màn từ modal sang drawer phải đổi tên input — đó là lỗi
   * API, không phải quyết định thiết kế.
   */
  it('cả hai đều nhận icon và đều dựng ol-icon-shape', async () => {
    for (const [name, host] of [
      ['modal', ModalHeaderHost],
      ['drawer', DrawerHeaderHost],
    ] as const) {
      const f = await build(host);
      const el = f.nativeElement as HTMLElement;

      // ĐỐI CHỨNG ÂM trước: chưa đặt icon thì không có khung
      expect({ name, co: !!el.querySelector('ol-icon-shape') }).toEqual({ name, co: false });

      f.componentInstance.icon.set('fire');
      f.detectChanges();
      expect({ name, co: !!el.querySelector('ol-icon-shape') }).toEqual({ name, co: true });

      TestBed.resetTestingModule();
    }
  });
});

/**
 * Ba phần của hộp thoại phải cùng một con số đệm, nếu không chữ thân bài thụt
 * vào sâu hơn tiêu đề và trông như lỗi căn lề.
 *
 * Thân từng là `p-6` (24px) trong khi header/footer `p-3` — lệch đúng gấp đôi.
 * Đo /modal cổng 4201 sau khi sửa: tiêu đề · chữ thân · nút X đều cách mép
 * khung 13px (12 đệm + 1 viền), nút cuối footer cách mép PHẢI cũng 13px.
 */
describe('OlModal — ba phần cùng đệm', () => {
  it('thân bài dùng p-3 như header và footer, không phải p-6', async () => {
    await TestBed.configureTestingModule({ imports: [OlModal] }).compileComponents();
    const f = TestBed.createComponent(OlModal);
    f.componentRef.setInput('isOpen', true);
    f.detectChanges();

    const el = f.nativeElement as HTMLElement;
    const than = [...el.querySelectorAll('div')].find((d) =>
      [...d.classList].includes('space-y-4'),
    );

    expect(than, 'phải tìm được khối thân — đối chứng dương').toBeTruthy();
    expect([...than!.classList]).toContain('p-3');
    expect([...than!.classList]).not.toContain('p-6');
  });
});

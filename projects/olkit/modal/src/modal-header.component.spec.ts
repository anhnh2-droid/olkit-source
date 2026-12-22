import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlIcon, OlIconShape } from '@edmicro/olkit-icons';
import { type OlHeaderSize } from '@edmicro/olkit/core';
import { OlModalHeader } from './modal-header.component';
import { OlDrawerHeader } from '@edmicro/olkit/drawer';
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

  /** `size`/`color` của khung icon là property binding nên không còn thuộc tính DOM — đọc từ instance. */
  const iconShape = () =>
    fixture.debugElement.query(By.directive(OlIconShape)).componentInstance as OlIconShape;
  const iconShapeSize = () => iconShape().size;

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
    expect(iconShapeSize()).toBe('lg');
    expect(iconShape().color).toBe('white');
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

    expect([...box.classList]).toEqual(
      expect.arrayContaining(['p-3', 'px-[var(--ol-overlay-padding,0.75rem)]']),
    );
    expect([...box.classList].some((c) => c.startsWith('border-b'))).toBe(false);
  });

  /**
   * Thang cỡ cả phần đầu. `base` PHẢI ra đúng số trước khi có input này —
   * khung icon 48px, tiêu đề `text-xl`, nút đóng 36px — nếu không mọi modal
   * đang chạy đổi dáng mà không ai sửa gì.
   */
  describe('thang cỡ size', () => {
    const EXPECTED: Record<
      OlHeaderSize,
      { shape: string; heading: string; description: string; button: string; closeIcon: string }
    > = {
      sm: {
        shape: 'base',
        heading: 'text-lg',
        description: 'text-sm',
        button: 'h-8',
        closeIcon: 'xs',
      },
      base: {
        shape: 'lg',
        heading: 'text-xl',
        description: 'text-sm',
        button: 'h-9',
        closeIcon: 'sm',
      },
      lg: {
        shape: 'xl',
        heading: 'text-2xl',
        description: 'text-base',
        button: 'h-10',
        closeIcon: 'sm',
      },
    };

    const read = () => {
      const heading = el().querySelector('h3')!;
      const button = el().querySelector('button[data-ol-dismiss]')!;
      return {
        shape: iconShapeSize(),
        heading: [...heading.classList],
        description: [...el().querySelector('p')!.classList],
        button: [...button.classList],
        // Phải lọc trong nút: `ol-icon-shape` cũng chứa một `ol-icon` và đứng trước
        closeIcon: fixture.debugElement
          .query(By.css('button[data-ol-dismiss]'))
          .query(By.directive(OlIcon)).componentInstance.size,
      };
    };

    it('mặc định là base — khung icon lg + tiêu đề text-xl như trước', () => {
      setInputs({ heading: 'Tiêu đề', icon: 'fire' });

      expect(iconShapeSize()).toBe('lg');
      expect([...el().querySelector('h3')!.classList]).toContain('text-xl');
    });

    for (const size of ['sm', 'base', 'lg'] as const) {
      it(`size="${size}" ra đúng số trong thang`, () => {
        setInputs({ heading: 'Tiêu đề', icon: 'fire', description: 'Mô tả', size });
        const got = read();
        const want = EXPECTED[size];

        expect(got.shape).toBe(want.shape);
        expect(got.heading).toContain(want.heading);
        // Tiêu đề vẫn giữ phần khung chung, không chỉ còn cỡ chữ
        expect(got.heading).toEqual(
          expect.arrayContaining(['truncate', 'font-bold', 'text-heading']),
        );
        expect(got.description).toContain(want.description);
        expect(got.button).toContain(want.button);
        // Class tĩnh của nút không bị binding cỡ ghi đè
        expect(got.button).toContain('inline-flex');
        expect(got.closeIcon).toBe(want.closeIcon);
      });
    }
  });

  describe('căn dọc hàng', () => {
    const row = () => [...(el().firstElementChild as HTMLElement).classList];

    it('chỉ có tiêu đề thì items-center', () => {
      setInputs({ heading: 'Tiêu đề', icon: 'fire' });

      expect(row()).toContain('items-center');
      expect(row()).not.toContain('items-start');
    });

    it('có mô tả thì items-start — mô tả dài xuống dòng', () => {
      setInputs({ heading: 'Tiêu đề', icon: 'fire', description: 'Mô tả' });

      expect(row()).toContain('items-start');
      expect(row()).not.toContain('items-center');
    });

    it('bí danh cũ cũng tính là có mô tả', () => {
      setInputs({ heading: 'Tiêu đề', helperText: 'Mô tả cũ' });

      expect(row()).toContain('items-start');
    });
  });

  /**
   * Trước đây muốn khung icon nền nhạt không viền (hộp thoại xác nhận) thì nơi
   * dùng phải `::ng-deep` đè vào `ol-icon-shape`.
   */
  describe('iconColor', () => {
    it('mặc định white — giữ đúng khuôn Figma', () => {
      setInputs({ heading: 'Tiêu đề', icon: 'fire' });
      expect(iconShape().color).toBe('white');
    });

    it('iconColor="brand" chuyển xuống ol-icon-shape', () => {
      setInputs({ heading: 'Tiêu đề', icon: 'fire', iconColor: 'brand' });
      expect(iconShape().color).toBe('brand');
    });
  });
});

@Component({
  standalone: true,
  imports: [OlModalHeader],
  template: `
    <ol-modal-header heading="Tiêu đề">
      <span headingSuffix class="badge">Mới</span>
      <p class="noi-dung">Nội dung thường</p>
    </ol-modal-header>
  `,
})
class HeadingSuffixHost {}

@Component({
  standalone: true,
  imports: [OlModalHeader],
  template: `<ol-modal-header heading="Tiêu đề" />`,
})
class NoSuffixHost {}

describe('OlModalHeader — khe [headingSuffix]', () => {
  const render = async <T>(host: new () => T) => {
    await TestBed.configureTestingModule({ imports: [host as never] }).compileComponents();
    const f = TestBed.createComponent(host);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('badge nằm CÙNG HÀNG với thẻ h, ngay sau nó', async () => {
    const el = await render(HeadingSuffixHost);
    const h3 = el.querySelector('h3')!;
    const badge = el.querySelector('.badge')!;

    expect(badge, 'phải chiếu được badge — đối chứng dương').toBeTruthy();
    const row = h3.parentElement!;
    expect(row.contains(badge)).toBe(true);
    expect(row.classList).toContain('items-center');
    // badge đứng sau thẻ h trong hàng
    expect(h3.compareDocumentPosition(badge) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // thẻ h phải co được để truncate còn cắt
    expect(h3.classList).toContain('min-w-0');
  });

  it('nội dung thường vẫn xuống DƯỚI tiêu đề, không lọt vào khe suffix', async () => {
    const el = await render(HeadingSuffixHost);
    const row = el.querySelector('h3')!.parentElement!;
    const noiDung = el.querySelector('.noi-dung')!;

    expect(noiDung, 'phải chiếu được nội dung — đối chứng dương').toBeTruthy();
    expect(row.contains(noiDung)).toBe(false);
    expect(row.compareDocumentPosition(noiDung) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  /**
   * Không chiếu gì thì khung khe phải rỗng THẬT (không cả nút chữ trắng) để
   * `empty:hidden` ẩn nó — nếu không nó vẫn chiếm `gap-2` cạnh tiêu đề.
   */
  it('không có suffix thì khung khe rỗng và mang empty:hidden', async () => {
    const el = await render(NoSuffixHost);
    const slot = el.querySelector('h3')!.nextElementSibling as HTMLElement;

    expect(slot.childNodes.length).toBe(0);
    expect(slot.classList).toContain('empty:hidden');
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
  it('thân bài cùng đệm --ol-overlay-padding (mặc định 12px) như header và footer', async () => {
    await TestBed.configureTestingModule({ imports: [OlModal] }).compileComponents();
    const f = TestBed.createComponent(OlModal);
    f.componentRef.setInput('isOpen', true);
    f.detectChanges();

    const el = f.nativeElement as HTMLElement;
    const than = [...el.querySelectorAll('div')].find((d) =>
      [...d.classList].includes('space-y-4'),
    );

    expect(than, 'phải tìm được khối thân — đối chứng dương').toBeTruthy();
    expect([...than!.classList]).toEqual(
      expect.arrayContaining(['p-3', 'px-[var(--ol-overlay-padding,0.75rem)]']),
    );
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
  it('thân bài cùng đệm --ol-overlay-padding (mặc định 12px) như header và footer', async () => {
    await TestBed.configureTestingModule({ imports: [OlModal] }).compileComponents();
    const f = TestBed.createComponent(OlModal);
    f.componentRef.setInput('isOpen', true);
    f.detectChanges();

    const el = f.nativeElement as HTMLElement;
    const than = [...el.querySelectorAll('div')].find((d) =>
      [...d.classList].includes('space-y-4'),
    );

    expect(than, 'phải tìm được khối thân — đối chứng dương').toBeTruthy();
    expect([...than!.classList]).toEqual(
      expect.arrayContaining(['p-3', 'px-[var(--ol-overlay-padding,0.75rem)]']),
    );
    expect([...than!.classList]).not.toContain('p-6');
  });
});

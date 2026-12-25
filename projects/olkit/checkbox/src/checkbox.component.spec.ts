import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlCheckbox } from './checkbox.component';

/**
 * Khoá theo Figma `ol-checkbox` (13 variant, Type × Size × Status × Checked).
 * Ô đánh dấu: 16×16px, bo góc 4px.
 *   Initial   nền bg-neutral-primary-medium · viền border-default-strong #E5E7EB
 *   Checked   nền bg-brand     #2B4182 · viền border-brand
 *   Disabled  nền #F9FAFB      · viền border-light #F3F4F6
 */
describe('OlCheckbox', () => {
  let fixture: ComponentFixture<OlCheckbox>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlCheckbox] }).compileComponents();
    fixture = TestBed.createComponent(OlCheckbox);
  });

  /** Ô vuông đánh dấu (không phải khung bọc ngoài). */
  const control = () =>
    (fixture.nativeElement as HTMLElement).querySelector(
      'div.border.flex.items-center.justify-center',
    ) as HTMLElement;

  it('bo góc 4px — rounded-xs, không phải rounded (8px)', () => {
    fixture.detectChanges();
    const classes = control().classList;
    expect(classes.contains('rounded-xs')).toBe(true);
    expect(classes.contains('rounded')).toBe(false);
  });

  it('kích thước 16px ở size mặc định', () => {
    fixture.detectChanges();
    expect(control().classList.contains('w-4')).toBe(true);
    expect(control().classList.contains('h-4')).toBe(true);
  });

  it('chưa chọn — nền trắng, viền token border-default-strong', () => {
    fixture.detectChanges();
    const classes = control().classList;
    expect(classes.contains('bg-neutral-primary-medium')).toBe(true);
    // Figma Initial: strokes = border-default-strong (#E5E7EB sáng / #4A5565 tối)
    expect(classes.contains('border-default-strong')).toBe(true);
    expect(classes.contains('border-gray-300')).toBe(false);
  });

  it('đã chọn — nền và viền token brand', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    const classes = control().classList;
    // Figma Checked: fills = bg-brand, strokes = border-brand
    expect(classes.contains('bg-brand')).toBe(true);
    expect(classes.contains('border-brand')).toBe(true);
  });

  it('vô hiệu hoá — token bg-neutral-secondary-strong + border-border-light', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const classes = control().classList;
    expect(classes.contains('bg-neutral-secondary-strong')).toBe(true);
    // tên class của --border-light là border-border-light (theme.css khai
    // --color-border-light); 'border-light' KHÔNG sinh CSS.
    expect(classes.contains('border-border-light')).toBe(true);
  });

  it('trạng thái nửa chọn cũng tô nền brand', () => {
    fixture.componentRef.setInput('indeterminate', true);
    fixture.detectChanges();
    expect(control().classList.contains('bg-brand')).toBe(true);
  });

  /**
   * `text-heading` từng nằm trong chuỗi `class` TĨNH của nhãn còn
   * `text-fg-disabled` gắn qua `[class.X]`, nên khi `disabled` cả hai cùng nằm
   * trên thẻ và trình duyệt chọn theo THỨ TỰ LUẬT trong file CSS — nhãn của ô
   * bị khoá vẫn đen như thường. Hai class phải LOẠI TRỪ nhau.
   */
  describe('màu chữ nhãn loại trừ theo disabled', () => {
    const COLORS = ['text-heading', 'text-fg-disabled'] as const;

    const label = () =>
      (fixture.nativeElement as HTMLElement).querySelector('span.font-medium') as HTMLElement;

    const currentColors = () => {
      const found = [...label().classList];
      return COLORS.filter((m) => found.includes(m));
    };

    /**
     * Template có HAI nhánh nhãn — `card()` và nhánh mặc định — nên phải kiểm
     * cả hai. Nhánh `card` từng bị bỏ sót: nhãn thẻ kiểu card vẫn đen khi ô đã
     * bị khoá, dù nền và viền đều đã chuyển sang trạng thái tắt.
     */
    for (const card of [false, true]) {
      it(`card=${card} · không disabled — nhãn dùng text-heading`, () => {
        fixture.componentRef.setInput('card', card);
        fixture.componentRef.setInput('label', 'Đồng ý điều khoản');
        fixture.detectChanges();

        expect({ card, color: currentColors() }).toEqual({ card, color: ['text-heading'] });
      });

      it(`card=${card} · disabled — nhãn dùng text-fg-disabled`, () => {
        fixture.componentRef.setInput('card', card);
        fixture.componentRef.setInput('label', 'Đồng ý điều khoản');
        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();

        expect({ card, color: currentColors() }).toEqual({ card, color: ['text-fg-disabled'] });
      });
    }

    it('không bao giờ có hai class màu chữ cùng lúc ở mọi tổ hợp', () => {
      for (const card of [false, true]) {
        for (const off of [false, true]) {
          fixture.componentRef.setInput('card', card);
          fixture.componentRef.setInput('label', 'Đồng ý điều khoản');
          fixture.componentRef.setInput('disabled', off);
          fixture.detectChanges();

          expect({ card, off, colorCount: currentColors().length }).toEqual({
            card,
            off,
            colorCount: 1,
          });
        }
      }
    });
  });

  /**
   * Thẻ chọn (`card=true`) bo 12px theo Figma `ol-checkbox-radio-form`
   * (#1149:54726) — mọi variant thẻ đều `cornerRadius: 12`. Thang bo góc của
   * thư viện: `--radius-md` là 12px, `--radius-xl` là **24px**. Bản trước dùng
   * `rounded-xl`, tức gấp đôi thiết kế.
   */
  it('thẻ chọn bo 12px — rounded-md, KHÔNG phải rounded-xl (24px)', () => {
    fixture.componentRef.setInput('card', true);
    fixture.detectChanges();
    const cardEl = (fixture.nativeElement as HTMLElement).querySelector('label') as HTMLElement;
    expect([...cardEl.classList]).toContain('rounded-md');
    expect([...cardEl.classList]).not.toContain('rounded-xl');
  });
});

/**
 * Icon `check`/`minus` nằm trên nền `bg-brand` đặc nhưng KHÔNG khai `color`,
 * nên `ol-icon` lấy mặc định `color="current"` → kế thừa `text-body`
 * (`#4A5565`). Đo `/checkbox-radio`: **24 icon** tương phản **1.27** trên nền
 * `#2B4182` — icon hiện ra nhưng tàng hình, để lộ nền trơn.
 *
 * `ol-stepper` làm đúng từ đầu: `<ol-icon name="check" color="white" />`.
 * Đây là 6 chỗ quên, không phải quyết định thiết kế.
 *
 * Dùng input `color` của `ol-icon`, KHÔNG đặt `text-white` cạnh thẻ — để một
 * nguồn quyết định màu icon, như stepper.
 */
describe('OlCheckbox — icon trên nền brand phải trắng', () => {
  const iconsFor = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlCheckbox);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.debugElement.queryAll(By.css('ol-icon')).map((d) => ({
      name: (d.componentInstance as { name: string }).name,
      color: (d.componentInstance as { color: string }).color,
    }));
  };

  it('check trên nền brand khai color="white"', () => {
    const icons = iconsFor({ checked: true });
    const check = icons.find((x) => x.name === 'check');
    expect(check).toBeDefined();
    expect(check!.color).toBe('white');
  });

  it('minus (indeterminate) cũng trắng — cùng nền brand', () => {
    const icons = iconsFor({ indeterminate: true });
    const minus = icons.find((x) => x.name === 'minus');
    expect(minus).toBeDefined();
    expect(minus!.color).toBe('white');
  });

  it('không chỗ nào còn để color mặc định "current"', () => {
    // ĐỐI CHỨNG DƯƠNG: phải đọc được ít nhất một icon, nếu không phép kiểm vô nghĩa
    const icons = iconsFor({ checked: true });
    expect(icons.length).toBeGreaterThan(0);
    expect(icons.filter((x) => x.color === 'current')).toEqual([]);
  });
  /**
   * Ba trạng thái loại trừ nhau, nên trong ô luôn CHỈ có tối đa một icon.
   *
   * Trước bản sửa 2026-09-15 `check` render vô điều kiện: đo /checkbox-radio
   * thấy ô "Chọn tất cả lớp học (Indeterminate)" chứa HAI icon 14px nằm cạnh
   * nhau (x=371 và x=385) trong ô rộng 16px. Ô chưa chọn cũng luôn có tick,
   * chỉ trùng màu trắng với nền trắng nên không ai thấy — đổi nền một cái là
   * lộ ngay. 1258 test cũ không cái nào bắt được vì chỉ kiểm MÀU icon, không
   * kiểm SỐ LƯỢNG.
   */
  it('chưa chọn thì không có icon nào trong ô', () => {
    expect(iconsFor({ checked: false })).toEqual([]);
  });

  it('đã chọn thì đúng một icon check, không kèm minus', () => {
    const icons = iconsFor({ checked: true });
    expect(icons.map((x) => x.name)).toEqual(['check']);
  });

  it('indeterminate thì đúng một icon minus, tick phải nhường chỗ', () => {
    // Kể cả khi checked cũng bật — một phần thắng đã chọn.
    for (const inputs of [{ indeterminate: true }, { indeterminate: true, checked: true }]) {
      expect(iconsFor(inputs).map((x) => x.name)).toEqual(['minus']);
    }
  });

  it('cả ba bố cục standalone/card/standard đều theo luật trên', () => {
    // Template lặp khối icon ba lần; sửa sót một nhánh thì ba mục trên vẫn
    // xanh vì chúng chỉ chạy nhánh mặc định (standard).
    for (const layout of [{ standalone: true }, { card: true }, {}]) {
      expect(iconsFor({ ...layout, checked: false })).toEqual([]);
      expect(iconsFor({ ...layout, checked: true }).map((x) => x.name)).toEqual(['check']);
      expect(iconsFor({ ...layout, indeterminate: true }).map((x) => x.name)).toEqual(['minus']);
    }
  });
});

describe('OlCheckbox — cờ indeterminate xuống input gốc', () => {
  /**
   * Vẽ dấu gạch mà `input.indeterminate` vẫn false thì trình đọc màn hình đọc
   * là "chưa chọn" — người dùng bàn phím và người khiếm thị nhận thông tin
   * SAI, trong khi người nhìn được thấy đúng.
   *
   * Bản cũ dùng `@ViewChild` + `effect`: effect chạy lần đầu trước
   * `ngAfterViewInit` nên phần tử còn undefined, và vì `indeterminate()` không
   * đổi về sau nên effect không chạy lại. Đo /checkbox-radio xác nhận: ô "Chọn
   * tất cả lớp học (Indeterminate)" vẽ gạch, input.indeterminate = false.
   */
  const nativeInputFor = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlCheckbox);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement.querySelector('input[type=checkbox]') as HTMLInputElement;
  };

  it('indeterminate=true đặt cờ lên input gốc ngay lần dựng đầu', () => {
    expect(nativeInputFor({ indeterminate: true }).indeterminate).toBe(true);
  });

  it('ĐỐI CHỨNG ÂM: không indeterminate thì cờ phải tắt', () => {
    // Thiếu mục này thì một cài đặt "luôn bật cờ" cũng làm mục trên xanh.
    expect(nativeInputFor({ indeterminate: false }).indeterminate).toBe(false);
    expect(nativeInputFor({ checked: true }).indeterminate).toBe(false);
  });

  it('cả ba bố cục đều đặt được cờ', () => {
    for (const layout of [{ standalone: true }, { card: true }, {}]) {
      expect(nativeInputFor({ ...layout, indeterminate: true }).indeterminate).toBe(true);
    }
  });

  it('không nhãn: căn giữa dòng và mở vùng chạm; có nhãn thì giữ nguyên', () => {
    const fixture = TestBed.createComponent(OlCheckbox);
    fixture.componentRef.setInput('ariaLabel', 'Chọn dòng');
    fixture.detectChanges();
    const label = (fixture.nativeElement as HTMLElement).querySelector('label')!;
    expect(label.classList).toContain('align-middle');
    expect(label.className).toContain('pointer-coarse:after:-inset-3.5');

    fixture.componentRef.setInput('label', 'Nhớ đăng nhập');
    fixture.detectChanges();
    expect(label.className).not.toContain('pointer-coarse');
  });
});

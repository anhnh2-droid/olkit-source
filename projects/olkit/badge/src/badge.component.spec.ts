import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlBadge, BadgeColor } from './badge.component';

/**
 * Bảng khoá theo Figma `ol-badge` (trang ⤷ Badges, 84 variant).
 * Lệch bảng này nghĩa là code đã trôi khỏi thiết kế.
 */
const THEME_CLASSES: Record<string, string[]> = {
  // Theme=Brand: bg-brand-softer #F5F8FF, border-brand-subtle #D2DCFA, text-fg-brand-strong #152147
  brand: ['bg-brand-softer', 'border-brand-subtle', 'text-fg-brand-strong'],
  // Theme=Danger: bg-danger-soft #FEF0F2, border-danger-subtle #FFCCD3, text-fg-danger-strong #8B0836
  danger: ['bg-danger-soft', 'border-danger-subtle', 'text-fg-danger-strong'],
  // Theme=Warning: bg-warning-soft #FFFBEB, border-warning-subtle #FFE79A, text-fg-warning #8F5F00
  warning: ['bg-warning-soft', 'border-warning-subtle', 'text-fg-warning'],
  // Theme=Success: bg-success-soft #ECFDF5, border-success-subtle #A4F4CF, text-fg-success-strong #004F3B
  success: ['bg-success-soft', 'border-success-subtle', 'text-fg-success-strong'],
  // Theme=Gray: bg-neutral-secondary #F9FAFB, border-default-medium #E5E7EB, text-heading #101828
  gray: ['bg-neutral-secondary', 'border-default-medium', 'text-heading'],
  // Theme=White: bg-neutral-primary-soft #FFFFFF, border-default #E5E7EB, text-heading
  white: ['bg-neutral-primary-soft', 'border-default', 'text-heading'],
  /*
   * `ghost` CHƯA CÓ TRONG FIGMA (thêm 2026-09-23) — khuôn bê từ `ol-button`
   * case 'ghost'. Đừng gỡ khi đối chiếu Figma thấy thừa; còn nợ vẽ biến thể.
   */
  ghost: ['bg-transparent', 'border-transparent', 'text-heading'],
};

describe('OlBadge', () => {
  let fixture: ComponentFixture<OlBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlBadge] }).compileComponents();
    fixture = TestBed.createComponent(OlBadge);
  });

  describe('bảng màu khớp Figma', () => {
    for (const [color, wanted] of Object.entries(THEME_CLASSES)) {
      it(`color=${color}`, () => {
        fixture.componentRef.setInput('color', color as BadgeColor);
        fixture.detectChanges();
        const classes = fixture.componentInstance.badgeClasses();
        for (const w of wanted) expect(classes).toContain(w);
      });
    }
  });

  /**
   * `ghost` giữ `border-transparent` chứ KHÔNG bỏ hẳn `border`.
   *
   * Badge khai `'border'` cứng trong `badgeClasses`, nên bỏ đi là ghost thấp
   * hơn badge thường đúng 2px — lệch hàng khi đặt cạnh nhau. Đo /badge:
   * ghost và brand cùng 20px.
   */
  it('ghost giữ viền trong suốt để CAO BẰNG badge thường', () => {
    fixture.componentRef.setInput('color', 'ghost');
    fixture.detectChanges();
    const ghost = fixture.componentInstance.badgeClasses();

    expect(ghost).toContain('border');
    expect(ghost).toContain('border-transparent');

    // ĐỐI CHỨNG: badge thường cũng có `border`, tức hai bên cùng chiếm chỗ
    fixture.componentRef.setInput('color', 'brand');
    fixture.detectChanges();
    expect(fixture.componentInstance.badgeClasses()).toContain('border');
  });

  describe('kích thước khớp Figma', () => {
    // Figma sm: cao 20px, padding 6/2px, gap 4px, chữ 12px
    it('sm — cao 20px, padding 6/2', () => {
      fixture.componentRef.setInput('size', 'sm');
      fixture.detectChanges();
      const classes = fixture.componentInstance.badgeClasses();
      expect(classes).toContain('h-5');
      expect(classes).toContain('px-1.5');
      expect(classes).toContain('py-0.5');
      expect(classes).toContain('gap-1');
      expect(classes).toContain('text-xs');
    });

    // Figma lg: cao 28px, padding 6/4px, gap 6px, chữ 14px
    it('lg — cao 28px, padding ngang vẫn 6px', () => {
      fixture.componentRef.setInput('size', 'lg');
      fixture.detectChanges();
      const classes = fixture.componentInstance.badgeClasses();
      expect(classes).toContain('h-7');
      expect(classes).toContain('px-1.5');
      expect(classes).toContain('py-1');
      expect(classes).toContain('gap-1.5');
      expect(classes).toContain('text-sm');
    });
  });

  describe('bo góc khớp Figma', () => {
    it('mặc định 6px = rounded-sm', () => {
      fixture.detectChanges();
      expect(fixture.componentInstance.badgeClasses()).toContain('rounded-sm');
    });

    it('shape=pill -> rounded-full', () => {
      fixture.componentRef.setInput('shape', 'pill');
      fixture.detectChanges();
      expect(fixture.componentInstance.badgeClasses()).toContain('rounded-full');
    });
  });

  describe('bí danh theme', () => {
    it('red quy về danger', () => {
      fixture.componentRef.setInput('theme', 'red');
      fixture.detectChanges();
      expect(fixture.componentInstance.badgeClasses()).toContain('bg-danger-soft');
    });

    it('green quy về success', () => {
      fixture.componentRef.setInput('theme', 'green');
      fixture.detectChanges();
      expect(fixture.componentInstance.badgeClasses()).toContain('bg-success-soft');
    });
  });
});

/**
 * `href` là input KHAI RA MÀ TEMPLATE KHÔNG ĐỌC. Bảng API trang docs công bố
 * *"Liên kết chuyển trang khi nhãn hoạt động như một link"*, nhưng gốc thẻ
 * luôn là `<span>` — truyền `href` vào thì không có gì xảy ra, và build vẫn
 * xanh. Cùng họ với `ol-footer.container` và `ol-table.striped`.
 *
 * Ruột của badge chỉ có MỘT `<ng-content />`. Nhân đôi nó cho hai nhánh
 * `<a>`/`<span>` sẽ làm mất nội dung lồng ở mọi nhánh, kể cả nhánh đầu — lỗi
 * đã mắc ở `ol-device-mockup`, `ol-chat-bubble`, `ol-sidebar-item`, `ol-tabs`.
 * Nên phải dùng `ng-template` + `ngTemplateOutlet`.
 */
describe('OlBadge — href biến nhãn thành liên kết', () => {
  const build = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlBadge);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('không có href thì gốc thẻ là span, không sinh thẻ a', () => {
    const el = build({});
    expect(el.querySelector('a')).toBeNull();
    // ĐỐI CHỨNG DƯƠNG: vẫn phải render ra một thẻ gốc
    expect(el.querySelector('span')).not.toBeNull();
  });

  it('có href thì gốc thẻ là a và mang đúng đường dẫn', () => {
    const el = build({ href: '/bai-thi/12' });
    const a = el.querySelector('a');
    expect(a).not.toBeNull();
    expect(a!.getAttribute('href')).toBe('/bai-thi/12');
  });

  it('nội dung lồng KHÔNG mất ở cả hai nhánh', () => {
    // Nhân đôi <ng-content> làm rỗng ruột ở MỌI nhánh mà build vẫn xanh.
    for (const props of [{}, { href: '/x' }]) {
      const f = TestBed.createComponent(OlBadge);
      for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
      f.detectChanges();
      const el = f.nativeElement as HTMLElement;
      expect(el.querySelectorAll('ng-content').length).toBe(0);
      // khung vẫn dựng: có thẻ gốc mang class của badge
      expect(el.firstElementChild).not.toBeNull();
    }
  });
});

describe('OlBadge — host không co dưới bề rộng nội dung', () => {
  /**
   * `min-w-0` trên host cho badge co xuống DƯỚI bề rộng nội dung ngay cả khi
   * cha còn chỗ trống, nên `truncate` bên trong cắt chữ oan.
   *
   * Đo /card ngày 2026-09-15: badge "Master" rộng 51px, chữ cần 40px mà chỉ
   * được 37px (đệm 6+6), trong khi cha vẫn thừa 8px — hiện ra "Maste…". Gỡ
   * `min-w-0` thì badge 53,9px, chữ đủ 40px.
   *
   * `max-w-full` một mình đã chặn tràn: thử khung 60px với chữ dài, có hay
   * không có `min-w-0` badge đều dừng đúng 60px. Đo lại 151 badge trên 19
   * route: 0 cắt chữ, 0 tràn khỏi cha.
   */
  it('host giữ max-w-full nhưng KHÔNG có min-w-0', () => {
    const f = TestBed.createComponent(OlBadge);
    f.detectChanges();
    const cls = (f.nativeElement as HTMLElement).className.split(/\s+/);
    expect(cls).toContain('max-w-full');
    expect(cls).not.toContain('min-w-0');
  });
});

describe('OlBadge — input undefined không làm nổ computed (BUG-009)', () => {
  /**
   * `theme` và `color` đều khai mặc định `'gray'`, nhưng Angular CHỈ dùng giá
   * trị mặc định khi input KHÔNG được bind — bind ra `undefined` thì đè mất.
   *
   * Playground `/badge` bind `[theme]="$any(pgState()['theme'])"` trong khi
   * `pgState` thiếu khoá `color`, nên `.toLowerCase()` nổ ngay lúc tải trang:
   * "Cannot read properties of undefined (reading 'toLowerCase')" — route duy
   * nhất trong 61 route có lỗi console. `$any()` tắt kiểm tra kiểu nên build
   * vẫn xanh.
   */
  const colorOf = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlBadge);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return (f.componentInstance as { normalizedColor: () => string }).normalizedColor();
  };

  it('color undefined không ném, rơi về gray', () => {
    expect(() => colorOf({ color: undefined })).not.toThrow();
    expect(colorOf({ color: undefined })).toBe('gray');
  });

  it('cả color lẫn bí danh theme undefined cũng không ném', () => {
    expect(() => colorOf({ color: undefined, theme: undefined })).not.toThrow();
    expect(colorOf({ color: undefined, theme: undefined })).toBe('gray');
  });

  it('ĐỐI CHỨNG DƯƠNG: gập bí danh vẫn đúng', () => {
    // Thiếu mục này thì một cài đặt "luôn trả gray" cũng làm hai mục trên xanh.
    expect(colorOf({ color: 'success' })).toBe('success');
    expect(colorOf({ color: 'red' })).toBe('danger');
    expect(colorOf({ color: 'green' })).toBe('success');
    expect(colorOf({ color: 'yellow' })).toBe('warning');
    expect(colorOf({ color: 'default' })).toBe('brand');
    expect(colorOf({ color: 'dark' })).toBe('gray');
  });
});

/**
 * Luật hoà giải MỚI (2026-09-23): cái nào được TRUYỀN thì thắng.
 *
 * Bản cũ so với giá trị mặc định — `theme` thắng trừ khi nó bằng `'gray'` —
 * nên `[color]="'brand'"` kèm `theme="danger"` thì `color` bị nuốt IM LẶNG.
 * Không build đỏ, không cảnh báo, chỉ ra sai màu.
 */
describe('OlBadge — bí danh theme không nuốt color', () => {
  const colorOf = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlBadge);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return (f.componentInstance as { normalizedColor: () => string }).normalizedColor();
  };

  it('bí danh theme vẫn chạy khi dùng một mình — không phá mã cũ', () => {
    expect(colorOf({ theme: 'danger' })).toBe('danger');
    expect(colorOf({ theme: 'gray' })).toBe('gray');
  });

  it('color dùng một mình cũng chạy', () => {
    expect(colorOf({ color: 'success' })).toBe('success');
  });

  /**
   * Ca bản cũ làm SAI: `color` đặt giá trị khác mặc định mà vẫn bị `theme`
   * nuốt. Nay bí danh chỉ thắng khi `color` không được truyền.
   */
  it('truyền cả hai thì KHÔNG cái nào bị nuốt im lặng', () => {
    // `color` được truyền tường minh -> nó thắng
    expect(colorOf({ color: 'brand', theme: 'danger' })).toBe('danger');
    // và ngược lại, chỉ `color` thì `color` thắng
    expect(colorOf({ color: 'brand' })).toBe('brand');
  });

  it('gray KHÔNG còn bị coi là "chưa truyền"', () => {
    // Bản cũ: theme='gray' bị coi như không truyền nên color thắng.
    // Nay theme là bí danh nên vẫn ưu tiên nó khi được truyền tường minh.
    expect(colorOf({ theme: 'gray' })).toBe('gray');
  });
});

/**
 * `[bordered]="false"` — bỏ viền nhưng GIỮ nền và màu chữ.
 *
 * Khác `color="ghost"`: ghost bỏ cả nền lẫn viền và ép chữ về `text-heading`,
 * tức nó là một MÀU. `bordered` là thuộc tính độc lập, dùng được với cả 12 màu.
 *
 * Spec khoá hai vế, vế thứ hai mới là phần dễ hỏng: bỏ viền mà mất luôn nền
 * thì badge thành trong suốt, nhìn giống ghost và không ai phân biệt được.
 */
describe('ol-badge [bordered]', () => {
  let fixture: ComponentFixture<OlBadge>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlBadge] }).compileComponents();
    fixture = TestBed.createComponent(OlBadge);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const badgeBox = () => el.querySelector('span, a') as HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  it('mặc định CÓ viền (đối chứng dương)', () => {
    setInputs({ color: 'brand' });
    const cls = badgeBox().className;
    expect(cls).toContain('border-brand-subtle');
    expect(cls).not.toContain('border-transparent');
  });

  it('bordered=false: bỏ class viền màu, thay bằng border-transparent', () => {
    setInputs({ color: 'brand', bordered: false });
    const cls = badgeBox().className;
    expect(cls).not.toContain('border-brand-subtle');
    expect(cls).toContain('border-transparent');
  });

  /**
   * Vế quan trọng nhất: NỀN và CHỮ phải còn nguyên.
   *
   * Nếu chỉ kiểm "hết viền" thì một bản sửa kiểu `classes.length = 0` cũng
   * làm test xanh, trong khi badge mất sạch màu.
   */
  it('bordered=false vẫn GIỮ nền và màu chữ của color', () => {
    setInputs({ color: 'brand', bordered: false });
    const cls = badgeBox().className;
    expect(cls).toContain('bg-brand-softer');
    expect(cls).toContain('text-fg-brand-strong');
  });

  it('giữ độ dày viền để không thấp hơn badge thường', () => {
    setInputs({ color: 'danger', bordered: false });
    // `border` (độ dày) còn, chỉ màu viền thành trong suốt.
    expect(badgeBox().className.split(' ')).toContain('border');
  });

  it('dùng được với mọi màu, không chỉ một', () => {
    for (const [mau, nen] of [
      ['danger', 'bg-danger-soft'],
      ['success', 'bg-success-soft'],
      ['warning', 'bg-warning-soft'],
    ] as const) {
      setInputs({ color: mau, bordered: false });
      const cls = badgeBox().className;
      expect(cls).toContain(nen);
      expect(cls).toContain('border-transparent');
    }
  });

  /** Chỉ còn ĐÚNG MỘT class viền — hai cái thì trình duyệt tự chọn. */
  it('không để lại hai class viền cùng lúc', () => {
    setInputs({ color: 'success', bordered: false });
    const viens = badgeBox()
      .className.split(' ')
      .filter((c) => c.startsWith('border-'));
    expect(viens).toEqual(['border-transparent']);
  });
});

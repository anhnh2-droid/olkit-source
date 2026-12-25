import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlButton, ButtonSize } from './button.component';

/** Bảng kích thước icon lấy từ Figma `ol-button` (node 1146:24616). */
const ICON_PX_WITH_TEXT: Record<ButtonSize, number> = {
  xs: 14,
  sm: 16,
  base: 16,
  l: 16,
  xl: 20,
};

const ICON_PX_ICON_ONLY: Record<ButtonSize, number> = {
  xs: 14,
  sm: 16,
  base: 20,
  l: 20,
  xl: 20,
};

describe('OlButton', () => {
  let fixture: ComponentFixture<OlButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlButton] }).compileComponents();
    fixture = TestBed.createComponent(OlButton);
  });

  const sizes = Object.keys(ICON_PX_WITH_TEXT) as ButtonSize[];

  describe('iconPx khớp Figma', () => {
    for (const size of sizes) {
      it(`size=${size} có chữ -> ${ICON_PX_WITH_TEXT[size]}px`, () => {
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();
        expect(fixture.componentInstance.iconPx()).toBe(ICON_PX_WITH_TEXT[size]);
      });

      it(`size=${size} chỉ icon -> ${ICON_PX_ICON_ONLY[size]}px`, () => {
        fixture.componentRef.setInput('size', size);
        fixture.componentRef.setInput('iconOnly', true);
        fixture.detectChanges();
        expect(fixture.componentInstance.iconPx()).toBe(ICON_PX_ICON_ONLY[size]);
      });
    }
  });

  /**
   * Khoá bảng màu theo Figma ol-button (node 1146:24616), size base, solid.
   * Lệch bảng này nghĩa là code đã trôi khỏi thiết kế.
   */
  describe('bảng màu solid khớp Figma', () => {
    const CASES: { color: string; expect: string[] }[] = [
      // Brand: bg-brand #2B4182 / hover bg-brand-strong #203165
      { color: 'brand', expect: ['bg-brand', 'hover:bg-brand-strong'] },
      // Secondary nền #F9FAFB, khác Tertiary (nền trắng)
      { color: 'secondary', expect: ['bg-neutral-secondary', 'hover:bg-neutral-tertiary'] },
      { color: 'tertiary', expect: ['bg-neutral-primary', 'hover:bg-neutral-secondary'] },
      // Success: bg-success #007A55 / hover bg-success-strong #006045
      { color: 'success', expect: ['bg-success', 'hover:bg-success-strong'] },
      // Danger: bg-danger #EC003F / hover bg-danger-strong #A50036.
      // Figma bind bg-danger = rose-600, KHÔNG phải red-700 #C70036 như trước.
      { color: 'danger', expect: ['bg-danger', 'hover:bg-danger-strong'] },
      // Warning: bg-warning-strong #FFB000 / hover bg-warning-strongest #FFA000,
      // chữ tối (nền vàng tươi không dùng chữ trắng được — 1.64:1).
      { color: 'warning', expect: ['bg-warning-strong', 'hover:bg-warning-strongest'] },
      // Dark #1E2939 / hover #101828 — bậc số cũ đúng hex nhưng sai tên token
      { color: 'dark', expect: ['bg-dark', 'hover:bg-dark-strong'] },
      // Ghost: trong suốt, hover #F9FAFB
      { color: 'ghost', expect: ['bg-transparent', 'hover:bg-neutral-secondary'] },
    ];

    for (const { color, expect: wanted } of CASES) {
      it(`color=${color}`, () => {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        const classes = fixture.componentInstance.buttonClasses();
        for (const w of wanted) expect(classes).toContain(w);
      });
    }

    // Bốn màu này phải đi qua token, không dùng bậc primitive.
    // `dark` cũng có trong Figma và đã chuyển sang token (bg-dark/bg-dark-strong)
    // nhưng không nằm trong vòng lặp vì bộ lọc bên dưới chỉ bắt họ màu brand/
    // green/red/yellow. `light` và `purple` Figma KHÔNG có nên vẫn giữ bậc số —
    // xem chú thích trong component.
    for (const color of ['brand', 'success', 'danger', 'warning']) {
      it(`color=${color} — không còn bậc số thô`, () => {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        const classes = fixture.componentInstance.buttonClasses();
        expect(classes).not.toMatch(
          /\b(?:bg|hover:bg|active:bg)-(?:brand|green|red|yellow|emerald|rose)-\d{3}\b/,
        );
      });
    }
  });

  /** Không chọn focusColor thì giữ nguyên màu focus có trước khi thêm input này. */
  describe('focus ring mặc định giữ màu cũ', () => {
    const RINGS: Record<string, string> = {
      brand: 'focus:ring-brand-subtle',
      success: 'focus:ring-success-subtle',
      danger: 'focus:ring-danger-subtle',
      warning: 'focus:ring-warning-subtle',
      dark: 'focus:ring-border',
      ghost: 'focus:ring-border-light',
    };

    for (const [color, ring] of Object.entries(RINGS)) {
      it(`${color} -> ${ring}`, () => {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        expect(fixture.componentInstance.buttonClasses()).toContain(ring);
      });
    }
  });

  it('focusColor được chọn thì dùng ring đậm hơn màu mặc định', () => {
    fixture.componentRef.setInput('color', 'brand');
    fixture.componentRef.setInput('focusColor', 'success');
    fixture.detectChanges();

    const classes = fixture.componentInstance.buttonClasses();
    expect(classes).toContain('focus:ring-success');
    expect(classes).not.toContain('focus:ring-brand-subtle');
  });

  it('cho phép đặt màu focus độc lập với màu nền nút', () => {
    fixture.componentRef.setInput('color', 'brand');
    fixture.componentRef.setInput('focusColor', 'danger');
    fixture.detectChanges();

    const classes = fixture.componentInstance.buttonClasses();
    expect(classes).toContain('focus:ring-danger');
    expect(classes).not.toContain('focus:ring-brand-subtle');
  });

  it('giữ focus ring mặc định của light outline khi không đặt focusColor', () => {
    fixture.componentRef.setInput('color', 'light');
    fixture.componentRef.setInput('outline', true);
    fixture.detectChanges();

    expect(fixture.componentInstance.buttonClasses()).toContain('focus:ring-brand-subtle');
  });

  it('gắn class đánh dấu để CSS áp size cho icon con', () => {
    fixture.componentRef.setInput('size', 'xl');
    fixture.detectChanges();
    expect(fixture.componentInstance.buttonClasses()).toContain('ol-btn-ico-20');
  });

  it('loading gắn class để icon slot nhường chỗ cho spinner', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expect(fixture.componentInstance.buttonClasses()).toContain('ol-btn-loading');
  });

  it('không loading thì không gắn class ẩn icon', () => {
    fixture.detectChanges();
    expect(fixture.componentInstance.buttonClasses()).not.toContain('ol-btn-loading');
  });

  it('spinner dùng đúng kích thước icon của size', () => {
    fixture.componentRef.setInput('size', 'xs');
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    const svg = fixture.nativeElement.querySelector('svg.animate-spin') as SVGElement;
    expect(svg.style.width).toBe('14px');
    expect(svg.style.height).toBe('14px');
  });
});

/**
 * `iconOnly` co nút thành ô vuông nhưng **KHÔNG ẩn chữ**. Đo `/buttons`:
 * bật `iconOnly` thì nút 111×40 → **40×40** mà chữ `Button text` vẫn nằm đó,
 * tràn ra ngoài khung.
 *
 * `iconOnly` chỉ đổi class (kích thước, đệm); template không hề biết tới nó nên
 * `<ng-content />` vẫn chiếu chữ ra.
 *
 * Cách sửa: bọc `<ng-content />` trong `<span [class.sr-only]>` — KHÔNG bọc
 * trong `@if`. Angular chiếu nội dung đúng một lần; đặt `ng-content` trong các
 * nhánh loại trừ nhau là mất ruột ở mọi nhánh (bẫy đã mắc 4 lần trong repo).
 *
 * `sr-only` còn đúng về trợ năng: nút chỉ-icon **phải** có tên đọc được, và
 * repo đã có đợt sửa "48 nút không tên đọc được → 0" — đừng phá lại.
 */
describe('OlButton — iconOnly ẩn chữ khỏi mắt, giữ cho trình đọc màn hình', () => {
  @Component({
    standalone: true,
    imports: [OlButton],
    template: `<ol-button [iconOnly]="iconOnlyFlag">Gửi bài</ol-button>`,
  })
  class Host {
    iconOnlyFlag = false;
  }

  const render = (iconOnlyFlag: boolean) => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.iconOnlyFlag = iconOnlyFlag;
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('iconOnly=false: chữ hiện bình thường, không có sr-only', () => {
    const el = render(false);
    const contentEl = el.querySelector('[data-noi-dung]') as HTMLElement;
    expect(contentEl).not.toBeNull();
    expect([...contentEl.classList]).not.toContain('sr-only');
    expect(contentEl.textContent?.trim()).toBe('Gửi bài');
  });

  it('iconOnly=true: chữ ẩn khỏi mắt bằng sr-only', () => {
    const contentEl = render(true).querySelector('[data-noi-dung]') as HTMLElement;
    expect([...contentEl.classList]).toContain('sr-only');
  });

  it('chữ VẪN CÒN trong DOM — nút chỉ-icon phải có tên đọc được', () => {
    const el = render(true);
    // ĐỐI CHỨNG DƯƠNG: không được ẩn bằng cách xoá nội dung
    expect(el.textContent?.trim()).toContain('Gửi bài');
    expect(el.querySelector('button')?.textContent?.trim()).toContain('Gửi bài');
  });
});

/**
 * `color="success"` dùng nền `bg-success`, mà Figma cố ý đặt nền này SÁNG LÊN
 * ở chế độ tối (`emerald-600` #009966 vs sáng `emerald-700` #007A55). Chữ
 * trắng trên đó chỉ đạt **3.65** — đo được trên `/alerts` ở dark.
 *
 * Cùng nguyên nhân với `ol-alert` solid success (BUG-005 mục 3.2), lật bằng
 * biến thể `dark:`.
 */
describe('OlButton — color=success lật chữ ở chế độ tối', () => {
  const cls = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlButton);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.componentInstance.buttonClasses();
  };

  it('success: sáng chữ trắng, tối lật sang chữ đen', () => {
    const c = cls({ color: 'success' });
    expect(c).toContain('text-white');
    expect(c).toContain('dark:text-black');
  });

  it('danger KHÔNG lật — nền tối ở cả hai chế độ', () => {
    const c = cls({ color: 'danger' });
    // ĐỐI CHỨNG DƯƠNG: phải đọc ra class, không rỗng
    expect(c.length).toBeGreaterThan(0);
    expect(c).not.toContain('dark:text-black');
  });
});

/**
 * `color="secondary"` (và bí danh `alternative`/`light`) tự chế bốn class
 * `dark:*` bậc số: `dark:bg-gray-900`, `dark:border-gray-700`,
 * `dark:text-gray-200`, `dark:hover:bg-dark`. Đo `/dropdown`: mỗi class đúng
 * **20 lượt/trang**, `ol-button` chiếm **66/114** màu thô toàn trang — nguồn
 * màu thô lớn nhất, không phải component docs như báo cáo đoán.
 *
 * Chúng vừa THỪA vừa SAI. Token đã tự lo cả hai chế độ (đọc Figma
 * `Color=Secondary`):
 *
 *   nền   bg-neutral-secondary-medium  sáng #f9fafb  tối #1e2939
 *   viền  border-default-medium        sáng #e5e7eb  tối #364153
 *   chữ   text-heading                 sáng #101828  tối #ffffff
 *
 * Trong khi mã ép ở dark: nền `#101828` (sai, Figma là `#1e2939`), chữ
 * `#e5e7eb` (sai, Figma là `#ffffff`), viền `#364153` (trùng, nên thừa).
 */
describe('OlButton — secondary không tự chế class dark bậc số', () => {
  // Bốn class `dark:*` nằm trong nhánh `outline=true` — có HAI khối
  // `case 'secondary'` trong `buttonClasses()`. Lượt viết test đầu quên truyền
  // `outline` nên đi nhánh khác và xanh ngay, không phủ được gì.
  const cls = (color: string, outline = true) => {
    const f = TestBed.createComponent(OlButton);
    f.componentRef.setInput('color', color);
    f.componentRef.setInput('outline', outline);
    f.detectChanges();
    return f.componentInstance.buttonClasses();
  };

  it.each(['secondary', 'alternative', 'light'])(
    '%s outline: không còn class dark bậc số',
    (color) => {
      const c = cls(color);
      // ĐỐI CHỨNG DƯƠNG: phải đọc ra class, rỗng thì phép kiểm vô nghĩa
      expect(c.length).toBeGreaterThan(0);
      expect(c).not.toMatch(/dark:bg-gray-\d/);
      expect(c).not.toMatch(/dark:border-gray-\d/);
      expect(c).not.toMatch(/dark:text-gray-\d/);
    },
  );

  it('secondary outline vẫn giữ token nền/viền/chữ — không xoá nhầm', () => {
    const c = cls('secondary');
    expect(c).toContain('text-heading');
    expect(c).toContain('border-default');
    expect(c).toContain('bg-neutral-primary');
  });
});

/**
 * Bốn lượt `dark:*-gray-N` còn lại trong `ol-button`, đo từng cái ở chế độ tối:
 *
 *   dark:hover:bg-gray-700   #364153  = `bg-neutral-quaternary`  -> thay được
 *   dark:border-gray-600     KHÔNG sinh CSS (đo ra #000000)      -> class CHẾT
 *   dark:text-gray-200       #e5e7eb  không token nào khớp       -> giữ, ghi lý do
 *
 * `border-gray-600` và `border-gray-700` đều không sinh CSS vì Tailwind chỉ
 * emit class xuất hiện dạng CHỮ trong mã, mà hai cái này chỉ có sau tiền tố
 * `dark:`. `border-gray-800` thì có — đối chứng cho thấy phép đo đúng.
 *
 * Nhánh `Color=Dark` + `Outline=True` **không tồn tại trong Figma** (chỉ
 * Success/Danger/Warning có Outline) và **0 nút nào trên docs dùng nó** — mã
 * chết chưa từng chạy.
 */
describe('OlButton — dark:*-gray còn lại', () => {
  const cls = (color: string, outline = false) => {
    const f = TestBed.createComponent(OlButton);
    f.componentRef.setInput('color', color);
    f.componentRef.setInput('outline', outline);
    f.detectChanges();
    return f.componentInstance.buttonClasses();
  };

  it('light: hover ở dark dùng token, không bậc số', () => {
    const c = cls('light');
    // ĐỐI CHỨNG DƯƠNG: phải đọc ra class
    expect(c.length).toBeGreaterThan(0);
    expect(c).not.toMatch(/dark:hover:bg-gray-\d/);
    expect(c).toContain('dark:hover:bg-neutral-quaternary');
  });

  it('dark outline: bỏ hai class KHÔNG sinh CSS', () => {
    const c = cls('dark', true);
    expect(c).not.toContain('dark:border-gray-600');
    expect(c).not.toMatch(/dark:hover:bg-gray-\d/);
  });
});

/**
 * BUG-005 mục 6 dặn rà "mọi chỗ ép chữ trắng vô điều kiện trên nền do
 * type/color quyết định". Quét ra một ca nữa: nhánh **outline** của
 * `success`/`green` dùng `hover:bg-success` + `hover:text-white`.
 *
 * Cùng bệnh với `ol-alert` solid success: ở dark `bg-success` SÁNG LÊN
 * (emerald-600 #009966 vs sáng emerald-700 #007A55) nên chữ trắng trên nền
 * hover chỉ đạt **3.65**, trong khi chữ tối đạt 5.75.
 *
 * `danger` outline KHÔNG dính: `bg-danger` ở dark vẫn tối (trắng 6.03).
 */
describe('OlButton outline — hover success cũng lật chữ ở dark', () => {
  const cls = (color: string) => {
    const f = TestBed.createComponent(OlButton);
    f.componentRef.setInput('color', color);
    f.componentRef.setInput('outline', true);
    f.detectChanges();
    return f.componentInstance.buttonClasses();
  };

  it('success outline: hover ở dark dùng chữ tối', () => {
    const c = cls('success');
    // ĐỐI CHỨNG DƯƠNG: phải đọc ra class
    expect(c.length).toBeGreaterThan(0);
    expect(c).toContain('hover:text-white');
    expect(c).toContain('dark:hover:text-fg-black');
  });

  it('danger outline KHÔNG lật — nền hover tối ở cả hai chế độ', () => {
    expect(cls('danger')).not.toContain('dark:hover:text-fg-black');
  });

  describe('bóng: ghost / disabled không mang shadow-xs (shadow-none mới có hiệu lực)', () => {
    let fixture: ComponentFixture<OlButton>;
    beforeEach(async () => {
      await TestBed.configureTestingModule({ imports: [OlButton] }).compileComponents();
      fixture = TestBed.createComponent(OlButton);
    });
    const cls = () => fixture.componentInstance.buttonClasses().split(' ');

    it('đối chứng dương: nút brand có shadow-xs', () => {
      fixture.componentRef.setInput('color', 'brand');
      fixture.detectChanges();
      expect(cls()).toContain('shadow-xs');
    });

    it('ghost: chỉ shadow-none', () => {
      fixture.componentRef.setInput('color', 'ghost');
      fixture.detectChanges();
      expect(cls()).toContain('shadow-none');
      expect(cls()).not.toContain('shadow-xs');
    });

    it('disabled: chỉ shadow-none', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(cls()).toContain('shadow-none');
      expect(cls()).not.toContain('shadow-xs');
    });
  });
});

describe('OlButton fullWidth', () => {
  it('giãn cả thẻ ngoài lẫn nút thật; mặc định thì không', () => {
    const fixture = TestBed.createComponent(OlButton);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.classList).toContain('inline-flex');
    expect(host.querySelector('button')!.classList).not.toContain('w-full');
    fixture.componentRef.setInput('fullWidth', true);
    fixture.detectChanges();
    expect(host.classList).toContain('w-full');
    expect(host.classList).not.toContain('inline-flex');
    expect(host.querySelector('button')!.classList).toContain('w-full');
  });
});

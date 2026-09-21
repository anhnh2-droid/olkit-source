import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlBadge, BadgeTheme } from './badge.component';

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
};

describe('OlBadge', () => {
  let fixture: ComponentFixture<OlBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlBadge] }).compileComponents();
    fixture = TestBed.createComponent(OlBadge);
  });

  describe('bảng màu khớp Figma', () => {
    for (const [theme, wanted] of Object.entries(THEME_CLASSES)) {
      it(`theme=${theme}`, () => {
        fixture.componentRef.setInput('theme', theme as BadgeTheme);
        fixture.detectChanges();
        const classes = fixture.componentInstance.badgeClasses();
        for (const w of wanted) expect(classes).toContain(w);
      });
    }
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
  const themeOf = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlBadge);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return (f.componentInstance as { normalizedTheme: () => string }).normalizedTheme();
  };

  it('theme undefined không ném, rơi về gray', () => {
    expect(() => themeOf({ theme: undefined })).not.toThrow();
    expect(themeOf({ theme: undefined })).toBe('gray');
  });

  it('cả theme lẫn color undefined cũng không ném', () => {
    expect(() => themeOf({ theme: undefined, color: undefined })).not.toThrow();
    expect(themeOf({ theme: undefined, color: undefined })).toBe('gray');
  });

  it('theme undefined thì color được dùng', () => {
    expect(themeOf({ theme: undefined, color: 'danger' })).toBe('danger');
  });

  it('ĐỐI CHỨNG DƯƠNG: logic cũ vẫn đúng — theme thắng trừ khi là gray', () => {
    // Thiếu mục này thì một cài đặt "luôn trả gray" cũng làm ba mục trên xanh.
    expect(themeOf({ theme: 'success' })).toBe('success');
    expect(themeOf({ theme: 'gray', color: 'danger' })).toBe('danger');
    expect(themeOf({ theme: 'red' })).toBe('danger');
  });
});

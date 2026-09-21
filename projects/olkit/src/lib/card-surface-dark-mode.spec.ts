import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OlCheckbox } from './forms/checkbox/checkbox.component';
import { OlRadio } from './forms/radio/radio.component';
import { OlBanner } from './banner/banner.component';

/**
 * Nền THẺ và chip phải LẬT theo chế độ tối.
 *
 * Ba chỗ ghim màu cố định cạnh chữ dùng token — token lật, màu ghim thì
 * không, nên cặp màu chỉ đúng ở một chế độ:
 *
 *   ol-checkbox [card]  nền `bg-white` + nhãn `text-heading` → tối **1,00**
 *   ol-radio    [card]  y hệt                                → tối **1,00**
 *   ol-banner   chip    `bg-white/20` làm SÁNG nền lên 20%   → tối **3,56**
 *
 * 1,00 nghĩa là chữ trắng trên nền trắng — biến mất hoàn toàn. Chế độ sáng
 * vẫn đúng nên không ai thấy khi soi bằng mắt.
 *
 * ## Vì sao kiểm CLASS chứ không kiểm màu
 *
 * jsdom không tính CSS của Tailwind nên `getComputedStyle` ở đây luôn trả
 * màu rỗng — đo tương phản trong unit test là vô nghĩa. Spec này khoá đúng
 * thứ kiểm được: thẻ KHÔNG mang class ghim màu. Tỷ lệ thật đã đo trên
 * Chrome (14 trang, 5.547 phần tử, 0 lỗi ở cả hai chế độ).
 */
describe('Nền thẻ và chip — không ghim màu', () => {
  afterEach(() => TestBed.resetTestingModule());

  const render = async (comp: unknown) => {
    await TestBed.configureTestingModule({ imports: [comp as never] }).compileComponents();
    const f = TestBed.createComponent(comp as never);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  /** Thẻ bọc của biến thể `card` — `<label>` mang `p-4 border rounded-md`. */
  const cardLabel = (el: HTMLElement) =>
    [...el.querySelectorAll('label')].find((l) => /\bp-4\b/.test(l.className));

  describe('ol-checkbox [card]', () => {
    @Component({
      standalone: true,
      imports: [OlCheckbox],
      template: `<ol-checkbox [card]="true" label="Gói dịch vụ" />`,
    })
    class Host {}

    it('nền thẻ dùng token, KHÔNG dùng bg-white', async () => {
      const lab = cardLabel(await render(Host));
      expect(lab).toBeTruthy(); // đối chứng dương: phải tìm được thẻ
      expect(lab!.classList.contains('bg-neutral-primary')).toBe(true);
      expect(lab!.classList.contains('bg-white')).toBe(false);
    });

    /**
     * Ô VUÔNG của checkbox VẪN giữ `bg-white` — nó là mặt trong của ô đánh
     * dấu, phải trắng ở cả hai chế độ. Sửa nhầm chỗ đó là ô tích biến mất.
     */
    it('ô vuông vẫn giữ bg-white', async () => {
      const el = await render(Host);
      const o = [...el.querySelectorAll('div')].find((d) => /\bbg-white\b/.test(d.className));
      expect(o).toBeTruthy();
    });
  });

  describe('ol-radio [card]', () => {
    @Component({
      standalone: true,
      imports: [OlRadio],
      template: `<ol-radio [card]="true" name="g" value="a" label="Giáo viên" />`,
    })
    class Host {}

    it('nền thẻ dùng token, KHÔNG dùng bg-white', async () => {
      const lab = cardLabel(await render(Host));
      expect(lab).toBeTruthy();
      expect(lab!.classList.contains('bg-neutral-primary')).toBe(true);
      expect(lab!.classList.contains('bg-white')).toBe(false);
    });

    it('ô tròn vẫn giữ bg-white', async () => {
      const el = await render(Host);
      const o = [...el.querySelectorAll('div,span')].find((d) => /\bbg-white\b/.test(d.className));
      expect(o).toBeTruthy();
    });
  });

  /**
   * Chip của banner: `bg-white/20` làm SÁNG nền lên 20%, nên chữ trắng tụt
   * xuống 3,56 ở hai chỗ khác nhau mà ra cùng một màu nền `rgb(81,104,172)`:
   * điểm sáng nhất của `gradient`, và `bg-brand` ở chế độ tối.
   *
   * `dark` giữ `bg-white/10` — nền nó vốn tối nên chip sáng mờ là đúng (13,32).
   */
  describe('ol-banner chip', () => {
    const chipCls = async (variant: string) => {
      @Component({
        standalone: true,
        imports: [OlBanner],
        template: `<ol-banner [variant]="v" [showBadge]="true" badgeText="Mới"
          >Thông báo</ol-banner
        >`,
      })
      class Host {
        readonly v = variant as never;
      }
      const el = await render(Host);
      const chip = [...el.querySelectorAll('span')].find((s) => s.textContent?.trim() === 'Mới');
      return chip?.className ?? '';
    };

    it('brand và gradient dùng nền ĐEN mờ', async () => {
      for (const v of ['brand', 'gradient']) {
        const cls = await chipCls(v);
        expect({
          v,
          isBlack: /\bbg-black\/20\b/.test(cls),
          isWhite: /\bbg-white\/\d/.test(cls),
        }).toEqual({
          v,
          isBlack: true,
          isWhite: false,
        });
        TestBed.resetTestingModule();
      }
    });

    /** ĐỐI CHỨNG: `dark` KHÔNG được đổi — nền nó vốn tối. */
    it('dark vẫn dùng bg-white/10', async () => {
      expect(await chipCls('dark')).toContain('bg-white/10');
    });
  });
});

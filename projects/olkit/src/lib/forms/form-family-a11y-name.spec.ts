import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OlInput } from './input/input.component';
import { OlTextarea } from './textarea/textarea.component';
import { OlSelect } from './select/select.component';
import { OlTimepicker } from './timepicker/timepicker.component';
import { OlCheckbox } from './checkbox/checkbox.component';
import { OlRadio } from './radio/radio.component';
import { OlToggle } from './toggle/toggle.component';
import { OlRating } from '../rating/rating.component';

/**
 * Tên trợ năng cho TÁM component họ form (BUG-030 · BUG-031 §5bis).
 *
 * Đếm `ariaLabel` trên toàn thư viện trước khi sửa: **0/8 họ form** có, trong
 * khi 7/7 nhóm khác (`ol-button`, `ol-drawer`, `ol-spinner`, `ol-clipboard`…)
 * đều có. Không phải thư viện không biết `ariaLabel` — họ form bị bỏ sót
 * nguyên cụm.
 *
 * Hệ quả đo được: mọi bố cục đặt chữ BÊN NGOÀI component (bảng lọc, thanh
 * công cụ, trang cài đặt) để lại control hoàn toàn không tên, và nơi gọi cũng
 * không có cách nào tự vá.
 *
 * ## Hai lỗi khác nhau, đừng lẫn
 *
 * 1. **Không có `label()`** → `<label>` không render (`@if (label())`), ô nhập
 *    không tên. Cần `ariaLabel`.
 * 2. **CÓ `label()` mà vẫn không tên** → chỉ xảy ra với `ol-select` và
 *    `ol-timepicker`: combobox của chúng là `<div role="combobox">`, mà
 *    `<label for>` chỉ đặt tên cho form control GỐC (`input`, `select`,
 *    `textarea`, `button`) — KHÔNG cho `<div>` dù `id` khớp hoàn toàn. Đo
 *    `/select`: 32/32 combobox không tên trong khi `labelFor` và `idCombobox`
 *    khớp y nhau. Cần `aria-labelledby`.
 *
 * ## Vì sao gom một file
 *
 * Tám component này cùng MỘT luật. Tách tám file thì thêm component họ form
 * thứ chín không ai nhớ phải viết test — ở đây nó lộ ra ngay vì bảng dưới
 * thiếu một dòng.
 */

/** Không truyền gì: PHẢI không sinh `aria-label` rỗng. `aria-label=""` là
 *  ARIA hỏng — tệ hơn không có, vì nó ĐÈ cả tên suy từ nội dung. */
const NO_EMPTY_ATTR = 'không truyền thì KHÔNG sinh aria-label rỗng';

describe('Họ form — tên trợ năng', () => {
  afterEach(() => TestBed.resetTestingModule());

  const render = async (comp: unknown) => {
    await TestBed.configureTestingModule({ imports: [comp as never] }).compileComponents();
    const f = TestBed.createComponent(comp as never);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  describe('ol-input', () => {
    @Component({
      standalone: true,
      imports: [OlInput],
      template: `<ol-input [ariaLabel]="labelText()" />`,
    })
    class Host {
      readonly labelText = signal('Tìm theo tên');
    }

    it('đổ xuống <input> thật, không dừng ở thẻ bọc', async () => {
      const el = await render(Host);
      expect(el.querySelector('input')!.getAttribute('aria-label')).toBe('Tìm theo tên');
      // thẻ bọc KHÔNG được mang — trình đọc màn hình đọc <input>
      expect(el.querySelector('ol-input')!.hasAttribute('aria-label')).toBe(false);
    });

    it(NO_EMPTY_ATTR, async () => {
      @Component({ standalone: true, imports: [OlInput], template: `<ol-input />` })
      class Bare {}
      const el = await render(Bare);
      expect(el.querySelector('input')!.hasAttribute('aria-label')).toBe(false);
    });
  });

  describe('ol-textarea', () => {
    it('đổ xuống <textarea> thật', async () => {
      @Component({
        standalone: true,
        imports: [OlTextarea],
        template: `<ol-textarea ariaLabel="Ghi chú" />`,
      })
      class Host {}
      const el = await render(Host);
      expect(el.querySelector('textarea')!.getAttribute('aria-label')).toBe('Ghi chú');
    });

    /**
     * `ol-textarea` có HAI nhánh template (`commentBox` bật/tắt), mỗi nhánh
     * một thẻ `<textarea>` riêng. Sửa một nhánh là nhánh kia âm thầm còn lỗi.
     */
    it('nhánh commentBox cũng có', async () => {
      @Component({
        standalone: true,
        imports: [OlTextarea],
        template: `<ol-textarea [commentBox]="true" ariaLabel="Bình luận" />`,
      })
      class Host {}
      const el = await render(Host);
      expect(el.querySelector('textarea')!.getAttribute('aria-label')).toBe('Bình luận');
    });

    it(NO_EMPTY_ATTR, async () => {
      @Component({ standalone: true, imports: [OlTextarea], template: `<ol-textarea />` })
      class Bare {}
      const el = await render(Bare);
      expect(el.querySelector('textarea')!.hasAttribute('aria-label')).toBe(false);
    });
  });

  describe('ol-checkbox', () => {
    it('đổ xuống <input type=checkbox>', async () => {
      @Component({
        standalone: true,
        imports: [OlCheckbox],
        template: `<ol-checkbox ariaLabel="Chọn tất cả" />`,
      })
      class Host {}
      const el = await render(Host);
      expect(el.querySelector('input')!.getAttribute('aria-label')).toBe('Chọn tất cả');
    });

    it(NO_EMPTY_ATTR, async () => {
      @Component({ standalone: true, imports: [OlCheckbox], template: `<ol-checkbox />` })
      class Bare {}
      const el = await render(Bare);
      expect(el.querySelector('input')!.hasAttribute('aria-label')).toBe(false);
    });
  });

  describe('ol-radio', () => {
    it('đổ xuống <input type=radio>', async () => {
      @Component({
        standalone: true,
        imports: [OlRadio],
        template: `<ol-radio name="g" value="a" ariaLabel="Lớp 10" />`,
      })
      class Host {}
      const el = await render(Host);
      expect(el.querySelector('input')!.getAttribute('aria-label')).toBe('Lớp 10');
    });

    it(NO_EMPTY_ATTR, async () => {
      @Component({
        standalone: true,
        imports: [OlRadio],
        template: `<ol-radio name="g" value="a" />`,
      })
      class Bare {}
      const el = await render(Bare);
      expect(el.querySelector('input')!.hasAttribute('aria-label')).toBe(false);
    });
  });

  describe('ol-toggle', () => {
    it('đổ xuống ô nhập thật (ô nằm sau lớp sr-only)', async () => {
      @Component({
        standalone: true,
        imports: [OlToggle],
        template: `<ol-toggle ariaLabel="Nhận thông báo" />`,
      })
      class Host {}
      const el = await render(Host);
      expect(el.querySelector('input')!.getAttribute('aria-label')).toBe('Nhận thông báo');
    });

    it(NO_EMPTY_ATTR, async () => {
      @Component({ standalone: true, imports: [OlToggle], template: `<ol-toggle />` })
      class Bare {}
      const el = await render(Bare);
      expect(el.querySelector('input')!.hasAttribute('aria-label')).toBe(false);
    });
  });

  /**
   * `ol-rating` trước đây lấy tên nhóm từ `minLabel()` — SAI ngữ nghĩa: đó là
   * nhãn ĐẦU THANG ("Rất tệ"), không phải tên của thang, và nó đã hiện thành
   * chữ ngay bên cạnh nên trình đọc màn hình đọc lặp.
   */
  describe('ol-rating', () => {
    it('ariaLabel đặt tên cho radiogroup', async () => {
      @Component({
        standalone: true,
        imports: [OlRating],
        template: `<ol-rating type="radio-input" ariaLabel="Mức hài lòng" minLabel="Rất tệ" />`,
      })
      class Host {}
      const el = await render(Host);
      expect(el.querySelector('[role="radiogroup"]')!.getAttribute('aria-label')).toBe(
        'Mức hài lòng',
      );
    });

    /** `minLabel` giữ làm DỰ PHÒNG: mã đang chạy không được mất tên. */
    it('không có ariaLabel thì lùi về minLabel', async () => {
      @Component({
        standalone: true,
        imports: [OlRating],
        template: `<ol-rating type="radio-input" minLabel="Rất tệ" />`,
      })
      class Host {}
      const el = await render(Host);
      expect(el.querySelector('[role="radiogroup"]')!.getAttribute('aria-label')).toBe('Rất tệ');
    });

    it('không có cả hai thì KHÔNG sinh thuộc tính rỗng', async () => {
      @Component({
        standalone: true,
        imports: [OlRating],
        template: `<ol-rating type="radio-input" />`,
      })
      class Bare {}
      const el = await render(Bare);
      expect(el.querySelector('[role="radiogroup"]')!.hasAttribute('aria-label')).toBe(false);
    });
  });

  /**
   * Hai ca `<div role="combobox">` — lỗi 2 ở đầu file.
   *
   * Đây là chỗ dễ tưởng đã đúng nhất: nhãn HIỆN đẹp trên màn hình, `for` và
   * `id` khớp hoàn toàn, chỉ cây trợ năng mới lộ ra không tên.
   */
  /**
   * Hai ca `<div role="combobox">` — lỗi 2 ở đầu file.
   *
   * Đây là chỗ dễ tưởng đã đúng nhất: nhãn HIỆN đẹp trên màn hình, `for` và
   * `id` khớp hoàn toàn, chỉ cây trợ năng mới lộ ra không tên.
   *
   * Viết tường minh HAI KHỐI thay vì một vòng lặp: `template` của
   * `@Component` phải là chuỗi TĨNH, template literal có `${}` làm trình biên
   * dịch Angular ném `NG1010: template must be a string`.
   */
  describe('ol-select', () => {
    it('CÓ label: combobox trỏ vào <label> bằng aria-labelledby', async () => {
      @Component({
        standalone: true,
        imports: [OlSelect],
        template: `<ol-select label="Chọn môn học" />`,
      })
      class Host {}
      const el = await render(Host);
      const combobox = el.querySelector('[role="combobox"]')!;
      const labelRefId = combobox.getAttribute('aria-labelledby');
      expect(labelRefId).toBeTruthy();

      // Không chỉ kiểm SỰ TỒN TẠI: id phải trỏ tới phần tử có thật, và phần
      // tử đó phải là cái <label> mang đúng chữ. Trỏ vào id không tồn tại thì
      // cây trợ năng vẫn "không tên" y như trước khi sửa.
      // `[id="..."]` chứ không `#…`: jsdom KHÔNG có `CSS.escape`, và selector
      // `#` còn hỏng với id chứa ký tự cần thoát.
      const labelEl = el.querySelector(`[id="${labelRefId}"]`);
      expect(labelEl).toBeTruthy();
      expect(labelEl!.textContent).toContain('Chọn môn học');
      expect(labelEl!.tagName).toBe('LABEL');

      // có label thì KHÔNG đặt aria-label — hai nguồn tên chọi nhau
      expect(combobox.hasAttribute('aria-label')).toBe(false);
    });

    it('KHÔNG label: dùng ariaLabel', async () => {
      @Component({
        standalone: true,
        imports: [OlSelect],
        template: `<ol-select ariaLabel="Chọn môn học" />`,
      })
      class Host {}
      const el = await render(Host);
      const combobox = el.querySelector('[role="combobox"]')!;
      expect(combobox.getAttribute('aria-label')).toBe('Chọn môn học');
      expect(combobox.hasAttribute('aria-labelledby')).toBe(false);
    });

    /**
     * ĐỐI CHỨNG ÂM: có `label()` thì `aria-label` phải nhường, kể cả khi nơi
     * gọi truyền cả hai. Không thì người dùng bàn phím nghe một đằng, nhìn
     * một nẻo.
     */
    it('truyền cả hai: label thắng', async () => {
      @Component({
        standalone: true,
        imports: [OlSelect],
        template: `<ol-select label="Nhìn thấy" ariaLabel="Nghe thấy" />`,
      })
      class Host {}
      const el = await render(Host);
      const combobox = el.querySelector('[role="combobox"]')!;
      expect(combobox.hasAttribute('aria-label')).toBe(false);
      expect(combobox.getAttribute('aria-labelledby')).toBeTruthy();
    });

    /**
     * Nhãn cố định NẰM TRONG ô đóng (`triggerLabel`, ví dụ 13-14 của `/select`).
     *
     * Chữ đó đã có trong `textContent`, nhưng `role="combobox"` khiến trình
     * đọc màn hình coi nội dung là GIÁ TRỊ chứ không phải TÊN — nghe ra
     * "combobox, Khối: Khối 10" mà vẫn không biết đang chọn cái gì. Đo
     * `/select` sau bản sửa `aria-labelledby` đầu tiên: vẫn còn đúng 5 node
     * không tên, cả 5 đều là ca này.
     */
    it('triggerLabel: trỏ vào chính nhãn nằm trong ô đóng', async () => {
      @Component({
        standalone: true,
        imports: [OlSelect],
        template: `<ol-select triggerLabel="Khối:" />`,
      })
      class Host {}
      const el = await render(Host);
      const combobox = el.querySelector('[role="combobox"]')!;
      const id = combobox.getAttribute('aria-labelledby');
      expect(id).toBeTruthy();
      const labelEl = el.querySelector(`[id="${id}"]`);
      expect(labelEl).toBeTruthy();
      expect(labelEl!.textContent!.trim()).toBe('Khối:');
      // tên nghe được phải TRÙNG KHÍT chữ nhìn thấy, không bịa tên mới
      expect(combobox.hasAttribute('aria-label')).toBe(false);
    });

    /** `label` ngoài vẫn thắng `triggerLabel` trong. */
    it('có cả label lẫn triggerLabel: label thắng', async () => {
      @Component({
        standalone: true,
        imports: [OlSelect],
        template: `<ol-select label="Nhãn ngoài" triggerLabel="Khối:" />`,
      })
      class Host {}
      const el = await render(Host);
      const id = el.querySelector('[role="combobox"]')!.getAttribute('aria-labelledby');
      expect(el.querySelector(`[id="${id}"]`)!.tagName).toBe('LABEL');
    });

    it('không truyền gì: KHÔNG sinh thuộc tính rỗng', async () => {
      @Component({ standalone: true, imports: [OlSelect], template: `<ol-select />` })
      class Bare {}
      const el = await render(Bare);
      const combobox = el.querySelector('[role="combobox"]')!;
      expect(combobox.hasAttribute('aria-label')).toBe(false);
      expect(combobox.hasAttribute('aria-labelledby')).toBe(false);
    });
  });

  describe('ol-timepicker', () => {
    it('CÓ label: combobox trỏ vào <label> bằng aria-labelledby', async () => {
      @Component({
        standalone: true,
        imports: [OlTimepicker],
        template: `<ol-timepicker label="Chọn môn học" />`,
      })
      class Host {}
      const el = await render(Host);
      const combobox = el.querySelector('[role="combobox"]')!;
      const labelRefId = combobox.getAttribute('aria-labelledby');
      expect(labelRefId).toBeTruthy();

      // Không chỉ kiểm SỰ TỒN TẠI: id phải trỏ tới phần tử có thật, và phần
      // tử đó phải là cái <label> mang đúng chữ. Trỏ vào id không tồn tại thì
      // cây trợ năng vẫn "không tên" y như trước khi sửa.
      // `[id="..."]` chứ không `#…`: jsdom KHÔNG có `CSS.escape`, và selector
      // `#` còn hỏng với id chứa ký tự cần thoát.
      const labelEl = el.querySelector(`[id="${labelRefId}"]`);
      expect(labelEl).toBeTruthy();
      expect(labelEl!.textContent).toContain('Chọn môn học');
      expect(labelEl!.tagName).toBe('LABEL');

      // có label thì KHÔNG đặt aria-label — hai nguồn tên chọi nhau
      expect(combobox.hasAttribute('aria-label')).toBe(false);
    });

    it('KHÔNG label: dùng ariaLabel', async () => {
      @Component({
        standalone: true,
        imports: [OlTimepicker],
        template: `<ol-timepicker ariaLabel="Chọn môn học" />`,
      })
      class Host {}
      const el = await render(Host);
      const combobox = el.querySelector('[role="combobox"]')!;
      expect(combobox.getAttribute('aria-label')).toBe('Chọn môn học');
      expect(combobox.hasAttribute('aria-labelledby')).toBe(false);
    });

    /**
     * ĐỐI CHỨNG ÂM: có `label()` thì `aria-label` phải nhường, kể cả khi nơi
     * gọi truyền cả hai. Không thì người dùng bàn phím nghe một đằng, nhìn
     * một nẻo.
     */
    it('truyền cả hai: label thắng', async () => {
      @Component({
        standalone: true,
        imports: [OlTimepicker],
        template: `<ol-timepicker label="Nhìn thấy" ariaLabel="Nghe thấy" />`,
      })
      class Host {}
      const el = await render(Host);
      const combobox = el.querySelector('[role="combobox"]')!;
      expect(combobox.hasAttribute('aria-label')).toBe(false);
      expect(combobox.getAttribute('aria-labelledby')).toBeTruthy();
    });

    it('không truyền gì: KHÔNG sinh thuộc tính rỗng', async () => {
      @Component({ standalone: true, imports: [OlTimepicker], template: `<ol-timepicker />` })
      class Bare {}
      const el = await render(Bare);
      const combobox = el.querySelector('[role="combobox"]')!;
      expect(combobox.hasAttribute('aria-label')).toBe(false);
      expect(combobox.hasAttribute('aria-labelledby')).toBe(false);
    });
  });
});

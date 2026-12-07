import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach } from 'vitest';

import { OLKIT_CLASS_MODULE } from './olkit-entries';
import { DocPlaygroundComponent, PlaygroundControl } from './doc-playground.component';
import { reshapeForMultiple } from './reshape-for-multiple';

describe('DocPlaygroundComponent', () => {
  let fixture: ComponentFixture<DocPlaygroundComponent>;

  const pg = (): DocPlaygroundComponent => fixture.componentInstance;

  /**
   * Phải đặt input qua `setInput`. Gán thuộc tính trên một component chủ bọc
   * ngoài rồi `detectChanges()` KHÔNG lan xuống `input()` — đã đo bằng spec
   * chẩn đoán riêng: lần đọc thứ hai vẫn trả giá trị khởi tạo.
   */
  const setInputs = (props: Record<string, unknown>): void => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DocPlaygroundComponent] }).compileComponents();
    fixture = TestBed.createComponent(DocPlaygroundComponent);
    fixture.componentRef.setInput('tag', 'ol-button');
    fixture.detectChanges();
  });

  describe('tên class trong code TypeScript sinh ra', () => {
    /**
     * Sau lượt đổi tên toàn thư viện, mọi class là `Ol<Tên>` không đuôi
     * `Component`, nên luật `ol-x-y -> OlXY` suy đúng cho 104/105 selector —
     * đã đối chiếu với `declare class` trong `dist/olkit/**.d.ts`.
     *
     * Ngoại lệ duy nhất là `ol-tree-node`: tên `OlTreeNode` đã thuộc về
     * interface dữ liệu của cây, nên class component phải là `OlTreeNodeItem`.
     *
     * Sai ở đây không làm hỏng build docs — nó chỉ in ra dòng `import` sai cho
     * người đọc copy về, đúng thứ từng xảy ra khi bảng ngoại lệ cũ lạc hậu.
     */
    const SPECIAL_CLASS_NAMES: [string, string][] = [
      ['ol-tree-node', 'OlTreeNodeItem'],
      ['ol-accordion', 'OlAccordion'],
      ['ol-accordion-item', 'OlAccordionItem'],
      ['ol-alert', 'OlAlert'],
      ['ol-banner', 'OlBanner'],
      ['ol-icon-shape', 'OlIconShape'],
      ['ol-speed-dial', 'OlSpeedDial'],
      ['ol-toast-container', 'OlToastContainer'],
      ['ol-tooltip-internal', 'OlTooltip'],
      ['ol-button', 'OlButton'],
      ['ol-checkbox-radio-form', 'OlCheckboxRadioForm'],
    ];

    it.each(SPECIAL_CLASS_NAMES)('%s dùng tên class thật %s', (tag, className) => {
      setInputs({ tag: tag });
      const ts = pg().generatedTs();
      expect(OLKIT_CLASS_MODULE[className], `${className} thiếu trong bảng entry`).toBeTruthy();
      expect(ts).toContain(`import { ${className} } from '${OLKIT_CLASS_MODULE[className]}';`);
      expect(ts).toContain(`imports: [${className}]`);
    });

    /**
     * Đối chứng âm. Phải khoá theo RANH GIỚI từ: `'AlertComponent }'` là chuỗi
     * con của `'OlAlert }'` nên `toContain` báo sai — cùng họ bẫy
     * "kiểm chuỗi thô" đã ghi ở [[kiem-class-sinh-css-bang-chuoi-tho]].
     */
    it('không sinh tên suy sai cho ol-alert', () => {
      setInputs({ tag: 'ol-alert' });
      const ts = pg().generatedTs();
      expect(ts).not.toMatch(/\bimport \{ AlertComponent \}/);
      expect(ts).not.toMatch(/\bimports: \[AlertComponent\]/);
      // và đối chứng dương đi kèm: tên đúng phải có mặt
      expect(ts).toMatch(/\bimport \{ OlAlert \}/);
    });

    /** Đối chứng dương: luật suy vẫn đúng cho phần lớn selector còn lại. */
    it.each([
      ['ol-button', 'OlButton'],
      ['ol-icon-shape', 'OlIconShape'],
      ['ol-otp-input', 'OlOtpInput'],
    ])('%s vẫn suy được thành %s', (tag, className) => {
      setInputs({ tag: tag });
      expect(pg().generatedTs()).toContain(
        `import { ${className} } from '${OLKIT_CLASS_MODULE[className]}';`,
      );
    });
  });

  describe('code HTML sinh ra', () => {
    it('không có thuộc tính nào thì tự đóng thẻ', () => {
      expect(pg().generatedCode()).toBe('<ol-button />');
    });

    it('bỏ thuộc tính trùng giá trị mặc định', () => {
      setInputs({
        controls: [
          { name: 'size', type: 'select', value: 'base', default: 'base' },
          { name: 'color', type: 'select', value: 'danger', default: 'brand' },
        ],
      });
      // `showDefaults` nay mặc định BẬT, nên test này phải tự tắt — nó kiểm
      // đúng nhánh "ẩn thuộc tính trùng mặc định".
      pg().showDefaults.set(false);
      fixture.detectChanges();
      const html = pg().generatedCode();
      expect(html).toContain('color="danger"');
      expect(html).not.toContain('size=');
    });

    it('boolean và number dùng cú pháp binding []', () => {
      setInputs({
        controls: [
          { name: 'disabled', type: 'boolean', value: true, default: false },
          { name: 'max', type: 'number', value: 5, default: 0 },
        ],
      });
      const html = pg().generatedCode();
      expect(html).toContain('[disabled]="true"');
      expect(html).toContain('[max]="5"');
    });

    it('control có slot sinh phần tử con, không sinh thuộc tính', () => {
      setInputs({ controls: [{ name: 'icon', type: 'icon', value: 'star', slot: 'leftIcon' }] });
      const html = pg().generatedCode();
      expect(html).toContain('<ol-icon leftIcon name="star" />');
      expect(html).not.toContain('icon="star"');
      expect(html).toContain('</ol-button>');
    });

    it('slotContent nằm giữa thẻ mở và thẻ đóng', () => {
      setInputs({ slotContent: 'Gửi bài' });
      expect(pg().generatedCode()).toBe('<ol-button>\n  Gửi bài\n</ol-button>');
    });
  });

  describe('trạng thái', () => {
    it('setValue đè lên giá trị khởi tạo, reset trả về ban đầu', () => {
      setInputs({ controls: [{ name: 'color', type: 'select', value: 'brand' }] });
      expect(pg().valueOf('color')).toBe('brand');

      pg().setValue('color', 'danger');
      expect(pg().valueOf('color')).toBe('danger');

      pg().reset();
      expect(pg().valueOf('color')).toBe('brand');
    });

    it('OlIcon chỉ thêm vào imports khi có control icon hoặc slot', () => {
      expect(pg().generatedTs()).not.toContain('OlIcon');

      setInputs({ controls: [{ name: 'icon', type: 'icon', value: 'star' }] });
      expect(pg().generatedTs()).toContain('OlIcon');
    });
  });
  describe('popup chọn icon: bốn bộ, tên phải tra được', () => {
    /**
     * BUG-002: popup khoá cứng `assets/iconify/olkit/catalog.json` nên chỉ thấy
     * 443 icon của bộ olkit; 12.000+ icon của solar/mynaui/lucide không chọn
     * được. Lỗi thứ hai chồng lên: tên lưu ra không mang tiền tố bộ.
     *
     * Tiền tố KHÔNG phải chuyện thẩm mỹ — đếm khoá registry:
     *
     *   lucide  1829/1829 khoá đều có tiền tố  -> tên trần tra ra RỖNG
     *   solar   7759/7789 · mynaui 2658/2675   -> gần như bắt buộc
     *   olkit    443 trần + 443 tiền tố        -> để trần cho gọn
     *
     * `ol-icon` tra trượt thì render ô trống, không báo lỗi gì.
     */
    it('ghép tiền tố cho ba bộ cần, để trần cho olkit', () => {
      const c = pg();

      c.iconCollection.set('olkit');
      expect(c.fullIconName('star')).toBe('star');

      for (const collection of ['solar', 'mynaui', 'lucide']) {
        c.iconCollection.set(collection);
        expect(c.fullIconName('star')).toBe(`${collection}:star`);
        expect(c.fullIconName(`${collection}:star`)).toBe(`${collection}:star`);
      }
    });

    it('pickIcon lưu TÊN ĐẦY ĐỦ, không phải tên hiển thị trong lưới', () => {
      const c = pg();
      setInputs({ controls: [{ name: 'icon', type: 'icon', value: '' }] });

      c.iconCollection.set('lucide');
      c.pickIcon('icon', 'a-arrow-down');
      expect(c.valueOf('icon')).toBe('lucide:a-arrow-down');

      // ĐỐI CHỨNG: bộ không cần tiền tố thì giữ nguyên tên trần.
      c.iconCollection.set('olkit');
      c.pickIcon('icon', 'star');
      expect(c.valueOf('icon')).toBe('star');
    });

    it('khai đủ bốn bộ đã nạp trong kho', () => {
      expect(pg().iconCollections.map((b) => b.id)).toEqual(['olkit', 'solar', 'mynaui', 'lucide']);
    });
  });
  describe('hiện cả giá trị mặc định', () => {
    /**
     * Trang docs phục vụ HAI nhu cầu ngược nhau: người ĐỌC cần thấy component
     * có những thuộc tính gì và mặc định bao nhiêu; người COPY chỉ cần phần
     * khác mặc định. Trước đây chỉ có vế thứ hai, nên ở trạng thái mặc định
     * code sinh ra là `<ol-button>Button text</ol-button>` — không dạy được gì.
     */
    it('tắt: bỏ thuộc tính trùng mặc định · bật: liệt kê đủ', () => {
      setInputs({
        controls: [
          { name: 'size', type: 'select', value: 'base', default: 'base' },
          { name: 'color', type: 'select', value: 'brand', default: 'brand' },
          { name: 'disabled', type: 'boolean', value: false, default: false },
        ],
      });

      // `showDefaults` nay mặc định BẬT — test kiểm CẢ HAI nhánh nên phải tự
      // tắt trước rồi mới bật lại.
      pg().showDefaults.set(false);
      const withoutDefaults = pg().generatedCode();
      expect(withoutDefaults).toBe('<ol-button />');

      pg().showDefaults.set(true);
      const withDefaults = pg().generatedCode();
      for (const t of ['size="base"', 'color="brand"', '[disabled]="false"']) {
        expect(withDefaults).toContain(t);
      }
    });

    it('dấu > xuống dòng riêng, không dính thuộc tính cuối', () => {
      setInputs({
        controls: [{ name: 'color', type: 'select', value: 'danger', default: 'brand' }],
        slotContent: 'Gửi bài',
      });
      const html = pg().generatedCode();
      expect(html).toContain('color="danger"\n>');
      expect(html).not.toMatch(/color="danger">/);
    });

    it('control icon rỗng KHÔNG sinh thẻ ol-icon', () => {
      setInputs({ controls: [{ name: 'leftIcon', type: 'icon', value: '', slot: 'leftIcon' }] });
      expect(pg().generatedCode()).not.toContain('<ol-icon');

      // ĐỐI CHỨNG DƯƠNG: có giá trị thì phải sinh thẻ.
      setInputs({
        controls: [{ name: 'leftIcon', type: 'icon', value: 'star', slot: 'leftIcon' }],
      });
      expect(pg().generatedCode()).toContain('<ol-icon leftIcon name="star" />');
    });
  });

  /**
   * Trang `/tooltip` đặt `tag="ol-button"` vì playground dựng một nút để rê
   * chuột vào, nhưng thứ nó điều khiển là **directive** `[olTooltip]`. Mã mẫu
   * sinh ra chỉ `import { OlButton }` — người copy về sẽ KHÔNG có directive nên
   * tooltip không chạy, mà build vẫn xanh.
   *
   * Thêm input `extraImports` để trang khai lớp phụ cần import.
   */
  describe('DocPlaygroundComponent — extraImports', () => {
    it('không khai thì mã mẫu chỉ import lớp của tag', () => {
      setInputs({ tag: 'ol-button' });
      const ts = pg().generatedTs();
      expect(ts).toContain("import { OlButton } from '@edmicro/olkit/button'");
      expect(ts).toContain('imports: [OlButton]');
    });

    it('khai extraImports thì lớp đó vào cả import lẫn imports[]', () => {
      setInputs({ tag: 'ol-button', extraImports: ['OlTooltipDirective'] });
      const ts = pg().generatedTs();
      expect(ts).toContain(
        "import { OlButton } from '@edmicro/olkit/button';\nimport { OlTooltipDirective } from '@edmicro/olkit/tooltip';",
      );
      expect(ts).toContain('imports: [OlButton, OlTooltipDirective]');
    });

    it('không trùng lặp nếu khai lại chính lớp của tag', () => {
      setInputs({ tag: 'ol-button', extraImports: ['OlButton'] });
      const ts = pg().generatedTs();
      // ĐỐI CHỨNG DƯƠNG: vẫn phải sinh ra dòng import
      expect(ts).toContain('@edmicro/olkit');
      expect(ts.match(/OlButton/g)?.length).toBe(2); // đúng 2: dòng import + imports[]
    });
  });

  /**
   * BUG-006 mục 4 / BUG-007 mục 5: người dùng yêu cầu code mẫu **hiện đủ giá
   * trị mặc định**. Công tắc đã có và chạy đúng, chỉ là mặc định TẮT và nằm
   * khuất dưới thanh tab code.
   *
   * Đổi mặc định sang BẬT: trang tài liệu nên cho thấy toàn bộ API và giá trị
   * mặc định, người đọc tự tắt nếu muốn code gọn.
   */
  describe('showDefaults mặc định BẬT', () => {
    // Phải khai `controls`: không có control thì không sinh thuộc tính nào,
    // code ra `<ol-button />` dù bật hay tắt — lượt viết test đầu quên.
    const TWO_CONTROLS = [
      { name: 'size', type: 'select' as const, value: 'base', default: 'base' },
      { name: 'color', type: 'select' as const, value: 'brand', default: 'brand' },
    ];

    it('mặc định bật, code sinh ra kèm giá trị mặc định', () => {
      setInputs({ tag: 'ol-button', controls: TWO_CONTROLS });
      expect(pg().showDefaults()).toBe(true);
      const html = pg().generatedCode();
      // ĐỐI CHỨNG DƯƠNG: phải sinh ra code, không rỗng
      expect(html.length).toBeGreaterThan(10);
      expect(html).toContain('color=');
    });

    it('tắt đi thì code gọn lại — công tắc vẫn chạy hai chiều', () => {
      setInputs({ tag: 'ol-button', controls: TWO_CONTROLS });
      const lengthWithDefaults = pg().generatedCode().length;
      pg().showDefaults.set(false);
      fixture.detectChanges();
      expect(pg().generatedCode().length).toBeLessThan(lengthWithDefaults);
    });
  });
  /**
   * `twoWayWhen`: prop là `model()` mà component tự ghi ngược (ví dụ
   * `multiple` khi bật `multipleToggle`) thì mã mẫu phải là `[(multiple)]`,
   * không phải `[multiple]="false"` — copy về sẽ lệch với công tắc trong ô.
   */
  describe('twoWayWhen', () => {
    const CONTROLS: PlaygroundControl[] = [
      {
        name: 'multiple',
        type: 'boolean',
        value: false,
        default: false,
        twoWayWhen: 'multipleToggle',
      },
      { name: 'multipleToggle', type: 'boolean', value: false, default: false },
    ];

    it('control điều kiện tắt thì vẫn sinh một chiều', () => {
      setInputs({ tag: 'ol-select', controls: CONTROLS });
      const html = pg().generatedCode();
      expect(html).toContain('[multiple]="false"');
      expect(html).not.toContain('[(multiple)]');
    });

    it('control điều kiện bật thì sinh [(multiple)], kể cả khi showDefaults tắt', () => {
      setInputs({ tag: 'ol-select', controls: CONTROLS });
      pg().showDefaults.set(false);
      pg().setValue('multipleToggle', true);
      fixture.detectChanges();
      const html = pg().generatedCode();
      expect(html).toContain('[(multiple)]="multiple"');
      expect(html).toContain('[multipleToggle]="true"');
      expect(html).not.toContain('[multiple]=');
    });
  });
});

/**
 * Playground của `ol-select` / `ol-cascade-select` bind `[(value)]` (không qua
 * `writeValue`), nên trang phải tự đưa giá trị về đúng dạng khi control
 * `multiple` / `multipleToggle` đổi — cùng luật với component.
 */
describe('reshapeForMultiple', () => {
  const TOGGLE_SINGLE = { multiple: false, multipleToggle: true };
  const TOGGLE_MULTI = { multiple: true, multipleToggle: true };
  const PLAIN_SINGLE = { multiple: false, multipleToggle: false };
  const PLAIN_MULTI = { multiple: true, multipleToggle: false };

  it('có multipleToggle: giá trị trần thành [v], trống thành [] — ở cả hai chế độ', () => {
    for (const shape of [TOGGLE_SINGLE, TOGGLE_MULTI]) {
      expect(reshapeForMultiple('toan', shape)).toEqual(['toan']);
      expect(reshapeForMultiple(0, shape)).toEqual([0]);
      expect(reshapeForMultiple(null, shape)).toEqual([]);
      expect(reshapeForMultiple(undefined, shape)).toEqual([]);
      expect(reshapeForMultiple('', shape)).toEqual([]);
    }
  });

  it('có multipleToggle, đơn chọn: cắt còn phần tử ĐẦU, không lọc mục rỗng', () => {
    expect(reshapeForMultiple(['toan', 'li'], TOGGLE_SINGLE)).toEqual(['toan']);
    // [null] là đã chọn "Tất cả" — phải giữ, không về [].
    expect(reshapeForMultiple([null], TOGGLE_SINGLE)).toEqual([null]);
    expect(reshapeForMultiple([null, 'toan'], TOGGLE_SINGLE)).toEqual([null]);
    expect(reshapeForMultiple([], TOGGLE_SINGLE)).toEqual([]);
  });

  it('có multipleToggle, đa chọn: mảng giữ nguyên', () => {
    const arr = ['toan', 'li'];
    expect(reshapeForMultiple(arr, TOGGLE_MULTI)).toBe(arr);
    expect(reshapeForMultiple([null], TOGGLE_MULTI)).toEqual([null]);
  });

  it('không có công tắc: đa chọn bọc [v], đơn chọn giữ mục đầu hoặc null', () => {
    expect(reshapeForMultiple('toan', PLAIN_MULTI)).toEqual(['toan']);
    expect(reshapeForMultiple(null, PLAIN_MULTI)).toEqual([]);
    expect(reshapeForMultiple(['toan', 'li'], PLAIN_SINGLE)).toBe('toan');
    expect(reshapeForMultiple([], PLAIN_SINGLE)).toBeNull();
    expect(reshapeForMultiple('toan', PLAIN_SINGLE)).toBe('toan');
  });

  it('gọi lại trên giá trị đã đúng dạng thì giữ nguyên, không bọc lồng [[v]]', () => {
    for (const shape of [TOGGLE_SINGLE, TOGGLE_MULTI, PLAIN_MULTI]) {
      const once = reshapeForMultiple('toan', shape);
      expect(reshapeForMultiple(once, shape)).toEqual(['toan']);
    }
  });
});

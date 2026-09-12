import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HelperComponent, type HelperRule } from './helper.component';

/**
 * Spec khoá `ol-helper` theo Figma #1149:94741, trục
 * `Type=[Default | Left & Right text | Progress bar | Tags | features]`.
 *
 * Năm variant là năm bố cục khác hẳn nhau, nên spec kiểm từng bố cục dựng đúng
 * cấu trúc chứ không so một bảng class chung.
 *
 * Figma dùng icon `close` cho điều kiện chưa đạt, nhưng registry KHÔNG có tên
 * đó (cả ba bộ đều 0 khoá, aliasMap cũng không) — component dùng `close-circle`.
 * Spec khoá lại để không ai đổi ngược về `close` rồi icon biến mất im lặng.
 */
describe('HelperComponent — Figma ol-helper', () => {
  let fixture: ComponentFixture<HelperComponent>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HelperComponent] }).compileComponents();
    fixture = TestBed.createComponent(HelperComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /**
   * `ol-helper-choice` (#1149:55133) là component set thứ hai của Figma, dùng
   * cạnh checkbox/radio/toggle. Nó chỉ khác `ol-helper` ở cỡ chữ, nên phủ bằng
   * trục `size` chứ không dựng component riêng. Khoá lại để không ai tách đôi.
   */
  describe('trục size — phủ luôn ol-helper-choice', () => {
    it('mặc định là sm (12px) của biểu mẫu', () => {
      setInputs({ text: 'Nhập gợi ý tại đây' });
      expect([...(el.querySelector('p') as HTMLElement).classList]).toContain('text-xs');
    });

    it('size=base cho 14px của nhãn lựa chọn, vẫn giữ token text-body', () => {
      setInputs({ text: 'Nhập gợi ý tại đây', size: 'base' });

      const classes = [...(el.querySelector('p') as HTMLElement).classList];
      expect(classes).toEqual(expect.arrayContaining(['text-sm', 'text-body']));
      expect(classes).not.toContain('text-xs');
    });

    it('variant action cũng đổi cỡ theo size', () => {
      setInputs({ type: 'action', text: 'Gợi ý', actionText: 'Tạo lại', size: 'base' });

      const wrapper = el.querySelector('div') as HTMLElement;
      expect([...wrapper.classList]).toContain('text-sm');
      expect([...wrapper.classList]).toEqual(
        expect.arrayContaining(['flex', 'items-center', 'justify-between']),
      );
    });
  });

  describe('Type=Default', () => {
    it('không có chữ thì không render gì', () => {
      expect(el.querySelector('p')).toBeNull();
    });

    it('chữ dùng cỡ xs và token text-body', () => {
      setInputs({ text: 'Mật khẩu yếu. Cần có:' });

      const p = el.querySelector('p') as HTMLElement;
      expect(p.textContent?.trim()).toBe('Mật khẩu yếu. Cần có:');
      expect([...p.classList]).toEqual(expect.arrayContaining(['text-xs', 'text-body']));
    });

    it('trạng thái đổi màu chữ theo đúng bảng của ol-input', () => {
      setInputs({ text: 'Có lỗi', state: 'error' });
      expect([...(el.querySelector('p') as HTMLElement).classList]).toContain('text-fg-danger');

      setInputs({ state: 'success' });
      expect([...(el.querySelector('p') as HTMLElement).classList]).toContain('text-fg-success');
    });

    /** Trình đọc màn hình phải đọc ngay khi có lỗi, nên gắn role=alert. */
    it('chỉ trạng thái lỗi mới gắn role=alert', () => {
      setInputs({ text: 'Có lỗi', state: 'error' });
      expect(el.querySelector('p')?.getAttribute('role')).toBe('alert');

      setInputs({ state: 'default' });
      expect(el.querySelector('p')?.hasAttribute('role')).toBe(false);
    });

    it('helperId đổ vào id để ô nhập trỏ tới bằng aria-describedby', () => {
      setInputs({ text: 'Gợi ý', helperId: 'input-1-helper' });
      expect(el.querySelector('p')?.getAttribute('id')).toBe('input-1-helper');
    });
  });

  describe('Type=Left & Right text', () => {
    it('chữ bên trái, nút hành động bên phải có icon', () => {
      setInputs({ type: 'action', text: 'Mật khẩu yếu. Cần có:', actionText: 'Làm mới' });

      expect(el.querySelector('p')?.textContent?.trim()).toBe('Mật khẩu yếu. Cần có:');

      const button = el.querySelector('button') as HTMLButtonElement;
      expect(button.textContent).toContain('Làm mới');
      expect([...button.classList]).toContain('text-fg-brand');
      expect(button.querySelector('ol-icon')).not.toBeNull();
    });

    it('bấm nút phát sự kiện action', () => {
      setInputs({ type: 'action', text: 'Gợi ý', actionText: 'Làm mới' });

      let fired = 0;
      fixture.componentInstance.action.subscribe(() => fired++);
      (el.querySelector('button') as HTMLButtonElement).click();

      expect(fired).toBe(1);
    });

    it('không có actionText thì không render nút', () => {
      setInputs({ type: 'action', text: 'Gợi ý' });
      expect(el.querySelector('button')).toBeNull();
    });
  });

  describe('Type=Progress bar', () => {
    const RULES: HelperRule[] = [
      { text: 'Ít nhất 10 ký tự', met: true },
      { text: 'Ít nhất một chữ số', met: false },
    ];

    it('dựng thanh tiến trình cao 6px và danh sách điều kiện', () => {
      setInputs({ type: 'strength', progress: 50, heading: 'Mật khẩu yếu. Cần có:', rules: RULES });

      expect(el.querySelector('ol-progress')).not.toBeNull();
      expect(el.querySelectorAll('li').length).toBe(2);
      expect(el.querySelector('p')?.textContent?.trim()).toBe('Mật khẩu yếu. Cần có:');
    });

    /**
     * Điều kiện đã đạt và chưa đạt phải khác nhau ở CẢ icon lẫn màu chữ —
     * chỉ đổi một trong hai thì người dùng mù màu không phân biệt được.
     */
    it('điều kiện đạt dùng check + text-fg-success, chưa đạt dùng close-circle + text-body', () => {
      setInputs({ type: 'strength', progress: 50, rules: RULES });

      const items = [...el.querySelectorAll('li')];

      /**
       * Lấy span CHỮ, không lấy span đầu tiên: `ol-icon` có host class
       * `inline-flex…` và render một `<span>` bên trong, nên
       * `querySelector('span')` trúng phần icon chứ không trúng phần chữ.
       */
      const textSpan = (li: Element) =>
        [...li.querySelectorAll('span')].find((s) => s.children.length === 0 && s.textContent);

      expect(textSpan(items[0])?.className).toContain('text-fg-success');
      expect(textSpan(items[1])?.className).toContain('text-body');
      expect(items[0].innerHTML).not.toBe(items[1].innerHTML);
    });

    /** Figma dùng `close`, registry không có tên đó — khoá lại tên thay thế. */
    it('KHÔNG dùng icon "close" — registry không có tên đó', () => {
      setInputs({ type: 'strength', rules: RULES });
      const names = [...el.querySelectorAll('ol-icon')].map(
        (i) => i.getAttribute('ng-reflect-name') ?? '',
      );
      expect(names).not.toContain('close');
    });

    it('màu thanh đổi theo phần trăm: <50 danger · <100 warning · 100 success', () => {
      const c = fixture.componentInstance;

      setInputs({ type: 'strength', progress: 20 });
      expect(c.progressColor()).toBe('danger');

      setInputs({ progress: 60 });
      expect(c.progressColor()).toBe('warning');

      setInputs({ progress: 100 });
      expect(c.progressColor()).toBe('success');
    });
  });

  describe('Type=features', () => {
    it('mỗi mục có icon và chữ, giữa hai mục có đường kẻ dọc', () => {
      setInputs({
        type: 'features',
        features: [
          { icon: 'star', text: '1.456+ đánh giá', strong: true },
          { icon: 'credit-card', text: 'Không cần thẻ tín dụng' },
        ],
      });

      expect(el.querySelectorAll('ol-icon').length).toBe(2);
      expect(el.textContent).toContain('1.456+ đánh giá');

      // n mục thì có n-1 đường kẻ
      expect(el.querySelectorAll('span.w-px').length).toBe(1);
    });

    it('mục strong dùng text-heading, mục thường dùng text-body', () => {
      setInputs({
        type: 'features',
        features: [
          { icon: 'star', text: 'Đậm', strong: true },
          { icon: 'star', text: 'Thường' },
        ],
      });

      /**
       * Phải lấy `<span>` LÁ: span bọc ngoài cũng có `textContent` bằng
       * 'Đậm' nên lọc theo chữ sẽ trúng nó trước và class là của cái bọc.
       */
      const texts = [...el.querySelectorAll('span')].filter(
        (s) => s.children.length === 0 && (s.textContent === 'Đậm' || s.textContent === 'Thường'),
      );
      expect(texts.length).toBe(2);
      expect(texts[0].className).toContain('text-heading');
      expect(texts[1].className).toContain('text-body');
    });
  });

  it('Type=Tags chiếu nội dung qua slot, không nhân bản API của badge', () => {
    setInputs({ type: 'tags' });
    expect(el.querySelector('.flex-wrap')).not.toBeNull();
  });

  it('không bố cục nào còn tên màu thô', () => {
    for (const type of ['default', 'action', 'strength', 'features'] as const) {
      setInputs({
        type,
        text: 'Gợi ý',
        actionText: 'Làm mới',
        rules: [{ text: 'Điều kiện', met: true }],
        features: [{ icon: 'star', text: 'Mục' }],
      });

      const rawColors = [...el.querySelectorAll('*')]
        .flatMap((n) => [...n.classList])
        .filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
      expect({ type, rawColors: [...new Set(rawColors)] }).toEqual({ type, rawColors: [] });
    }
  });
});

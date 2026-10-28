import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlRating, type RatingType } from './rating.component';

/**
 * Spec khoá màu stars của `ol-rating` theo Figma `ol-rating` (#1149:82444):
 * stars đầy #FFC022 = token `text-fg-yellow`, đúng biến Figma bind
 * (`colors/text/text-fg-yellow`). Trước đây code dùng `text-yellow-300`
 * (#FFD666) — lệch màu thật — rồi được đổi sang `text-fg-yellow`, đúng hex
 * nhưng SAI KÊNH: `--color-warning` trỏ vào `--border-warning`, tức kênh
 * viền. Nay trùng hex nên không lộ, nhưng tách ra là stars đổi màu theo viền.
 * Sao rỗng dùng `text-fg-disabled`.
 */
describe('OlRating', () => {
  let fixture: ComponentFixture<OlRating>;
  let el: HTMLElement;

  // Sao nay dùng `ol-icon` (đổi từ SVG thô 2026-09-16) — đếm theo thẻ
  // component, không theo `svg`: mọi icon đều render một `svg` bên trong.
  // Sao nay là `<span class="text-fg-*"><ol-icon name="star" /></span>` (đổi từ
  // SVG thô 2026-09-16). Class MÀU nằm ở `span` bọc chứ không phải `ol-icon`,
  // nên trả về span — vừa đếm được số sao, vừa đọc được màu.
  const stars = () =>
    [...el.querySelectorAll('ol-icon[name="star"]')].map((i) => i.parentElement as HTMLElement);

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlRating] }).compileComponents();
    fixture = TestBed.createComponent(OlRating);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định 5 stars, tất cả đều đầy', () => {
    expect(stars().length).toBe(5);
    for (const s of stars()) expect([...s.classList]).toContain('text-fg-yellow');
  });

  it('rating=3/5 — ba stars đầy, hai stars rỗng', () => {
    setInputs({ rating: 3, max: 5 });
    const filled = stars().filter((s) => s.classList.contains('text-fg-yellow')).length;
    const empty = stars().filter((s) => s.classList.contains('text-fg-disabled')).length;

    expect({ filled, empty }).toEqual({ filled: 3, empty: 2 });
  });

  it('max đổi thì số stars đổi theo', () => {
    setInputs({ rating: 2, max: 10 });
    expect(stars().length).toBe(10);
  });

  it('một stars không bao giờ vừa đầy vừa rỗng', () => {
    setInputs({ rating: 2, max: 4 });
    for (const [i, s] of stars().entries()) {
      const c = [...s.classList];
      const colorCount = ['text-fg-yellow', 'text-fg-disabled'].filter((m) => c.includes(m)).length;
      expect({ stars: i, colorCount }).toEqual({ stars: i, colorCount: 1 });
    }
  });

  it('không còn tên màu thô', () => {
    setInputs({ rating: 3, max: 5 });
    const rawColors = stars()
      .flatMap((s) => [...s.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(rawColors)]).toEqual([]);
  });

  it('KHÔNG dùng text-warning — đó là kênh viền, không phải màu chữ', () => {
    setInputs({ rating: 3, max: 5 });
    for (const s of stars()) expect([...s.classList]).not.toContain('text-warning');
  });
});

/**
 * Trục `Type=[Default|With badge|Radio input]` của Figma `ol-rating`
 * (#1149:82444). Code trước đây chỉ làm được `Default`.
 *
 * Màu nút số lấy từ Figma `ol-checkbox-radio-form` Type=Simple
 * (#1149:54756 Initial · #1149:54787 Hover · #1149:54818 Checked).
 */
describe('OlRating — trục Type khớp Figma', () => {
  let fixture: ComponentFixture<OlRating>;
  let el: HTMLElement;

  // Sao nay dùng `ol-icon` (đổi từ SVG thô 2026-09-16).
  // Sao nay là `<span class="text-fg-*"><ol-icon name="star" /></span>` (đổi từ
  // SVG thô 2026-09-16). Class MÀU nằm ở `span` bọc chứ không phải `ol-icon`,
  // nên trả về span — vừa đếm được số sao, vừa đọc được màu.
  const stars = () =>
    [...el.querySelectorAll('ol-icon[name="star"]')].map((i) => i.parentElement as HTMLElement);

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlRating] }).compileComponents();
    fixture = TestBed.createComponent(OlRating);
    el = fixture.nativeElement as HTMLElement;
  });

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  it('default — dãy stars, kèm chữ điểm khi có score', () => {
    setInputs({ type: 'default', score: '5.0' });
    expect(stars().length).toBe(5);
    expect(el.querySelector('span.text-sm, span.text-xs')?.textContent?.trim()).toBe('5.0');
    expect(el.querySelectorAll('input[type=radio]').length).toBe(0);
  });

  it('default — không có score thì không render chữ thừa', () => {
    setInputs({ type: 'default' });
    // `ol-icon` tự bọc một `span`, nên chỉ đếm span MANG CHỮ.
    const spansWithText = [...el.querySelectorAll('span')].filter((x) => x.textContent?.trim());
    expect(spansWithText.length).toBe(0);
  });

  it('with-badge — badge hiệu dùng bg-brand-softer và text-fg-brand-strong', () => {
    setInputs({ type: 'with-badge', badgeText: '4,8 trên 5' });
    const badge = el.querySelector('span.rounded-md') as HTMLElement;
    expect(badge.textContent?.trim()).toBe('4,8 trên 5');
    expect(badge.classList.contains('bg-brand-softer')).toBe(true);
    expect(badge.classList.contains('text-fg-brand-strong')).toBe(true);
    // stars vẫn còn
    expect(stars().length).toBe(5);
  });

  describe('radio-input', () => {
    const buttons = () => [...el.querySelectorAll('label')] as HTMLLabelElement[];

    beforeEach(() => {
      setInputs({
        type: 'radio-input',
        max: 5,
        minLabel: 'Không hài lòng',
        maxLabel: 'Rất hài lòng',
      });
    });

    it('Figma vẽ 0..max, tức max + 1 nút', () => {
      expect(buttons().length).toBe(6);
      expect(buttons().map((n) => n.textContent?.trim())).toEqual(['0', '1', '2', '3', '4', '5']);
    });

    it('không render stars ở kiểu này', () => {
      expect(stars().length).toBe(0);
    });

    /**
     * Thang dài (0..10 = 11 ô × 36px = 396px) phải CUỘN được khi hẹp, không
     * tràn ra ngoài khung xén. Đo /rating ở 500px trước khi sửa: 1 ô nằm ngoài
     * `<main>` (overflow-x: hidden); ở 360px là 5/11 ô không bấm tới.
     *
     * Phải là CUỘN chứ không phải xuống dòng: các ô chồng viền bằng `-ms-px`
     * nên `flex-wrap` phá bo góc đầu/cuối hàng. Figma `Radio input` cũng đặt
     * `NO_WRAP`.
     */
    it('cụm nút cuộn ngang được, ô không co lại', () => {
      const scaleRow = el.querySelector('[role=radiogroup] > div');
      expect(scaleRow).toBeTruthy();
      const cls = [...(scaleRow as HTMLElement).classList];
      expect(cls).toContain('overflow-x-auto');
      expect(cls).toContain('min-w-0');
      // KHÔNG được cho xuống dòng
      expect(cls).not.toContain('flex-wrap');

      // mỗi ô giữ nguyên bề rộng khi cụm chật
      for (const o of el.querySelectorAll('[role=radiogroup] label')) {
        expect([...o.classList]).toContain('shrink-0');
      }
    });

    it('nhãn hai đầu hiển thị đúng', () => {
      const labels = [...el.querySelectorAll('span')]
        .map((x) => x.textContent?.trim())
        .filter(Boolean);
      expect(labels).toEqual(['Không hài lòng', 'Rất hài lòng']);
    });

    it('nút dính liền: chỉ nút đầu bo trái, chỉ nút cuối bo phải', () => {
      const n = buttons();
      expect({
        roundedStart: n.map((x) => x.classList.contains('rounded-s-md')),
        roundedEnd: n.map((x) => x.classList.contains('rounded-e-md')),
      }).toEqual({
        roundedStart: [true, false, false, false, false, false],
        roundedEnd: [false, false, false, false, false, true],
      });
    });

    it('chọn một nút thì đúng MỘT nút mang màu Checked', () => {
      for (const v of [0, 3, 5]) {
        fixture.componentRef.setInput('value', v);
        fixture.detectChanges();
        const selected = buttons().filter((x) => x.classList.contains('bg-brand-softer'));
        expect({ v, count: selected.length, labels: selected[0]?.textContent?.trim() }).toEqual({
          v,
          count: 1,
          labels: String(v),
        });
      }
    });

    it('nút chưa chọn KHÔNG mang màu Checked, và ngược lại — hai nhóm loại trừ', () => {
      fixture.componentRef.setInput('value', 2);
      fixture.detectChanges();
      for (const [i, x] of buttons().entries()) {
        const checked = x.classList.contains('bg-brand-softer');
        const initial = x.classList.contains('bg-neutral-primary-soft');
        expect({ i, checked, initial }).toEqual({ i, checked: i === 2, initial: i !== 2 });
      }
    });

    it('bấm radio cập nhật value qua model', () => {
      const control = el.querySelectorAll('input[type=radio]')[4] as HTMLInputElement;
      control.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      expect(fixture.componentInstance.value()).toBe(4);
    });

    it('mọi radio cùng một name để chỉ chọn được một', () => {
      const names = [...el.querySelectorAll('input[type=radio]')].map((x) =>
        (x as HTMLInputElement).getAttribute('name'),
      );
      expect(new Set(names).size).toBe(1);
      expect(names[0]).toBeTruthy();
    });
  });

  it('cả ba kiểu đều không dùng màu thô', () => {
    for (const t of ['default', 'with-badge', 'radio-input'] as RatingType[]) {
      setInputs({ type: t, score: '5.0', badgeText: '4,8', minLabel: 'a', maxLabel: 'b' });
      const rawColors = [...el.querySelectorAll('*')]
        .flatMap((x) => [...x.classList])
        .filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
      expect({ t, rawColors: [...new Set(rawColors)] }).toEqual({ t, rawColors: [] });
    }
  });
});

describe('OlRating — max ngoài miền không làm nổ Array()', () => {
  /**
   * `Array(n)` NÉM "Invalid array length" với n âm hoặc n lẻ (1.5), và
   * `undefined` từ binding cũng lọt xuống đây (Angular chỉ dùng giá trị mặc
   * định khi input KHÔNG được bind — xem BUG-009).
   *
   * Đo /rating ngày 2026-09-15: đặt `max = -1` MỘT lần là component hỏng
   * VĨNH VIỄN — Angular ngừng cập nhật computed sau lỗi, nên đặt lại `max = 3`
   * hợp lệ vẫn ném và bề rộng kẹt ở 29px thay vì 85px.
   *
   * Cũng chặn trần: `max = 999999` dựng gần một triệu phần tử và treo trang.
   */
  const starCountFor = (max: unknown) => {
    const f = TestBed.createComponent(OlRating);
    f.componentRef.setInput('max', max);
    f.detectChanges();
    return (f.componentInstance as { stars: () => number[] }).stars().length;
  };

  it('ĐỐI CHỨNG DƯƠNG: max hợp lệ cho đúng số sao', () => {
    expect(starCountFor(5)).toBe(5);
    expect(starCountFor(3)).toBe(3);
  });

  it('max âm / 0 / undefined không ném, trả mảng rỗng', () => {
    for (const v of [-1, 0, -999999, undefined, null, 'abc']) {
      expect(() => starCountFor(v)).not.toThrow();
      expect(starCountFor(v)).toBe(0);
    }
  });

  it('max lẻ làm tròn xuống', () => {
    expect(starCountFor(1.5)).toBe(1);
    expect(starCountFor(4.9)).toBe(4);
  });

  it('max quá lớn bị chặn ở 50, không dựng triệu phần tử', () => {
    expect(starCountFor(999999)).toBe(50);
  });

  it('radioValues cũng an toàn — max+1 không vượt miền', () => {
    const f = TestBed.createComponent(OlRating);
    f.componentRef.setInput('max', -1);
    f.detectChanges();
    const rv = (f.componentInstance as { radioValues: () => number[] }).radioValues();
    expect(rv).toEqual([0]); // 0..0
  });
});

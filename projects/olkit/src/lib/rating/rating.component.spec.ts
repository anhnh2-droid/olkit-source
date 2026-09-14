import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RatingComponent, type RatingType } from './rating.component';

/**
 * Spec khoá màu stars của `ol-rating` theo Figma `ol-rating` (#1149:82444):
 * stars đầy #FFC022 = token `text-fg-yellow`, đúng biến Figma bind
 * (`colors/text/text-fg-yellow`). Trước đây code dùng `text-yellow-300`
 * (#FFD666) — lệch màu thật — rồi được đổi sang `text-fg-yellow`, đúng hex
 * nhưng SAI KÊNH: `--color-warning` trỏ vào `--border-warning`, tức kênh
 * viền. Nay trùng hex nên không lộ, nhưng tách ra là stars đổi màu theo viền.
 * Sao rỗng dùng `text-fg-disabled`.
 */
describe('RatingComponent', () => {
  let fixture: ComponentFixture<RatingComponent>;
  let el: HTMLElement;

  const stars = () => [...el.querySelectorAll('svg')] as SVGElement[];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RatingComponent] }).compileComponents();
    fixture = TestBed.createComponent(RatingComponent);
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
describe('RatingComponent — trục Type khớp Figma', () => {
  let fixture: ComponentFixture<RatingComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RatingComponent] }).compileComponents();
    fixture = TestBed.createComponent(RatingComponent);
    el = fixture.nativeElement as HTMLElement;
  });

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  it('default — dãy stars, kèm chữ điểm khi có score', () => {
    setInputs({ type: 'default', score: '5.0' });
    expect(el.querySelectorAll('svg').length).toBe(5);
    expect(el.querySelector('span')?.textContent?.trim()).toBe('5.0');
    expect(el.querySelectorAll('input[type=radio]').length).toBe(0);
  });

  it('default — không có score thì không render chữ thừa', () => {
    setInputs({ type: 'default' });
    expect(el.querySelectorAll('span').length).toBe(0);
  });

  it('with-badge — badge hiệu dùng bg-brand-softer và text-fg-brand-strong', () => {
    setInputs({ type: 'with-badge', badgeText: '4,8 trên 5' });
    const badge = el.querySelector('span') as HTMLElement;
    expect(badge.textContent?.trim()).toBe('4,8 trên 5');
    expect(badge.classList.contains('bg-brand-softer')).toBe(true);
    expect(badge.classList.contains('text-fg-brand-strong')).toBe(true);
    // stars vẫn còn
    expect(el.querySelectorAll('svg').length).toBe(5);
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
      expect(el.querySelectorAll('svg').length).toBe(0);
    });

    it('nhãn hai đầu hiển thị đúng', () => {
      const labels = [...el.querySelectorAll('span')].map((x) => x.textContent?.trim());
      expect(labels).toEqual(['Không hài lòng', 'Rất hài lòng']);
    });

    it('nút dính liền: chỉ nút đầu bo trái, chỉ nút cuối bo phải', () => {
      const n = buttons();
      expect({
        dauTrai: n.map((x) => x.classList.contains('rounded-s-md')),
        cuoiPhai: n.map((x) => x.classList.contains('rounded-e-md')),
      }).toEqual({
        dauTrai: [true, false, false, false, false, false],
        cuoiPhai: [false, false, false, false, false, true],
      });
    });

    it('chọn một nút thì đúng MỘT nút mang màu Checked', () => {
      for (const v of [0, 3, 5]) {
        fixture.componentRef.setInput('value', v);
        fixture.detectChanges();
        const selected = buttons().filter((x) => x.classList.contains('bg-brand-softer'));
        expect({ v, so: selected.length, labels: selected[0]?.textContent?.trim() }).toEqual({
          v,
          so: 1,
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

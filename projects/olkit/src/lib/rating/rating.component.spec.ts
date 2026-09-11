import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RatingComponent, type RatingType } from './rating.component';

/**
 * Spec khoá màu sao của `ol-rating` theo Figma `ol-rating` (#1149:82444):
 * sao đầy #FFC022 = token `text-fg-yellow`, đúng biến Figma bind
 * (`colors/text/text-fg-yellow`). Trước đây code dùng `text-yellow-300`
 * (#FFD666) — lệch màu thật — rồi được đổi sang `text-fg-yellow`, đúng hex
 * nhưng SAI KÊNH: `--color-warning` trỏ vào `--border-warning`, tức kênh
 * viền. Nay trùng hex nên không lộ, nhưng tách ra là sao đổi màu theo viền.
 * Sao rỗng dùng `text-fg-disabled`.
 */
describe('RatingComponent', () => {
  let fixture: ComponentFixture<RatingComponent>;
  let el: HTMLElement;

  const sao = () => [...el.querySelectorAll('svg')] as SVGElement[];

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [RatingComponent] }).compileComponents();
    fixture = TestBed.createComponent(RatingComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mặc định 5 sao, tất cả đều đầy', () => {
    expect(sao().length).toBe(5);
    for (const s of sao()) expect([...s.classList]).toContain('text-fg-yellow');
  });

  it('rating=3/5 — ba sao đầy, hai sao rỗng', () => {
    dat({ rating: 3, max: 5 });
    const day = sao().filter((s) => s.classList.contains('text-fg-yellow')).length;
    const rong = sao().filter((s) => s.classList.contains('text-fg-disabled')).length;

    expect({ day, rong }).toEqual({ day: 3, rong: 2 });
  });

  it('max đổi thì số sao đổi theo', () => {
    dat({ rating: 2, max: 10 });
    expect(sao().length).toBe(10);
  });

  it('một sao không bao giờ vừa đầy vừa rỗng', () => {
    dat({ rating: 2, max: 4 });
    for (const [i, s] of sao().entries()) {
      const c = [...s.classList];
      const soMau = ['text-fg-yellow', 'text-fg-disabled'].filter((m) => c.includes(m)).length;
      expect({ sao: i, soMau }).toEqual({ sao: i, soMau: 1 });
    }
  });

  it('không còn tên màu thô', () => {
    dat({ rating: 3, max: 5 });
    const tho = sao()
      .flatMap((s) => [...s.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(tho)]).toEqual([]);
  });

  it('KHÔNG dùng text-warning — đó là kênh viền, không phải màu chữ', () => {
    dat({ rating: 3, max: 5 });
    for (const s of sao()) expect([...s.classList]).not.toContain('text-warning');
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

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  it('default — dãy sao, kèm chữ điểm khi có score', () => {
    dat({ type: 'default', score: '5.0' });
    expect(el.querySelectorAll('svg').length).toBe(5);
    expect(el.querySelector('span')?.textContent?.trim()).toBe('5.0');
    expect(el.querySelectorAll('input[type=radio]').length).toBe(0);
  });

  it('default — không có score thì không render chữ thừa', () => {
    dat({ type: 'default' });
    expect(el.querySelectorAll('span').length).toBe(0);
  });

  it('with-badge — huy hiệu dùng bg-brand-softer và text-fg-brand-strong', () => {
    dat({ type: 'with-badge', badgeText: '4,8 trên 5' });
    const huy = el.querySelector('span') as HTMLElement;
    expect(huy.textContent?.trim()).toBe('4,8 trên 5');
    expect(huy.classList.contains('bg-brand-softer')).toBe(true);
    expect(huy.classList.contains('text-fg-brand-strong')).toBe(true);
    // sao vẫn còn
    expect(el.querySelectorAll('svg').length).toBe(5);
  });

  describe('radio-input', () => {
    const nut = () => [...el.querySelectorAll('label')] as HTMLLabelElement[];

    beforeEach(() => {
      dat({ type: 'radio-input', max: 5, minLabel: 'Không hài lòng', maxLabel: 'Rất hài lòng' });
    });

    it('Figma vẽ 0..max, tức max + 1 nút', () => {
      expect(nut().length).toBe(6);
      expect(nut().map((n) => n.textContent?.trim())).toEqual(['0', '1', '2', '3', '4', '5']);
    });

    it('không render sao ở kiểu này', () => {
      expect(el.querySelectorAll('svg').length).toBe(0);
    });

    it('nhãn hai đầu hiển thị đúng', () => {
      const nhan = [...el.querySelectorAll('span')].map((x) => x.textContent?.trim());
      expect(nhan).toEqual(['Không hài lòng', 'Rất hài lòng']);
    });

    it('nút dính liền: chỉ nút đầu bo trái, chỉ nút cuối bo phải', () => {
      const n = nut();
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
        const chon = nut().filter((x) => x.classList.contains('bg-brand-softer'));
        expect({ v, so: chon.length, nhan: chon[0]?.textContent?.trim() }).toEqual({
          v,
          so: 1,
          nhan: String(v),
        });
      }
    });

    it('nút chưa chọn KHÔNG mang màu Checked, và ngược lại — hai nhóm loại trừ', () => {
      fixture.componentRef.setInput('value', 2);
      fixture.detectChanges();
      for (const [i, x] of nut().entries()) {
        const checked = x.classList.contains('bg-brand-softer');
        const initial = x.classList.contains('bg-neutral-primary-soft');
        expect({ i, checked, initial }).toEqual({ i, checked: i === 2, initial: i !== 2 });
      }
    });

    it('bấm radio cập nhật value qua model', () => {
      const o = el.querySelectorAll('input[type=radio]')[4] as HTMLInputElement;
      o.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      expect(fixture.componentInstance.value()).toBe(4);
    });

    it('mọi radio cùng một name để chỉ chọn được một', () => {
      const ten = [...el.querySelectorAll('input[type=radio]')].map((x) =>
        (x as HTMLInputElement).getAttribute('name'),
      );
      expect(new Set(ten).size).toBe(1);
      expect(ten[0]).toBeTruthy();
    });
  });

  it('cả ba kiểu đều không dùng màu thô', () => {
    for (const t of ['default', 'with-badge', 'radio-input'] as RatingType[]) {
      dat({ type: t, score: '5.0', badgeText: '4,8', minLabel: 'a', maxLabel: 'b' });
      const tho = [...el.querySelectorAll('*')]
        .flatMap((x) => [...x.classList])
        .filter((c) =>
          /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
            c,
          ),
        );
      expect({ t, tho: [...new Set(tho)] }).toEqual({ t, tho: [] });
    }
  });
});

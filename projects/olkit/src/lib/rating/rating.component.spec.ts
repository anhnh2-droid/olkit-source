import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RatingComponent } from './rating.component';

/**
 * Spec khoá màu sao của `ol-rating` theo Figma `ol-rating` (#1149:82444):
 * sao đầy #FFC022 = token `text-warning`. Trước đây code dùng
 * `text-yellow-300` (#FFD666) — LỆCH MÀU THẬT, không chỉ sai tên token.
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
    for (const s of sao()) expect([...s.classList]).toContain('text-warning');
  });

  it('rating=3/5 — ba sao đầy, hai sao rỗng', () => {
    dat({ rating: 3, max: 5 });
    const day = sao().filter((s) => s.classList.contains('text-warning')).length;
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
      const soMau = ['text-warning', 'text-fg-disabled'].filter((m) => c.includes(m)).length;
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
});

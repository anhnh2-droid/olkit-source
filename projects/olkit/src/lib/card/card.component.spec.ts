import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardComponent, type CardVariant } from './card.component';

/**
 * Spec khoá NỀN của card theo Figma `ol-card`.
 *
 *   default/flat/outline/interactive  bg-neutral-primary  #FFFFFF
 *   selected                          bg-brand-softer     #F5F8FF
 *   disabled                          bg-neutral-secondary #F9FAFB
 *
 * Ba nhóm này LOẠI TRỪ nhau — mỗi thẻ chỉ được mang đúng MỘT class nền.
 * Trước đây `bg-neutral-primary` nằm trong chuỗi `class` tĩnh còn hai class
 * kia gắn qua `[class.X]`, nên cả hai cùng tồn tại trên thẻ và trình duyệt
 * chọn theo THỨ TỰ LUẬT trong file CSS chứ không theo thứ tự class: biến thể
 * `selected` bị `bg-neutral-primary` đè và mất nền brand. Đo trên DOM thật
 * mới lộ, đọc template thì hoàn toàn hợp lý.
 */
describe('CardComponent — nền loại trừ theo biến thể', () => {
  let fixture: ComponentFixture<CardComponent>;

  const classes = () =>
    (fixture.nativeElement.firstElementChild?.getAttribute('class') ?? '') as string;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  /** Mọi class nền mà template có thể gắn — dùng để kiểm tính loại trừ. */
  const BACKGROUNDS = ['bg-neutral-primary', 'bg-brand-softer', 'bg-neutral-secondary'] as const;

  const currentBackgrounds = () => {
    const found = classes().split(/\s+/);
    return BACKGROUNDS.filter((n) => found.includes(n));
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CardComponent] }).compileComponents();
    fixture = TestBed.createComponent(CardComponent);
    fixture.detectChanges();
  });

  const EXPECTED: Record<string, string> = {
    default: 'bg-neutral-primary',
    flat: 'bg-neutral-primary',
    outline: 'bg-neutral-primary',
    interactive: 'bg-neutral-primary',
    selected: 'bg-brand-softer',
    disabled: 'bg-neutral-secondary',
  };

  for (const [variants, expected] of Object.entries(EXPECTED)) {
    it(`variant=${variants} mang đúng MỘT class nền: ${expected}`, () => {
      setInputs({ variant: variants as CardVariant });
      expect({ variants, nen: currentBackgrounds() }).toEqual({ variants, nen: [expected] });
    });
  }

  it('input selected=true cho nền brand giống variant="selected"', () => {
    setInputs({ selected: true });
    expect({ nen: currentBackgrounds() }).toEqual({ nen: ['bg-brand-softer'] });
  });

  it('input disabled=true cho nền xám giống variant="disabled"', () => {
    setInputs({ disabled: true });
    expect({ nen: currentBackgrounds() }).toEqual({ nen: ['bg-neutral-secondary'] });
  });

  it('không bao giờ có hai class nền cùng lúc ở mọi tổ hợp', () => {
    const variants: CardVariant[] = [
      'default',
      'flat',
      'outline',
      'interactive',
      'selected',
      'disabled',
    ];
    for (const v of variants) {
      for (const selected of [false, true]) {
        for (const off of [false, true]) {
          setInputs({ variant: v, selected: selected, disabled: off });
          const found = currentBackgrounds();
          expect({ v, selected, off, soNen: found.length }).toEqual({ v, selected, off, soNen: 1 });
        }
      }
    }
  });

  it('không còn tên màu thô ở mọi biến thể', () => {
    for (const v of Object.keys(EXPECTED)) {
      setInputs({ variant: v as CardVariant });
      const rawColors = classes().match(
        /(?<![a-z0-9-])(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}(?![a-z0-9-])/g,
      );
      expect({ v, mauTho: rawColors ?? [] }).toEqual({ v, mauTho: [] });
    }
  });
});

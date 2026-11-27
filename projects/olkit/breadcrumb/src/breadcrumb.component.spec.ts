import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlBreadcrumb } from './breadcrumb.component';

/**
 * Spec khoá hai biến thể của `ol-breadcrumb` (Figma trang ⤷ Breadcrumbs):
 * `default` không vỏ, `background` có nền + viền + bo góc.
 * `contained` là bí danh của `variant="background"`.
 * Kèm `size` (xs · sm · base · lg · xl), mặc định `base`.
 */
describe('OlBreadcrumb', () => {
  let fixture: ComponentFixture<OlBreadcrumb>;

  const classes = () => fixture.componentInstance.navClasses().split(/\s+/);

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlBreadcrumb] }).compileComponents();
    fixture = TestBed.createComponent(OlBreadcrumb);
    fixture.detectChanges();
  });

  it('mặc định — không nền, không viền', () => {
    expect(classes()).not.toContain('bg-neutral-tertiary/80');
    expect(classes()).toContain('w-full');
  });

  it('variant=background — nền và viền đi qua token', () => {
    setInputs({ variant: 'background' });

    expect(classes()).toEqual(
      expect.arrayContaining([
        'bg-neutral-tertiary/80',
        'border',
        'border-default/80',
        'rounded-md',
      ]),
    );
  });

  it('contained=true là bí danh của variant=background', () => {
    setInputs({ contained: true });

    expect(fixture.componentInstance.isBackground()).toBe(true);
    expect(classes()).toContain('bg-neutral-tertiary/80');
  });

  it('host có shrink-0 để không bị ép trong cột flex', () => {
    const host = fixture.nativeElement as HTMLElement;
    expect([...host.classList]).toEqual(expect.arrayContaining(['block', 'w-full', 'shrink-0']));
  });

  /**
   * `size` mặc định `base` phải ra ĐÚNG chuỗi class trước khi có `size` —
   * nơi dùng cũ không được thấy khác biệt nào.
   */
  describe('size', () => {
    const listClasses = () => [
      ...(fixture.nativeElement as HTMLElement).querySelector('ol')!.classList,
    ];

    it('mặc định base — giữ nguyên class cũ của nav, ol và nền', () => {
      expect(fixture.componentInstance.size()).toBe('base');
      expect(fixture.componentInstance.navClasses()).toBe(
        'flex items-center text-sm font-medium w-full overflow-x-auto',
      );
      expect(listClasses().sort()).toEqual(
        ['inline-flex', 'items-center', 'gap-2.5', 'flex-wrap'].sort(),
      );

      setInputs({ variant: 'background' });
      expect(fixture.componentInstance.navClasses()).toBe(
        'flex items-center text-sm font-medium px-3 py-2 bg-neutral-tertiary/80 rounded-md border border-default/80 shadow-xs w-fit max-w-full overflow-x-auto',
      );
    });

    const rows = [
      { size: 'xs', text: 'text-2xs', listGap: 'gap-1.5', padding: ['px-2.5', 'py-1.5'] },
      { size: 'sm', text: 'text-xs', listGap: 'gap-2', padding: ['px-2.5', 'py-1.5'] },
      { size: 'base', text: 'text-sm', listGap: 'gap-2.5', padding: ['px-3', 'py-2'] },
      { size: 'lg', text: 'text-base', listGap: 'gap-3', padding: ['px-4', 'py-2.5'] },
      { size: 'xl', text: 'text-lg', listGap: 'gap-3.5', padding: ['px-4', 'py-2.5'] },
    ];

    for (const row of rows) {
      it(`size=${row.size} — chữ, khoảng cách giữa chặng và đệm nền theo bảng`, () => {
        setInputs({ size: row.size, variant: 'background' });

        const nav = classes();
        expect(nav).toEqual(expect.arrayContaining([row.text, ...row.padding]));
        // Chỉ đúng MỘT cỡ chữ — không còn sót `text-sm` cứng
        expect(nav.filter((c) => /^text-(?:2xs|xs|sm|base|lg)$/.test(c))).toEqual([row.text]);
        expect(listClasses().filter((c) => c.startsWith('gap-'))).toEqual([row.listGap]);
      });
    }
  });

  it('không biến thể nào còn tên màu thô', () => {
    for (const variant of ['default', 'background']) {
      setInputs({ variant });
      const rawColors = classes().filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}(?:\/\d+)?$/.test(
          c,
        ),
      );
      expect({ variant, mauTho: rawColors }).toEqual({ variant, mauTho: [] });
    }
  });
});

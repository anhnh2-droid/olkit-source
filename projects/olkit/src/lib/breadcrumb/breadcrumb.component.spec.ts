import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BreadcrumbComponent } from './breadcrumb.component';

/**
 * Spec khoá hai biến thể của `ol-breadcrumb` (Figma trang ⤷ Breadcrumbs):
 * `default` không vỏ, `background` có nền + viền + bo góc.
 * `contained` là bí danh của `variant="background"`.
 */
describe('BreadcrumbComponent', () => {
  let fixture: ComponentFixture<BreadcrumbComponent>;

  const classes = () => fixture.componentInstance.navClasses().split(/\s+/);

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BreadcrumbComponent] }).compileComponents();
    fixture = TestBed.createComponent(BreadcrumbComponent);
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
        'rounded-xl',
      ]),
    );
  });

  it('contained=true là bí danh của variant=background', () => {
    setInputs({ contained: true });

    expect(fixture.componentInstance.isBackground()).toBe(true);
    expect(classes()).toContain('bg-neutral-tertiary/80');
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

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KbdComponent } from './kbd.component';

/**
 * Spec khoá token của `ol-kbd` (Figma trang ⤷ KBD).
 * Đã đo trên DOM ở vòng trước: nền #F3F4F6 · chữ #101828 · viền #E5E7EB.
 * Spec khoá theo TÊN TOKEN chứ không theo hex — đổi token thì component đổi
 * theo mà không phải sửa test.
 */
describe('KbdComponent', () => {
  let fixture: ComponentFixture<KbdComponent>;

  const element = () => (fixture.nativeElement as HTMLElement).querySelector('kbd') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [KbdComponent] }).compileComponents();
    fixture = TestBed.createComponent(KbdComponent);
    fixture.detectChanges();
  });

  it('dùng token cho nền, chữ và viền', () => {
    const classes = [...element().classList];
    expect(classes).toEqual(
      expect.arrayContaining(['bg-neutral-tertiary', 'text-heading', 'border-default-medium']),
    );
  });

  it('giữ chữ đơn cách và bo góc theo thang token', () => {
    const classes = [...element().classList];
    expect(classes).toContain('font-mono');
    expect(classes).toContain('rounded-base');
  });

  it('không còn tên màu thô', () => {
    const rawColors = [...element().classList].filter((c) =>
      /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
        c,
      ),
    );
    expect(rawColors).toEqual([]);
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlKbd } from './kbd.component';

/**
 * Spec khoá token của `ol-kbd` (Figma trang ⤷ KBD).
 * Đã đo trên DOM ở vòng trước: nền #F3F4F6 · chữ #101828 · viền #E5E7EB.
 * Spec khoá theo TÊN TOKEN chứ không theo hex — đổi token thì component đổi
 * theo mà không phải sửa test.
 */
describe('OlKbd', () => {
  let fixture: ComponentFixture<OlKbd>;

  const element = () => (fixture.nativeElement as HTMLElement).querySelector('kbd') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlKbd] }).compileComponents();
    fixture = TestBed.createComponent(OlKbd);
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

describe('OlKbd size', () => {
  it('sm cao 20px, mặc định giữ cỡ cũ', () => {
    const fixture = TestBed.createComponent(OlKbd);
    fixture.detectChanges();
    const kbd = (fixture.nativeElement as HTMLElement).querySelector('kbd')!;
    expect(kbd.classList).toContain('py-1.5');
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();
    expect(kbd.classList).toContain('h-5');
    expect(kbd.classList).not.toContain('py-1.5');
  });

  it('`sm` không viền, bo nhỏ; `inherit` theo màu nút', () => {
    const fixture = TestBed.createComponent(OlKbd);
    const kbd = () => (fixture.nativeElement as HTMLElement).querySelector('kbd')!;
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();
    expect([...kbd().classList]).toEqual(expect.arrayContaining(['rounded-sm', 'font-sans']));
    expect(kbd().classList).not.toContain('border');

    fixture.componentRef.setInput('tone', 'inherit');
    fixture.detectChanges();
    expect(kbd().classList).toContain('text-inherit');
    expect(kbd().classList).not.toContain('bg-neutral-tertiary');
  });
});

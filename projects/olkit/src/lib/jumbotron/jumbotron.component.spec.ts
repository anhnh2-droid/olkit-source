import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JumbotronComponent, type JumbotronVariant } from './jumbotron.component';

/**
 * Spec khoá `ol-jumbotron` (Figma trang ⤷ Jumbotron).
 *
 * Figma chỉ định nghĩa biến thể nền brand; `gradient`, `dark`, `light` là mở
 * rộng NGOÀI Figma nên giữ bậc số — khoá lại để lần rà sau không đổi nhầm sang
 * token rồi làm vỡ diện mạo.
 */
describe('JumbotronComponent', () => {
  let fixture: ComponentFixture<JumbotronComponent>;

  const wrapper = () => (fixture.nativeElement as HTMLElement).firstElementChild as HTMLElement;

  const setInputs = (variant: JumbotronVariant) => {
    fixture.componentRef.setInput('variant', variant);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [JumbotronComponent] }).compileComponents();
    fixture = TestBed.createComponent(JumbotronComponent);
    fixture.detectChanges();
  });

  it('mỗi biến thể dựng đúng một vỏ', () => {
    for (const variant of ['brand', 'dark', 'gradient', 'light'] as JumbotronVariant[]) {
      setInputs(variant);
      expect({ variant, co: !!wrapper() }).toEqual({ variant, co: true });
    }
  });

  it('biến thể brand đi qua token, không dùng bậc số', () => {
    setInputs('brand');
    const rawColors = [...wrapper().classList].filter((c) =>
      /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
        c,
      ),
    );
    expect(rawColors).toEqual([]);
  });

  it('tiêu đề và phụ đề hiện đúng nội dung', () => {
    fixture.componentRef.setInput('title', 'Ôn Luyện');
    fixture.componentRef.setInput('subtitle', 'Học mọi lúc');
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Ôn Luyện');
    expect(text).toContain('Học mọi lúc');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GalleryComponent } from './gallery.component';

/**
 * Spec khoá lưới của `ol-gallery` (Figma trang ⤷ Gallery).
 *
 * Các class cột là ĐIỂM DỪNG đáp ứng cộng dồn (`sm:` `md:` `lg:` `xl:`) chứ
 * không loại trừ nhau, nên phải kiểm theo tập hợp — sai một bậc thì lưới vỡ ở
 * đúng một khổ màn hình và rất khó thấy.
 */
describe('GalleryComponent', () => {
  let fixture: ComponentFixture<GalleryComponent>;

  const classes = () => [
    ...((fixture.nativeElement as HTMLElement).firstElementChild as HTMLElement).classList,
  ];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [GalleryComponent] }).compileComponents();
    fixture = TestBed.createComponent(GalleryComponent);
    fixture.detectChanges();
  });

  it('mặc định 3 cột — một cột ở khổ nhỏ, tăng dần theo điểm dừng', () => {
    expect(classes()).toEqual(
      expect.arrayContaining(['grid', 'grid-cols-1', 'sm:grid-cols-2', 'md:grid-cols-3']),
    );
    expect(classes()).not.toContain('lg:grid-cols-4');
  });

  it('cols=2 — hai cột ngay từ khổ nhỏ, không dùng điểm dừng', () => {
    setInputs({ cols: 2 });
    expect(classes()).toContain('grid-cols-2');
    expect(classes()).not.toContain('grid-cols-1');
    expect(classes()).not.toContain('md:grid-cols-3');
  });

  it('cols=5 — mở đủ bốn bậc điểm dừng', () => {
    setInputs({ cols: 5 });
    expect(classes()).toEqual(
      expect.arrayContaining([
        'sm:grid-cols-2',
        'md:grid-cols-3',
        'lg:grid-cols-4',
        'xl:grid-cols-5',
      ]),
    );
  });

  it('khoảng cách chỉ nhận đúng một giá trị', () => {
    const EXPECTED = { sm: 'gap-2', md: 'gap-4', lg: 'gap-6' } as const;
    for (const [gap, expected] of Object.entries(EXPECTED)) {
      setInputs({ gap });
      const found = Object.values(EXPECTED).filter((g) => classes().includes(g));
      expect({ gap, found }).toEqual({ gap, found: [expected] });
    }
  });
});

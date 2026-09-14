import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AspectRatioComponent } from './aspect-ratio.component';

/**
 * `ol-aspect-ratio` chưa có node Figma. Spec khoá hai quyết định của mã: dùng
 * thuộc tính CSS `aspect-ratio` thật (không phải mẹo `padding-bottom` phần
 * trăm), và ép con lấp đầy khung bằng biến thể `*:` của Tailwind v4.
 */
describe('AspectRatioComponent — ol-aspect-ratio', () => {
  let fixture: ComponentFixture<AspectRatioComponent>;
  let el: HTMLElement;

  const box = () => el.querySelector('div') as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AspectRatioComponent] }).compileComponents();
    fixture = TestBed.createComponent(AspectRatioComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /**
   * jsdom nuốt thuộc tính `aspect-ratio` — `style.aspectRatio` trả chuỗi rỗng
   * với MỌI giá trị, trong khi `width` thì giữ được. Đã đo để xác nhận, chứ
   * không suy đoán. Nên khoá ở tầng giá trị; hình học thật nghiệm thu trên
   * trình duyệt.
   */
  it('mặc định 16/9', () => {
    expect(fixture.componentInstance.ratio()).toBeCloseTo(16 / 9, 5);
    expect(Number(fixture.componentInstance.ratioStyle())).toBeCloseTo(16 / 9, 5);
  });

  it('đổi tỉ lệ thì giá trị đổ vào CSS đổi theo', () => {
    fixture.componentRef.setInput('ratio', 1);
    fixture.detectChanges();
    expect(fixture.componentInstance.ratioStyle()).toBe('1');

    fixture.componentRef.setInput('ratio', 4 / 3);
    fixture.detectChanges();
    expect(Number(fixture.componentInstance.ratioStyle())).toBeCloseTo(4 / 3, 5);
  });

  it('đối chứng: jsdom giữ được thuộc tính style khác, chỉ riêng aspect-ratio là không', () => {
    box().style.width = '10px';
    expect(box().style.width).toBe('10px');
    expect(box().style.aspectRatio).toBe('');
  });

  it('KHÔNG dùng mẹo padding-bottom phần trăm', () => {
    expect(box().style.paddingBottom).toBe('');
    expect([...box().classList].some((c) => /^pb-\[/.test(c))).toBe(false);
  });

  it('cắt phần tràn và ép con lấp đầy khung', () => {
    expect([...box().classList]).toEqual(
      expect.arrayContaining(['w-full', 'overflow-hidden', '*:h-full', '*:w-full']),
    );
  });
});

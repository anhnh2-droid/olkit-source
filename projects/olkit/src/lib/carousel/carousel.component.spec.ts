import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CarouselComponent } from './carousel.component';

/**
 * Spec khoá `ol-carousel` (Figma trang ⤷ Carousel).
 *
 * Nút điều hướng CỐ Ý dùng nền trắng mờ (`bg-white/30`) để nhìn xuyên qua ảnh;
 * Figma `ol-carousel-control` vẽ nền xám đặc nhưng nút ở đó không nằm trên
 * ảnh. Đã chốt giữ và đề nghị Figma bổ sung biến thể nút-trên-ảnh.
 */
describe('CarouselComponent', () => {
  let fixture: ComponentFixture<CarouselComponent>;
  let el: HTMLElement;

  const dat = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  const chiBao = () => [...el.querySelectorAll('[aria-current]')] as HTMLElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CarouselComponent] }).compileComponents();
    fixture = TestBed.createComponent(CarouselComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('số chỉ báo bằng số slide', () => {
    dat({ slideCount: 4 });
    expect(chiBao().length).toBe(4);
  });

  it('đúng một chỉ báo được đánh dấu đang xem', () => {
    dat({ slideCount: 4, activeIndex: 2 });
    const dang = chiBao().filter((n) => n.getAttribute('aria-current') === 'true');

    expect(dang.length).toBe(1);
    expect(chiBao().indexOf(dang[0])).toBe(2);
  });

  it('chỉ báo đang xem đậm hơn chỉ báo còn lại', () => {
    dat({ slideCount: 3, activeIndex: 0 });
    const [dau, ...con] = chiBao();

    expect([...dau.classList]).toContain('bg-white');
    for (const n of con) expect([...n.classList]).toContain('bg-white/50');
  });

  it('indicators=false thì không dựng chỉ báo', () => {
    dat({ slideCount: 3, indicators: false });
    expect(chiBao().length).toBe(0);
  });

  /** Chỉ báo CŨNG là <button>, nên đếm button thô sẽ đếm nhầm. Nút điều hướng
   *  là hai nút phủ toàn chiều cao ở hai mép (class `absolute`). */
  const nutDieuHuong = () => [...el.querySelectorAll('button.absolute')] as HTMLElement[];

  it('controls=true dựng đúng hai nút trước/sau', () => {
    dat({ slideCount: 3, controls: true });
    expect(nutDieuHuong().length).toBe(2);
  });

  it('controls=false thì không dựng nút điều hướng, chỉ báo vẫn còn', () => {
    dat({ slideCount: 3, controls: false });
    expect(nutDieuHuong().length).toBe(0);
    expect(chiBao().length).toBe(3);
  });
});

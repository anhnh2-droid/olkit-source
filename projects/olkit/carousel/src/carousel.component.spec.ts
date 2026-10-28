import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlCarousel } from './carousel.component';

/**
 * Spec khoá `ol-carousel` (Figma trang ⤷ Carousel).
 *
 * Nút điều hướng CỐ Ý dùng nền trắng mờ (`bg-white/30`) để nhìn xuyên qua ảnh;
 * Figma `ol-carousel-control` vẽ nền xám đặc nhưng nút ở đó không nằm trên
 * ảnh. Đã chốt giữ và đề nghị Figma bổ sung biến thể nút-trên-ảnh.
 */
describe('OlCarousel', () => {
  let fixture: ComponentFixture<OlCarousel>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  const indicators = () => [...el.querySelectorAll('[aria-current]')] as HTMLElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlCarousel] }).compileComponents();
    fixture = TestBed.createComponent(OlCarousel);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('số chỉ báo bằng số slide', () => {
    setInputs({ slideCount: 4 });
    expect(indicators().length).toBe(4);
  });

  it('đúng một chỉ báo được đánh dấu đang xem', () => {
    setInputs({ slideCount: 4, activeIndex: 2 });
    const active = indicators().filter((n) => n.getAttribute('aria-current') === 'true');

    expect(active.length).toBe(1);
    expect(indicators().indexOf(active[0])).toBe(2);
  });

  it('chỉ báo đang xem đậm hơn chỉ báo còn lại', () => {
    setInputs({ slideCount: 3, activeIndex: 0 });
    const [first, ...rest] = indicators();

    expect([...first.classList]).toContain('bg-white');
    for (const n of rest) expect([...n.classList]).toContain('bg-white/50');
  });

  it('indicators=false thì không dựng chỉ báo', () => {
    setInputs({ slideCount: 3, indicators: false });
    expect(indicators().length).toBe(0);
  });

  /** Chỉ báo CŨNG là <button>, nên đếm button thô sẽ đếm nhầm. Nút điều hướng
   *  là hai nút phủ toàn chiều cao ở hai mép (class `absolute`). */
  const navButtons = () => [...el.querySelectorAll('button.absolute')] as HTMLElement[];

  it('controls=true dựng đúng hai nút trước/sau', () => {
    setInputs({ slideCount: 3, controls: true });
    expect(navButtons().length).toBe(2);
  });

  it('controls=false thì không dựng nút điều hướng, chỉ báo vẫn còn', () => {
    setInputs({ slideCount: 3, controls: false });
    expect(navButtons().length).toBe(0);
    expect(indicators().length).toBe(3);
  });
});

/**
 * `ol-carousel` **chưa bao giờ trượt được**. `activeIndex`/`prev()`/`next()`
 * chỉ đổi một con số; template chiếu thẳng `<ng-content />` vào khung
 * `overflow-hidden` nên slide xếp CHỒNG DỌC, không có track ngang. Bấm nút thì
 * state đổi mà màn hình đứng im.
 *
 * Đo `/carousel` trước khi sửa: 3 carousel, **0 slide đếm được, 0 ảnh**;
 * carousel #0 rộng **58px** trong khi cha rộng 610px.
 *
 * Sửa: bọc `<ng-content />` trong một track `flex` dịch bằng `translateX`, và
 * ép mỗi slide `w-full shrink-0` qua biến thể con `[&>*]` — slide do nơi gọi
 * chiếu vào nên component không sửa được class của chúng (cùng kỹ thuật
 * `ol-button-group` đang dùng).
 *
 * `slideCount` nay TỰ ĐẾM từ số con, giữ input làm giá trị ghi đè: component
 * phải biết nội dung nó chứa, không bắt nơi gọi đếm tay.
 */
describe('OlCarousel — track trượt thật', () => {
  const build = (inputs: Record<string, unknown> = {}) => {
    const f = TestBed.createComponent(OlCarousel);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  it('có track dịch theo activeIndex', () => {
    const f = build({ slideCount: 3 });
    const el = f.nativeElement as HTMLElement;
    const track = el.querySelector('[data-track]') as HTMLElement;
    expect(track).not.toBeNull();
    expect(track.style.transform).toBe('translateX(0%)');

    f.componentInstance.next();
    f.detectChanges();
    expect(track.style.transform).toBe('translateX(-100%)');

    f.componentInstance.next();
    f.detectChanges();
    expect(track.style.transform).toBe('translateX(-200%)');
  });

  it('track ép mỗi slide chiếm trọn bề ngang và không co', () => {
    const track = (build({ slideCount: 2 }).nativeElement as HTMLElement).querySelector(
      '[data-track]',
    ) as HTMLElement;
    const cls = [...track.classList];
    expect(cls).toContain('flex');
    expect(cls).toContain('[&>*]:w-full');
    expect(cls).toContain('[&>*]:shrink-0');
  });

  it('quay vòng: next ở slide cuối về 0, prev ở slide đầu về cuối', () => {
    const f = build({ slideCount: 3 });
    f.componentInstance.goTo(2);
    f.componentInstance.next();
    expect(f.componentInstance.activeIndex()).toBe(0);
    f.componentInstance.prev();
    expect(f.componentInstance.activeIndex()).toBe(2);
  });

  it('host chiếm trọn bề ngang cha, không co theo nội dung', () => {
    const el = build().nativeElement as HTMLElement;
    // ĐỐI CHỨNG DƯƠNG: host phải có class, không phải rỗng
    expect(el.classList.length).toBeGreaterThan(0);
    expect([...el.classList]).toContain('block');
    expect([...el.classList]).toContain('w-full');
  });
});

/**
 * `slideCount` trước đây bắt nơi gọi đếm tay — component không biết gì về nội
 * dung nó chứa, nên chấm tròn chỉ báo và phép quay vòng đều sai khi người dùng
 * quên truyền. Nay tự đếm con trong track, input chỉ để ghi đè.
 */
describe('OlCarousel — slideCount tự đếm', () => {
  @Component({
    standalone: true,
    imports: [OlCarousel],
    template: `
      <ol-carousel>
        <div>1</div>
        <div>2</div>
        <div>3</div>
      </ol-carousel>
    `,
  })
  class HostAutoCount {}

  it('không truyền slideCount thì đếm từ số slide chiếu vào', () => {
    const f = TestBed.createComponent(HostAutoCount);
    f.detectChanges();
    const c = f.debugElement.query(By.directive(OlCarousel)).componentInstance as OlCarousel;
    expect(c.slideCount()).toBe(3);
  });

  it('truyền slideCount thì giá trị đó THẮNG số đếm được', () => {
    @Component({
      standalone: true,
      imports: [OlCarousel],
      template: `<ol-carousel [slideCount]="7"
        ><div>1</div>
        <div>2</div></ol-carousel
      >`,
    })
    class HostExplicitCount {}
    const f = TestBed.createComponent(HostExplicitCount);
    f.detectChanges();
    const c = f.debugElement.query(By.directive(OlCarousel)).componentInstance as OlCarousel;
    expect(c.slideCount()).toBe(7);
  });
});

describe('OlCarousel — slideCount ngoài miền không làm nổ Array()', () => {
  /**
   * Template cũ viết `[].constructor(slideCount())` để dựng danh sách chỉ báo.
   * `Array(n)` NÉM "Invalid array length" với n âm hoặc n lẻ; `undefined` từ
   * binding cũng lọt xuống (BUG-009). Đo /carousel: `slideCount = -1` ném ngay
   * và Angular ngừng cập nhật computed sau lỗi, component hỏng luôn.
   *
   * Nay làm sạch tại `slideCount` rồi dựng mảng ở `indicatorList`, không dựng
   * trong template nữa.
   */
  const build = (v: unknown) => {
    const f = TestBed.createComponent(OlCarousel);
    f.componentRef.setInput('slideCount', v);
    f.detectChanges();
    return f.componentInstance as { slideCount: () => number; indicatorList: () => number[] };
  };

  it('ĐỐI CHỨNG DƯƠNG: slideCount hợp lệ cho đúng số chỉ báo', () => {
    expect(build(3).indicatorList().length).toBe(3);
  });

  it('âm / 0 / undefined không ném, ra 0 chỉ báo', () => {
    for (const v of [-1, -999999, undefined, null, 'abc']) {
      expect(() => build(v).indicatorList()).not.toThrow();
      expect(build(v).indicatorList().length).toBe(0);
    }
  });

  it('số lẻ làm tròn xuống', () => {
    expect(build(1.5).indicatorList().length).toBe(1);
  });

  it('quá lớn bị chặn ở 200', () => {
    expect(build(999999).indicatorList().length).toBe(200);
  });

  it('template KHÔNG còn dựng mảng bằng [].constructor()', () => {
    // Dựng mảng trong template là chỗ ném mà không ai thấy stack trace rõ.
    const f = TestBed.createComponent(OlCarousel);
    f.componentRef.setInput('slideCount', 3);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).innerHTML).not.toContain('constructor(');
  });
});

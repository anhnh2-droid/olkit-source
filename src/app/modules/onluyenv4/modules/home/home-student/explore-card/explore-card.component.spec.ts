import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { OlIconService } from '@edmicro/olkit';
import { beforeEach, describe, expect, it } from 'vitest';
import { ExploreCardComponent, type ExploreItem } from './explore-card.component';
import { EXPLORE_TONES } from '../../../../common/models/explore-tones';

/**
 * Spec thẻ "Gợi ý khám phá".
 *
 * Khoá những thứ hỏng mà nhìn bằng mắt KHÔNG thấy, hoặc chỉ thấy ở một tone:
 *
 *   1. màu đi qua `[style]` — nếu ai đó "dọn" thành class Tailwind ghép chuỗi
 *      thì nền biến mất mà build vẫn xanh (Tailwind chỉ sinh CSS cho class
 *      tĩnh). Ca kiểm nền đo `style.background`, không đo `className`.
 *   2. sáu tone phải khác nhau — chép nhầm một dòng trong bảng màu là hai thẻ
 *      trùng màu, mà hai pastel cạnh nhau rất khó phân biệt bằng mắt.
 *   3. nút ghim đổi cả icon LẪN `aria-pressed` — đổi mỗi icon là bỏ rơi người
 *      dùng trình đọc màn hình, và lỗi đó không bao giờ lộ ra trên màn hình.
 *   4. tên ảnh suy từ tone — lệch một chữ là ảnh 404, mà thẻ vẫn có nền nên
 *      trông "gần đúng".
 */
describe('ExploreCardComponent', () => {
  let fixture: ComponentFixture<ExploreCardComponent>;
  let el: HTMLElement;

  const ITEM: ExploreItem = {
    id: 'assignment',
    tone: 'assignment',
    eyebrow: 'TRƯỜNG HỌC',
    title: 'Bài tập Nhiệm vụ',
    description: 'Bài tập và nhiệm vụ giáo viên giao.',
    action: 'Làm ngay',
    route: '/onluyenv4/classes',
  };

  const setItem = (patch: Partial<ExploreItem> = {}) => {
    fixture.componentRef.setInput('item', { ...ITEM, ...patch });
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExploreCardComponent],
      providers: [
        provideZonelessChangeDetection(),
        // `path: '**'` chứ không mảng rỗng: spec có bấm vào `<a routerLink>`,
        // mà router không khớp được route nào sẽ ném lỗi điều hướng.
        provideRouter([{ path: '**', children: [] }]),
      ],
    }).compileComponents();

    /**
     * Nạp sẵn bộ icon mynaui TRƯỚC khi dựng component.
     *
     * `OlIcon` tra registry bằng `await import()`; chưa nạp thì nó vẽ ra một
     * `<span>` rỗng rồi mới điền SVG ở nhịp sau. Zoneless nên không dùng được
     * `fakeAsync`/`tick`, mà `detectChanges()` đồng bộ thì chạy trước khi
     * promise xong — đo ra `<span>` rỗng và ca kiểm icon đỏ (đã mắc).
     *
     * Nạp trước một lần thì `getIconSync` tra được ngay, icon dựng đồng bộ.
     */
    await TestBed.inject(OlIconService).preloadRegistry('mynaui');

    fixture = TestBed.createComponent(ExploreCardComponent);
    el = fixture.nativeElement as HTMLElement;
    setItem();
  });

  /**
   * ĐỐI CHỨNG DƯƠNG.
   *
   * Chứng minh phép đo thật sự đọc được DOM: nếu template hỏng hoặc component
   * không dựng, mọi ca dưới đây sẽ "không tìm thấy gì" và một phép so kiểu
   * `not.toContain` vẫn xanh. Ca này đòi thấy ĐỦ bốn chuỗi nội dung.
   */
  it('đối chứng dương: vẽ đủ bốn mẩu chữ của thẻ', () => {
    const text = el.textContent ?? '';
    expect(text).toContain('TRƯỜNG HỌC');
    expect(text).toContain('Bài tập Nhiệm vụ');
    expect(text).toContain('Bài tập và nhiệm vụ giáo viên giao.');
    expect(text).toContain('Làm ngay');
    expect(el.querySelector('article')).toBeTruthy();
  });

  /** Nền phải nằm ở `style`, không phải class — xem chú thích đầu file. */
  it('nền và bóng đặt qua style của tone, không qua class', () => {
    const card = el.querySelector('article') as HTMLElement;

    expect(card.style.background).toContain('linear-gradient');
    expect(card.style.background).toContain('255, 242, 204');
    expect(card.style.boxShadow).toContain('138, 97, 0');

    // Đối chứng ngược: KHÔNG được có class nền ghép chuỗi kiểu `bg-[...]`.
    expect(card.className).not.toContain('bg-[');
  });

  /**
   * Sáu tone khác nhau đôi một.
   *
   * Đối chứng nằm trong chính phép đo: gom sáu giá trị rồi đếm số giá trị KHÁC
   * NHAU. Nếu component trả cùng một nền cho mọi tone (ví dụ quên đọc
   * `item().tone`) thì tập chỉ còn 1 phần tử và ca này đỏ.
   */
  it('sáu tone cho sáu nền và sáu màu nhấn khác nhau', () => {
    const backgrounds = new Set<string>();
    const accents = new Set<string>();

    for (const tone of Object.keys(EXPLORE_TONES) as (keyof typeof EXPLORE_TONES)[]) {
      setItem({ tone });
      const card = el.querySelector('article') as HTMLElement;
      const eyebrow = el.querySelector('p') as HTMLElement;
      backgrounds.add(card.style.background);
      accents.add(eyebrow.style.color);
    }

    expect(backgrounds.size).toBe(6);
    expect(accents.size).toBe(6);
  });

  /** Nhãn nhóm và chữ nút CTA dùng CÙNG màu nhấn — Figma vẽ vậy ở cả sáu tone. */
  it('nhãn nhóm và nút CTA cùng một màu nhấn', () => {
    const eyebrow = el.querySelector('p') as HTMLElement;
    const cta = el.querySelector('a') as HTMLElement;

    expect(eyebrow.style.color).toBeTruthy();
    expect(cta.style.color).toBe(eyebrow.style.color);
  });

  /** Nút CTA phải là liên kết thật, trỏ đúng route. */
  it('nút CTA là liên kết trỏ đúng đích', () => {
    const cta = el.querySelector('a') as HTMLAnchorElement;
    expect(cta.getAttribute('href')).toBe('/onluyenv4/classes');
    expect(cta.textContent).toContain('Làm ngay');
  });

  /** Nút chỉ có icon nên bắt buộc có nhãn trợ năng. */
  it('nút ghim có aria-label và aria-pressed đúng trạng thái chưa ghim', () => {
    const pin = el.querySelector('button') as HTMLButtonElement;
    expect(pin.getAttribute('aria-label')).toContain('Ghim');
    expect(pin.getAttribute('aria-pressed')).toBe('false');
  });

  /**
   * Ghim đổi CẢ hai tín hiệu.
   *
   * Đối chứng nằm trong phép đo: so trạng thái trước và sau, nên nếu component
   * ghim cứng một icon thì hai lần đọc giống nhau và ca này đỏ.
   */
  it('ghim rồi thì đổi cả icon lẫn aria-pressed', () => {
    /**
     * Đọc HTML đã dựng của icon, KHÔNG đọc thuộc tính `name`.
     *
     * `[name]` là `input()` signal nên nó không để lại thuộc tính nào trên DOM
     * — `getAttribute('name')` trả `null` ở cả hai trạng thái, và phép so
     * `not.toBe` giữa hai `null` thì đỏ (đã mắc). Đọc `innerHTML` vừa phân
     * biệt được hai icon, vừa chứng minh icon TRA ĐƯỢC trong registry: tên sai
     * thì ol-icon dựng ra rỗng.
     */
    const iconMarkup = () => el.querySelector('[data-testid="explore-pin-icon"]')?.innerHTML ?? '';

    const before = iconMarkup();
    const pressedBefore = el.querySelector('button')?.getAttribute('aria-pressed');

    setItem({ pinned: true });

    const pin = el.querySelector('button') as HTMLButtonElement;

    expect(pressedBefore).toBe('false');
    expect(pin.getAttribute('aria-pressed')).toBe('true');
    expect(pin.getAttribute('aria-label')).toContain('Bỏ ghim');
    // Đối chứng dương: cả hai trạng thái phải vẽ ra SVG thật, rồi mới so khác.
    expect(before).toContain('<svg');
    expect(iconMarkup()).toContain('<svg');
    expect(iconMarkup()).not.toBe(before);
  });

  /** Bấm nút ghim phát id thẻ, không phát gì khác. */
  it('bấm nút ghim phát đúng id', () => {
    const seen: string[] = [];
    fixture.componentInstance.pinToggle.subscribe((id) => seen.push(id));

    (el.querySelector('button') as HTMLButtonElement).click();

    expect(seen).toEqual(['assignment']);
  });

  /**
   * Tên ảnh suy từ tone.
   *
   * Kiểm cả hai chiều: đúng tệp cho tone này, và ĐỔI khi tone đổi. Chỉ kiểm
   * chiều đầu thì một `illustration` trả hằng số cứng vẫn xanh.
   */
  it('ảnh minh hoạ đổi theo tone', () => {
    const src = () => (el.querySelector('img') as HTMLImageElement).getAttribute('src');

    expect(src()).toBe('assets/images/onluyenv4/explore-assignment.png');

    setItem({ tone: 'lab' });
    expect(src()).toBe('assets/images/onluyenv4/explore-lab.png');
  });

  /** Ảnh thuần trang trí: không được đọc lên, vì tiêu đề ngay cạnh đã nói. */
  it('ảnh minh hoạ ẩn khỏi trình đọc màn hình', () => {
    const img = el.querySelector('img') as HTMLImageElement;
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('aria-hidden')).toBe('true');
  });

  /**
   * Chiều cao là sàn, không phải trần — cột hẹp cho mô tả xuống ba dòng.
   *
   * Tách class ra MẢNG rồi so từng phần tử, không dùng `toContain` trên cả
   * chuỗi: `'min-h-[204px]'` chứa đúng chuỗi con `'h-[204px]'`, nên phép loại
   * trừ viết kiểu chuỗi con luôn đỏ dù mã đúng (đã mắc).
   */
  it('thẻ dùng min-h chứ không phải chiều cao cứng', () => {
    const classes = (el.querySelector('article') as HTMLElement).className.split(/\s+/);
    expect(classes).toContain('min-h-[204px]');
    expect(classes).not.toContain('h-[204px]');
  });
});

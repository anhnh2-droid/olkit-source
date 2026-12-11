import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import type { CourseItem } from '../../../../../shared/models/course.types';
import { CourseCard } from './course-card';

const course = (
  thumbnailUrl: string | null,
  rating: number | null = 5,
  lessonCount = 36,
): CourseItem => ({
  id: 'math',
  subjectId: 'TOANTHPT',
  name: 'Giáo dục kinh tế và Pháp luật 12',
  thumbnailUrl,
  rating,
  lessonCount,
});

describe('CourseCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CourseCard],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render(
    thumbnailUrl: string | null = 'assets/images/courses/math.svg',
    rating: number | null = 5,
    lessonCount = 36,
  ) {
    const fixture = TestBed.createComponent(CourseCard);
    fixture.componentRef.setInput('course', course(thumbnailUrl, rating, lessonCount));
    fixture.detectChanges();
    return fixture;
  }

  const img = (fixture: ReturnType<typeof render>) =>
    fixture.nativeElement.querySelector('img') as HTMLImageElement | null;

  /** Ô dự phòng nằm TRONG khung ảnh — các icon khác của thẻ không tính. */
  const coverFallback = (fixture: ReturnType<typeof render>) =>
    fixture.nativeElement.querySelector('ol-aspect-ratio ol-icon') as HTMLElement | null;

  const starRow = (fixture: ReturnType<typeof render>) =>
    fixture.nativeElement.querySelector(
      '[aria-hidden="true"]:has(ol-icon[name="solar:star-bold"])',
    );

  const stars = (fixture: ReturnType<typeof render>) =>
    [...fixture.nativeElement.querySelectorAll('ol-icon[name="solar:star-bold"]')].map(
      (icon) => (icon as HTMLElement).parentElement as HTMLElement,
    );

  const litStars = (fixture: ReturnType<typeof render>) =>
    stars(fixture).filter((el) => el.className.includes('text-fg-yellow')).length;

  const lessonLine = (fixture: ReturnType<typeof render>) =>
    fixture.nativeElement.querySelector('p') as HTMLElement | null;

  const cta = (fixture: ReturnType<typeof render>) =>
    [...fixture.nativeElement.querySelectorAll('span')].find((el) =>
      (el as HTMLElement).textContent?.includes('Vào học'),
    ) as HTMLElement | undefined;

  it('đối chứng dương: hiện tên khoá học và ảnh bìa', () => {
    const fixture = render();
    expect(fixture.nativeElement.textContent).toContain('Giáo dục kinh tế và Pháp luật 12');
    expect(img(fixture)?.getAttribute('src')).toBe('assets/images/courses/math.svg');
  });

  it('ảnh bìa tải chậm (lazy) để trang không nạp cả 12 ảnh cùng lúc', () => {
    expect(img(render())?.getAttribute('loading')).toBe('lazy');
  });

  it('thiếu ảnh bìa → ô dự phòng, KHÔNG dựng thẻ img', () => {
    const fixture = render(null);
    expect(img(fixture)).toBeNull();
    expect(coverFallback(fixture)).not.toBeNull();
  });

  /**
   * Khoá học không gắn môn (quyết 2026-12-11, người dùng): môn được phân biệt
   * bằng chính ảnh bìa, nên ô dự phòng dùng MỘT icon sách chung cho mọi khoá.
   * Ca này khoá tên icon lại — không có nó thì icon môn quay về mà bài kiểm
   * tra "có ô dự phòng" ở trên vẫn xanh.
   */
  it('ô dự phòng dùng icon sách chung, KHÔNG phải icon môn', () => {
    expect(coverFallback(render(null))?.getAttribute('name')).toBe('solar:book-2-bold-duotone');
  });

  it('ảnh 404 → rơi về ô dự phòng thay vì để ảnh vỡ', () => {
    const fixture = render('assets/images/courses/khong-ton-tai.svg');
    img(fixture)!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(img(fixture)).toBeNull();
    expect(coverFallback(fixture)).not.toBeNull();
  });

  it('cả thẻ là một liên kết tới màn khoá mẫu — MỌI môn chung một đường dẫn', () => {
    const link = render().nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/onluyenv4/self-study/lessons/course-detail');
  });

  it('tên khoá giữ đúng hai dòng để các thẻ cùng hàng cao bằng nhau', () => {
    const title = render().nativeElement.querySelector('h3') as HTMLElement;
    expect(title.className).toContain('line-clamp-2');
    // `text-base` cao dòng 24px nên khung hai dòng phải là 48px; để lại
    // `min-h-11` (44px) của cỡ `text-sm` cũ thì dòng hai bị xén ngang thân chữ.
    expect(title.className).toContain('text-base');
    expect(title.className).toContain('leading-6');
    expect(title.className).toContain('min-h-12');
    // Flex item bị blockify và nuốt mất `-webkit-box` của line-clamp: <h3> phải
    // nằm trong một lớp block, KHÔNG được là con trực tiếp của khối flex `ol-card`.
    expect((title.parentElement as HTMLElement).className).not.toContain('flex');
    // Tên đầy đủ phải đọc được khi bị cắt.
    expect(title.getAttribute('title')).toContain('Giáo dục kinh tế và Pháp luật 12');
  });

  it('đối chứng dương: 5 sao, tất cả đều sáng vàng', () => {
    const fixture = render();
    expect(stars(fixture).length).toBe(5);
    expect(litStars(fixture)).toBe(5);
  });

  it('sao dùng bản ĐẶC `solar:star-bold`, KHÔNG phải `star` viền rỗng của ol-rating', () => {
    const fixture = render();
    // `variant` không tham gia tra icon, nên `name="star"` luôn ra sao viền rỗng.
    expect(fixture.nativeElement.querySelector('ol-icon[name="star"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('ol-rating')).toBeNull();
    expect(stars(fixture)[0].querySelector('ol-icon')!.getAttribute('name')).toBe(
      'solar:star-bold',
    );
  });

  it('số sao sáng làm tròn theo điểm, không cắt cụt — 4,6 sáng 5 sao', () => {
    expect(litStars(render('assets/images/courses/math.svg', 4.6))).toBe(5);
    expect(litStars(render('assets/images/courses/math.svg', 4.4))).toBe(4);
    expect(litStars(render('assets/images/courses/math.svg', 3))).toBe(3);
  });

  it('chưa có điểm → ẩn hẳn dãy sao, KHÔNG vẽ 5 sao xám', () => {
    const fixture = render('assets/images/courses/math.svg', null);
    expect(starRow(fixture)).toBeNull();
    expect(stars(fixture).length).toBe(0);
  });

  it('điểm bẩn từ API (0, âm, quá 5) được coi là CHƯA CÓ điểm', () => {
    for (const bad of [0, -2, 7, Number.NaN]) {
      expect(stars(render('assets/images/courses/math.svg', bad)).length).toBe(0);
    }
  });

  it('sao và nút nằm CÙNG MỘT hàng flex', () => {
    const fixture = render();
    const row = cta(fixture)!.parentElement as HTMLElement;
    expect(row.className).toContain('flex');
    expect(row.contains(starRow(fixture))).toBe(true);
    // Thẻ hẹp (2 cột ở màn 390px) không đủ chỗ cho cả hai: phải cho xuống dòng
    // thay vì ép nút hẹp lại và xén chữ.
    expect(row.className).toContain('flex-wrap');
  });

  it('CTA giữ cỡ `xs` của ol-button và KHÔNG nở hết hàng', () => {
    const el = cta(render())!;
    // h-7 · px-3 · text-xs: đúng bảng cỡ `xs` trong button.component.ts.
    expect(el.className).toContain('h-7');
    expect(el.className).toContain('text-xs');
    // `ol-icon` đặt bề ngang thật lên <span> bên trong; cỡ `xs` đi với icon 14px.
    const iconBox = el.querySelector('ol-icon > span') as HTMLElement;
    expect(iconBox.style.width).toBe('14px');
    // `grow` từng kéo nút rộng 211px cạnh cụm sao 80px — nặng hẳn một bên.
    expect(el.className).not.toContain('grow');
    expect(el.className).toContain('shrink-0');
  });

  it('CTA "Vào học" là <span>, KHÔNG phải <button> — <button> trong <a> bị gỡ khỏi liên kết', () => {
    const fixture = render();
    expect(cta(fixture)).toBeDefined();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    // Nút nằm TRONG liên kết nên bấm vào nó là đi tới khoá học.
    expect(fixture.nativeElement.querySelector('a')!.contains(cta(fixture)!)).toBe(true);
  });

  it('đối chứng dương: hiện số bài học ngay dưới tên khoá', () => {
    const fixture = render();
    const line = lessonLine(fixture)!;
    expect(line.textContent?.trim()).toContain('36 bài học');
    // Phải đứng SAU tiêu đề và TRƯỚC hàng sao–nút.
    const title = fixture.nativeElement.querySelector('h3') as HTMLElement;
    expect(title.nextElementSibling).toBe(line);
  });

  it('số bài học bẩn hoặc bằng 0 → giấu hẳn dòng, không ghi "0 bài học"', () => {
    for (const bad of [0, -3, Number.NaN]) {
      expect(lessonLine(render('assets/images/courses/math.svg', 5, bad))).toBeNull();
    }
    // Số lẻ làm tròn xuống chứ không in "12,5 bài học".
    expect(lessonLine(render('assets/images/courses/math.svg', 5, 12.5))!.textContent).toContain(
      '12 bài học',
    );
  });

  it('điểm được ghép vào aria-label vì dãy sao bị aria-hidden', () => {
    const link = render().nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(link.getAttribute('aria-label')).toBe(
      'Khoá học Giáo dục kinh tế và Pháp luật 12, 36 bài học, đánh giá 5,0 trên 5 sao',
    );
    const bare = render('assets/images/courses/math.svg', null, 0).nativeElement.querySelector(
      'a',
    ) as HTMLAnchorElement;
    expect(bare.getAttribute('aria-label')).toBe('Khoá học Giáo dục kinh tế và Pháp luật 12');
  });
});

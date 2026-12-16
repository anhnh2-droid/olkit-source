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
  hasPackage = true,
): CourseItem => ({
  id: 'math',
  subjectId: 'TOANTHPT',
  name: 'Giáo dục kinh tế và Pháp luật 12',
  thumbnailUrl,
  rating,
  hasPackage,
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
    hasPackage = true,
  ) {
    const fixture = TestBed.createComponent(CourseCard);
    fixture.componentRef.setInput('course', course(thumbnailUrl, rating, lessonCount, hasPackage));
    fixture.detectChanges();
    return fixture;
  }

  /** Thẻ của khoá người học CHƯA có gói — nhánh <button>, không phải <a>. */
  const renderLocked = (thumbnailUrl: string | null = 'assets/images/courses/math.svg') =>
    render(thumbnailUrl, 5, 36, false);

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

  /**
   * Khoá người học chưa mua gói (quyết 2026-12-15, người dùng): thẻ VẪN hiện
   * nhưng hạ tông, nút "Vào học" xám và mang ổ khoá, bấm vào thì báo ra ngoài
   * thay vì dẫn đi.
   *
   * Mỗi dấu hiệu một ca riêng, không gộp: gộp lại thì ngày một dấu hiệu bị gỡ
   * nhầm, ca chung vẫn đỏ ở dòng đầu và không ai biết dòng sau cũng hỏng.
   */
  describe('khoá chưa có gói', () => {
    /** Ổ khoá nằm TRONG nút "Vào học" (quyết 2026-12-15, người dùng). */
    const lockIcon = (fixture: ReturnType<typeof render>) =>
      (cta(fixture)?.querySelector('ol-icon[name="lock"]') ?? null) as HTMLElement | null;

    /** Khối HẠ TÔNG — khối bọc thẳng `ol-aspect-ratio`, nơi đặt `filter`. */
    const cover = (fixture: ReturnType<typeof render>) =>
      fixture.nativeElement.querySelector('div:has(> ol-aspect-ratio)') as HTMLElement;

    /** Khung ảnh ngoài cùng — bo góc, cắt ảnh, và neo ổ khoá giữa ảnh. */
    const frame = (fixture: ReturnType<typeof render>) =>
      cover(fixture).parentElement as HTMLElement;

    /** Ổ khoá GIỮA ảnh — khác ổ khoá trong nút `cta`. */
    const coverLock = (fixture: ReturnType<typeof render>) =>
      frame(fixture).querySelector('ol-icon[name="lock"]') as HTMLElement | null;

    it('đối chứng âm: khoá CÓ gói vẫn là liên kết, không ổ khoá, nút nền đặc', () => {
      const fixture = render();
      expect(fixture.nativeElement.querySelector('a')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('button')).toBeNull();
      expect(lockIcon(fixture)).toBeNull();
      expect(cta(fixture)!.classList.contains('bg-brand')).toBe(true);
      expect(coverLock(fixture)).toBeNull();
      expect(cover(fixture).classList.contains('saturate-50')).toBe(false);
      expect(img(fixture)!.classList.contains('group-hover:scale-105')).toBe(true);
    });

    /**
     * <a> bị chặn `(click)` KHÔNG đủ: nó vẫn hiện địa chỉ ở thanh trạng thái,
     * vẫn mở được bằng chuột giữa hay "Mở ở tab mới", và trình đọc màn hình
     * vẫn đọc là "liên kết" — tức người học vào được khoá chưa mua.
     */
    it('KHÔNG phải liên kết nữa mà là <button> — liên kết vẫn mở được ở tab mới', () => {
      const fixture = renderLocked();
      expect(fixture.nativeElement.querySelector('a')).toBeNull();
      const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      expect(btn.getAttribute('type')).toBe('button');
    });

    it('bấm vào thẻ khoá phát `lockedClick` kèm đúng khoá học', () => {
      const fixture = renderLocked();
      const seen: string[] = [];
      fixture.componentInstance.lockedClick.subscribe((c) => seen.push(c.id));
      (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
      expect(seen).toEqual(['math']);
    });

    /**
     * Ổ khoá đứng TRƯỚC chữ "Vào học" chứ không sau: nó là điều kiện phải biết
     * trước khi đọc lời mời, không phải dấu kết thúc như mũi tên.
     */
    it('ổ khoá nằm TRONG nút, ngay trước chữ "Vào học"', () => {
      const el = cta(renderLocked())!;
      expect(lockIcon(renderLocked())).not.toBeNull();
      expect(el.firstElementChild?.getAttribute('name')).toBe('lock');
      // Mũi tên "đi tiếp" phải biến mất: thẻ khoá không dẫn đi đâu cả.
      expect(el.querySelector('ol-icon[name="solar:arrow-right-linear"]')).toBeNull();
    });

    /**
     * HAI ổ khoá, cố ý (quyết 2026-12-15, người dùng): cái giữa ảnh bắt mắt từ
     * xa lúc người học mới lướt lưới, cái trong nút nói rõ CÁI GÌ bị chặn.
     */
    it('ổ khoá thứ hai nằm GIỮA khung ảnh, phủ đúng vùng ảnh', () => {
      const fixture = renderLocked();
      const icon = coverLock(fixture);
      expect(icon).not.toBeNull();
      const lop = icon!.closest('.absolute') as HTMLElement;
      expect(lop.className).toContain('inset-0');
      expect(lop.className).toContain('items-center');
      expect(lop.className).toContain('justify-center');
      // Phải là ANH EM của khung tỉ lệ, không phải con: `ol-aspect-ratio` ép
      // mọi con trực tiếp `h-full w-full` nên hai con sẽ xếp chồng dọc.
      expect(lop.querySelector('ol-aspect-ratio')).toBeNull();
      expect(frame(fixture).querySelector('ol-aspect-ratio')).not.toBeNull();
      // Khung ngoài phải `relative`, nếu không ổ khoá neo nhầm vào tổ tiên xa
      // hơn và trôi ra giữa cả thẻ.
      expect(frame(fixture).classList.contains('relative')).toBe(true);
    });

    /**
     * `filter` ăn xuống TOÀN BỘ cây con. Để ổ khoá nằm trong khối hạ tông thì
     * `brightness-75` dìm luôn nó, đúng lúc nó phải nổi bật lên trên ảnh.
     */
    it('ổ khoá giữa ảnh đứng NGOÀI khối hạ tông, không bị làm tối theo', () => {
      const fixture = renderLocked();
      expect(cover(fixture).querySelector('ol-icon[name="lock"]')).toBeNull();
      expect(coverLock(fixture)).not.toBeNull();
    });

    /**
     * KHÔNG còn lớp phủ tối phủ kín khung như bản trước: `brightness-75` đã kéo
     * mọi ảnh về cùng một độ tối, chồng thêm lớp nữa là tối hai lần. Chỉ giữ
     * đĩa tròn ngay sau icon — thứ bảo đảm ổ khoá trắng không chìm vào vùng
     * ảnh sáng.
     */
    it('không phủ tối kín khung nữa, chỉ còn đĩa tròn sau ổ khoá', () => {
      const lop = coverLock(renderLocked())!.closest('.absolute') as HTMLElement;
      expect(lop.className).not.toContain('bg-overlay');
      const dia = coverLock(renderLocked())!.parentElement as HTMLElement;
      expect(dia.className).toContain('rounded-full');
      // Đĩa màu ĐẶC: ảnh bìa nào cũng có vòng tròn trắng mang icon môn ngay
      // giữa khung, đĩa trong suốt để lọt icon đó hiện lờ mờ sau ổ khoá.
      expect(dia.className).toContain('bg-dark-strong');
      expect(dia.className).not.toContain('bg-overlay');
    });

    /**
     * Tên TRẦN `lock` tra được trong `CORE_ICONS` (ứng viên `lucide_lock`).
     * Tên có tiền tố bộ kéo theo cả gói icon của bộ đó và ổ khoá hiện trễ.
     */
    it('ổ khoá dùng tên icon trần để lấy từ bộ lõi, không kéo theo cả bộ', () => {
      expect(lockIcon(renderLocked())).not.toBeNull();
    });

    /**
     * Hạ tông đặt trên KHUNG chứ không trên `<img>`, nên khoá thiếu ảnh bìa
     * cũng nhạt y hệt. Đặt nhầm chỗ thì đúng những khoá đó là khoá duy nhất
     * giữ nguyên màu tươi.
     */
    it('thiếu ảnh bìa thì ô dự phòng cũng hạ tông y hệt', () => {
      const fixture = renderLocked(null);
      expect(img(fixture)).toBeNull();
      expect(coverFallback(fixture)).not.toBeNull();
      expect(cover(fixture).classList.contains('saturate-50')).toBe(true);
      expect(coverLock(fixture)).not.toBeNull();
    });

    /**
     * `saturate-50` chứ KHÔNG `grayscale` (quyết 2026-12-15, người dùng): ảnh
     * bìa là thứ người học nhận ra môn trước khi kịp đọc tên, trắng đen hẳn
     * thì mười hai ảnh rơi về cùng một dải xám.
     */
    it('ảnh bìa hạ tông nhưng VẪN CÒN màu, và không phóng to khi rê chuột', () => {
      const fixture = renderLocked();
      const frame = cover(fixture);
      expect(frame.classList.contains('grayscale')).toBe(false);
      expect(frame.classList.contains('saturate-50')).toBe(true);
      expect(frame.classList.contains('brightness-75')).toBe(true);
      // KHÔNG hạ độ mờ: nền khung gần trắng nên `opacity` trộn ảnh với màu
      // trắng — đúng chiều ngược với `brightness`, hai lớp triệt tiêu nhau.
      expect(frame.className).not.toContain('opacity-');
      expect(img(fixture)!.classList.contains('group-hover:scale-105')).toBe(false);
    });

    /**
     * Khung ngoài giữ phần bo góc và cắt ảnh. Mất `overflow-hidden` hay
     * `rounded-t-lg` thì ảnh vuông góc thò ra hai góc trên — hỏng im lặng, chỉ
     * nhìn mới thấy.
     */
    it('khung ngoài vẫn bo góc trên và cắt ảnh', () => {
      const el = frame(renderLocked());
      expect(el.classList.contains('overflow-hidden')).toBe(true);
      expect(el.classList.contains('rounded-t-lg')).toBe(true);
    });

    it('CTA "Vào học" chuyển sang tông xám, không còn nền thương hiệu', () => {
      const el = cta(renderLocked())!;
      expect(el.textContent).toContain('Vào học');
      expect(el.classList.contains('bg-neutral-tertiary')).toBe(true);
      expect(el.classList.contains('text-body')).toBe(true);
      expect(el.classList.contains('bg-brand')).toBe(false);
      expect(el.classList.contains('bg-brand-softer')).toBe(false);
      expect(el.classList.contains('group-hover:bg-brand-strong')).toBe(false);
      // Viền phải là viền THẬT: nền xám sát màu thẻ nên thiếu viền thì nút tan
      // vào nền và không còn ra dáng nút nữa.
      expect(el.classList.contains('border-default')).toBe(true);
      expect(el.classList.contains('border-transparent')).toBe(false);
      // Giữ nguyên hình dáng và cỡ: chỉ màu đổi, bố cục thì không.
      expect(el.classList.contains('h-7')).toBe(true);
      expect(el.classList.contains('text-xs')).toBe(true);
    });

    it('tên khoá hạ một bậc màu và bỏ đổi màu khi rê chuột', () => {
      const title = renderLocked().nativeElement.querySelector('h3') as HTMLElement;
      expect(title.classList.contains('text-body')).toBe(true);
      expect(title.classList.contains('text-heading')).toBe(false);
      expect(title.classList.contains('group-hover:text-brand')).toBe(false);
    });

    it('thẻ bỏ hiệu ứng `interactive` — viền sáng khi rê chuột là lời hứa sai', () => {
      // Hiệu ứng nằm trên khối BÊN TRONG `ol-card`, không trên chính host.
      const frame = (f: ReturnType<typeof render>) =>
        f.nativeElement.querySelector('ol-card > div') as HTMLElement;
      expect(frame(render()).classList.contains('hover:border-brand-subtle')).toBe(true);
      expect(frame(renderLocked()).classList.contains('hover:border-brand-subtle')).toBe(false);
      // `ol-card [disabled]` KHÔNG dùng được: nó kèm `pointer-events-none`, mà
      // thẻ khoá phải bấm được thì mới mở nổi hộp thông báo.
      expect(frame(renderLocked()).classList.contains('pointer-events-none')).toBe(false);
    });

    /**
     * Bốn dấu hiệu nhìn thấy đều vô hình với trình đọc màn hình, nên chữ phải
     * nằm trong chính `aria-label` — và đứng NGAY SAU tên khoá, vì người dùng
     * thường chuyển phần tử ngay khi nghe xong phần họ cần.
     */
    it('aria-label nói "chưa có gói" ngay sau tên khoá', () => {
      const btn = renderLocked().nativeElement.querySelector('button') as HTMLButtonElement;
      expect(btn.getAttribute('aria-label')).toBe(
        'Khoá học Giáo dục kinh tế và Pháp luật 12, chưa có gói, 36 bài học, đánh giá 5,0 trên 5 sao',
      );
    });

    /**
     * Trường vắng mặt (bản ghi API cũ, dữ liệu trong cache) phải KHOÁ chứ
     * không mở: đoán sai theo hướng khoá thì người học thấy hộp thông báo,
     * đoán sai theo hướng mở thì họ vào được khoá chưa trả tiền.
     */
    it('thiếu hẳn trường `hasPackage` → coi như CHƯA có gói', () => {
      const fixture = TestBed.createComponent(CourseCard);
      const { hasPackage: _bo, ...thieu } = course('assets/images/courses/math.svg');
      fixture.componentRef.setInput('course', thieu as CourseItem);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('a')).toBeNull();
      expect(fixture.nativeElement.querySelector('button')).not.toBeNull();
    });
  });
});

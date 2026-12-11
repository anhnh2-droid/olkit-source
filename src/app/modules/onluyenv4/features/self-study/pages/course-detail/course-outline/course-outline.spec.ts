import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlIcon } from '@edmicro/olkit-icons';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CourseDetail } from '../../../../../shared/models/course-detail.types';
import { COURSE_LESSON_KIND_META } from '../../../../../shared/models/course-lesson-kind';
import { CourseOutline } from './course-outline';

/** Khoá hai chương để kiểm cả phần lặp lẫn phần đánh số chương. */
function course(coverUrl: string | null = 'assets/images/courses/math.svg'): CourseDetail {
  return {
    id: 'math',
    subjectId: 'TOANTHPT',
    subjectName: 'Toán',
    title: 'Toán - Lớp 12 - KNTT',
    coverUrl,
    bookSeriesId: 'kntt',
    bookSeries: [
      { id: 'kntt', name: 'Kết nối tri thức với cuộc sống', shortName: 'KNTT' },
      { id: 'cd', name: 'Cánh diều', shortName: 'CD' },
    ],
    chapters: [
      {
        id: 'c1',
        order: 1,
        title: 'Chương 1. Ứng dụng đạo hàm',
        units: [
          {
            id: 'c1-u1',
            title: 'Bài 1. Tính đơn điệu',
            lessons: [
              {
                id: 'l1',
                title: 'Lý thuyết trọng tâm',
                kind: 'video',
                durationSeconds: 1003,
                completed: true,
              },
              {
                id: 'l2',
                title: 'Tự luyện về tính đơn điệu',
                kind: 'practice',
                durationSeconds: 0,
                completed: false,
              },
            ],
          },
        ],
      },
      {
        id: 'c2',
        order: 2,
        title: 'Chương 2. Vectơ trong không gian',
        units: [
          {
            id: 'c2-u1',
            title: 'Bài 1. Vectơ',
            lessons: [
              {
                id: 'l3',
                title: 'Lý thuyết vectơ',
                kind: 'video',
                durationSeconds: 600,
                completed: false,
              },
            ],
          },
        ],
      },
    ],
  };
}

describe('CourseOutline', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CourseOutline],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(detail = course(), activeLessonId = 'l1') {
    const fixture = TestBed.createComponent(CourseOutline);
    fixture.componentRef.setInput('detail', detail);
    fixture.componentRef.setInput('activeLessonId', activeLessonId);
    fixture.detectChanges();
    return fixture;
  }

  const el = (fixture: ReturnType<typeof render>) => fixture.nativeElement as HTMLElement;
  /** Hàng mục học — `ul > li > button`; nút gập chương nằm trong `h3`. */
  const rows = (fixture: ReturnType<typeof render>) =>
    [...el(fixture).querySelectorAll('ul li button')] as HTMLButtonElement[];
  const chapterButtons = (fixture: ReturnType<typeof render>) =>
    [...el(fixture).querySelectorAll('h3 button')] as HTMLButtonElement[];

  it('đối chứng dương: thẻ khoá, ba mục học và hai chương theo đúng thứ tự', () => {
    const fixture = render();
    expect(el(fixture).textContent).toContain('Toán - Lớp 12 - KNTT');
    expect(rows(fixture).length).toBe(3);
    const chapters = chapterButtons(fixture).map((b) => b.textContent ?? '');
    expect(chapters[0]).toContain('Chương 1. Ứng dụng đạo hàm');
    expect(chapters[1]).toContain('Chương 2. Vectơ trong không gian');
  });

  it('BÀI không bấm được — nó chỉ gom nhóm, không mở ra nội dung nào', () => {
    expect(el(render()).querySelectorAll('h4 button').length).toBe(0);
  });

  it('KHÔNG còn ô chọn bộ sách (gỡ 2026-12-02) — tên bộ sách nằm trong tên khoá', () => {
    const fixture = render();
    expect(el(fixture).querySelector('ol-select')).toBeNull();
    expect(el(fixture).textContent).not.toContain('Kết nối tri thức với cuộc sống');
    expect(el(fixture).textContent).toContain('KNTT');
  });

  it('bấm một mục phát ra mã mục đó', () => {
    const fixture = render();
    const spy = vi.fn();
    fixture.componentInstance.selectLesson.subscribe(spy);
    rows(fixture)[2].click();
    expect(spy).toHaveBeenCalledWith('l3');
  });

  it('mục đang học được tô nền và đánh dấu `aria-current`', () => {
    const fixture = render(course(), 'l3');
    expect(rows(fixture)[2].getAttribute('aria-current')).toBe('true');
    expect(rows(fixture)[2].className).toContain('bg-brand-soft');
    expect(rows(fixture)[0].getAttribute('aria-current')).toBeNull();
  });

  it('mục đã học có dấu tích, mục chưa học thì không', () => {
    const fixture = render();
    expect(rows(fixture)[0].querySelector('ol-icon[aria-label="Đã học"]')).not.toBeNull();
    expect(rows(fixture)[1].querySelector('ol-icon[aria-label="Đã học"]')).toBeNull();
  });

  /**
   * Vòng tròn icon đổi màu theo trạng thái để quét mắt một lượt là thấy học
   * tới đâu. Màu KHÔNG phải tín hiệu duy nhất — dấu tích vẫn còn (ca trên).
   */
  it('vòng tròn icon: đang học nền brand, đã học nền xanh lá nhạt, chưa học trung tính', () => {
    const fixture = render(course(), 'l3');
    const wrap = (i: number) => rows(fixture)[i].querySelector('span')!.className;
    expect(wrap(2)).toContain('bg-brand');
    expect(wrap(0)).toContain('bg-success-medium');
    expect(wrap(1)).toContain('bg-neutral-secondary');
  });

  /**
   * `*-surface` trong bộ token này là mặt ĐẶC (emerald-700), icon đặt lên đó
   * chìm hẳn. Ca này chặn việc đổi nhầm lại sang `success-surface`.
   */
  it('nền "đã học" dùng bậc NHẠT, không phải mặt đặc', () => {
    const wrap = rows(render())[0].querySelector('span')!.className;
    expect(wrap).not.toContain('bg-success-surface');
  });

  it('mục đang học có vạch dọc bám mép trái, mục khác thì không', () => {
    const fixture = render(course(), 'l3');
    const bar = (i: number) => rows(fixture)[i].querySelector('span.absolute.left-0');
    expect(bar(2)).not.toBeNull();
    expect(bar(0)).toBeNull();
  });

  /**
   * Hai chip ở mép phải đã gỡ hết (người dùng 2026-12-02): thời lượng trước,
   * rồi tới "Tự luyện". Hàng chỉ còn icon + tên mục.
   */
  it('hàng mục KHÔNG còn chip nào ở mép phải', () => {
    const fixture = render();
    expect(el(fixture).querySelectorAll('ol-badge').length).toBe(0);
    // Tên mục là thẻ CUỐI của hàng: không còn gì đứng sau nó ở mép phải.
    const titles = ['Lý thuyết trọng tâm', 'Tự luyện về tính đơn điệu', 'Lý thuyết vectơ'];
    rows(fixture).forEach((row, i) =>
      expect(row.lastElementChild?.textContent?.trim()).toBe(titles[i]),
    );
  });

  /**
   * Gỡ hết chip thì LOẠI mục chỉ còn icon nói — ca này gác việc hai loại vẫn
   * dùng hai icon khác nhau, nếu không thì mục tự luyện không còn dấu hiệu nào.
   *
   * Đọc `name()` của `OlIcon` chứ không đọc DOM: jsdom không nạp được SVG của
   * registry (stderr "Icon not found"), nên so nội dung vẽ ra thì hai icon
   * nào cũng bằng nhau — ca thử sẽ xanh/đỏ không theo thứ nó định đo.
   */
  it('mục video và mục tự luyện vẫn khác icon', () => {
    const fixture = render();
    const typeIcon = (i: number) =>
      (
        fixture.debugElement.queryAll(By.css('ul li button'))[i].queryAll(By.css('ol-icon'))[0]
          .componentInstance as OlIcon
      ).name;

    expect(typeIcon(0)).toBe(COURSE_LESSON_KIND_META.video.icon);
    expect(typeIcon(1)).toBe(COURSE_LESSON_KIND_META.practice.icon);
    expect(typeIcon(0)).not.toBe(typeIcon(1));
  });

  /**
   * Mỗi chương là một khối có viền; nhờ đó bỏ được thụt lề 48px của bản
   * trước — ở cột 352px nó là một phần bảy bề ngang, chính nó đẩy tên mục
   * xuống ba dòng.
   */
  it('chương là khối có viền, và KHÔNG còn thụt lề 48px cho danh sách bài', () => {
    const fixture = render();
    const block = el(fixture).querySelector('ol > li') as HTMLElement;
    expect(block.className).toContain('border-default');
    expect(block.className).toContain('rounded-lg');
    expect(el(fixture).querySelector('.pl-12')).toBeNull();
  });

  /**
   * Tên bài là ĐẦU MỤC, phải nổi hơn hàng mục bên dưới nó. Bản trước là chữ
   * 12px `text-body-subtle` — dòng mờ nhất khối, đúng ngược vai trò.
   */
  it('tên bài nổi hơn hàng mục: chữ đậm màu chính + huy hiệu icon', () => {
    const unit = el(render()).querySelector('h4') as HTMLElement;
    expect(unit.className).toContain('font-bold');
    expect(unit.className).toContain('text-heading');
    expect(unit.className).not.toContain('text-body-subtle');
    expect(unit.querySelector('ol-icon')).not.toBeNull();
  });

  /**
   * Các mục CÙNG một bài nối nhau bằng đường dọc mọc từ huy hiệu tên bài, và
   * thụt vào so với tên bài. Đây là thứ duy nhất nói "những mục này cùng một
   * bài" khi tên bài đã cuộn khuất — jsdom không tính CSS nên chỉ khoá được
   * tên lớp ở đây, hình học thật do e2e đo.
   */
  it('mục cùng bài nối bằng đường dọc và thụt vào', () => {
    const list = el(render()).querySelector('h4 + ul') as HTMLElement;
    expect(list.className).toContain('border-s');
    expect(list.className).toContain('ms-4');
    expect(list.className).toContain('ps-2');
    // Gạch ngang đâm vào giữa icon mỗi mục — vẽ bằng `before:`, không thêm
    // phần tử thật để trình đọc màn hình khỏi bước qua 36 thẻ rỗng.
    const row = list.querySelector('li') as HTMLElement;
    expect(row.className).toContain('before:absolute');
    expect(row.className).toContain('before:top-5');
  });

  /**
   * Gỡ chip loại mục (2026-12-02) thì icon là dấu hiệu DUY NHẤT cho mắt — mà
   * SVG của registry không đọc ra được, nên loại mục phải nói bằng chữ ẩn.
   */
  it('mỗi hàng có nhãn loại mục cho trình đọc màn hình', () => {
    const fixture = render();
    const labels = rows(fixture).map((r) => r.querySelector('.sr-only')?.textContent?.trim());
    expect(labels).toEqual(['Video.', 'Tự luyện.', 'Video.']);
  });

  it('KHÔNG còn thời lượng trong mục lục — đồng hồ nằm ở trình phát', () => {
    const text = el(render()).textContent ?? '';
    expect(text).not.toContain('16:43');
    expect(text).not.toContain('0:00');
  });

  /**
   * Gỡ 2026-12-08 (người dùng): con số phần trăm ở mép phải thanh, và vế
   * động viên của dòng số liệu. Cả hai đều suy ra được từ "1/3 mục đã học".
   */
  it('đầu thẻ: dòng số liệu CHỈ còn "1/3 mục đã học"', () => {
    const text = el(render()).textContent ?? '';
    expect(text).toContain('1/3 mục đã học');
    expect(text).not.toContain('còn 2 mục nữa');
    expect(text).not.toContain('33%');
  });

  it('khoá rỗng nói thành câu, không hiện "0/0 mục đã học" như một lỗi', () => {
    const detail = course();
    detail.chapters = [];
    expect(el(render(detail)).textContent).toContain('Khoá học chưa có bài giảng nào');
  });

  /**
   * Phần trăm biến mất khỏi mặt chữ thì trình đọc màn hình mất luôn: thanh
   * tiến độ không tự đọc ra chiều dài của nó.
   */
  it('thanh tiến độ vẫn mang phần trăm trong nhãn trợ năng', () => {
    const bar = el(render()).querySelector('ol-progress') as HTMLElement;
    expect(bar.getAttribute('aria-label')).toBe('Tiến độ khoá học: 33%');
  });

  /**
   * Thứ tự ba tầng của đầu thẻ, chốt 2026-12-08: tên khoá → số mục đã học →
   * thanh tiến độ. Đổi thứ tự là đổi thứ người học nhìn thấy trước.
   */
  it('đầu thẻ xếp đúng thứ tự: tên khoá → số mục → thanh tiến độ', () => {
    const col = el(render()).querySelector('header .flex-col') as HTMLElement;
    const tags = [...col.children].map((c) => c.tagName.toLowerCase());
    expect(tags[0]).toBe('div');
    expect(col.children[0].querySelector('h2')).not.toBeNull();
    expect(tags[1]).toBe('p');
    expect(col.children[2].querySelector('ol-progress')).not.toBeNull();
  });

  /**
   * `line-clamp` chạy bằng `display: -webkit-box`, mà flex item bị blockify —
   * đặt thẳng lên `<h2>` thì việc cắt dòng im lặng mất tác dụng. Ca này gác
   * lớp bọc block, thứ trông như thừa và rất dễ bị dọn đi.
   */
  it('tên khoá nằm trong lớp bọc block để `line-clamp` không bị flex vô hiệu hoá', () => {
    const title = el(render()).querySelector('h2') as HTMLElement;
    expect(title.className).toContain('line-clamp-2');
    expect((title.parentElement as HTMLElement).className).not.toContain('flex');
  });

  /**
   * Ô dự phòng của bìa dùng MỘT icon sách chung chứ KHÔNG phải icon môn: khoá
   * học không gắn môn (quyết 2026-12-11, người dùng), môn được phân biệt bằng
   * chính ảnh bìa. Ca này khoá luôn tên icon, nếu không thì icon môn lặng lẽ
   * quay lại mà bài kiểm tra "có ol-icon" cũ vẫn xanh.
   */
  it('thiếu ảnh bìa → ô dự phòng icon sách chung, không dựng thẻ img', () => {
    const fixture = render(course(null));
    expect(el(fixture).querySelector('img')).toBeNull();
    const cover = el(fixture).querySelector('header .aspect-video') as HTMLElement;
    expect(cover.querySelector('ol-icon')?.getAttribute('name')).toBe('solar:book-2-bold-duotone');
  });

  /**
   * Khung ảnh bìa KHOÁ Ở 16:9. `coverUrl` là `thumbnailUrl` của khoá — ảnh
   * NGANG 480×270, cùng tấm thẻ khoá học vẽ ở `course-card.html`. Khung dọc
   * 56×76 của bản trước khiến `object-cover` xén mất 58,6% bề ngang (đo
   * 2026-12-11), nên ca này chặn đường quay lại: jsdom không tính CSS, chỉ
   * khoá được tên lớp.
   */
  it('khung bìa giữ 16:9 theo ảnh gốc, không quay về khung dọc', () => {
    const cover = el(render()).querySelector('header .aspect-video') as HTMLElement;
    expect(cover).not.toBeNull();
    expect(cover.className).not.toContain('h-19');
    expect(cover.className).not.toContain('w-14');
    expect(cover.querySelector('img')?.className).toContain('object-cover');
  });

  /**
   * Khung thẻ + vùng cuộn. jsdom không tính CSS nên chỉ khoá được tên lớp ở
   * đây; hình học thật do e2e đo.
   */
  it('cả mục lục là MỘT thẻ — khung thẻ nằm ở host để trang cha chặn được chiều cao', () => {
    const host = el(render());
    expect(host.className).toContain('rounded-lg');
    expect(host.className).toContain('border-default');
    expect(host.className).toContain('flex-col');
    // `overflow-hidden` ở host sẽ giết `sticky` của đầu thẻ — trang cha mới
    // được bật, và chỉ khi nó có chặn chiều cao.
    expect(host.className).not.toContain('overflow-hidden');
  });

  it('đầu thẻ dính đỉnh, mốc dính đọc từ biến CSS của trang cha', () => {
    const header = el(render()).querySelector('nav > header') as HTMLElement;
    expect(header.className).toContain('sticky');
    expect(header.className).toContain('top-[var(--outline-top,0px)]');
  });

  it('danh sách cuộn RIÊNG và giấu thanh cuộn — thẻ hẹp, thanh cuộn ăn mất chỗ của nhãn', () => {
    const list = el(render()).querySelector('nav > div') as HTMLElement;
    expect(list.className).toContain('overflow-y-auto');
    expect(list.className).toContain('[scrollbar-width:none]!');
    expect(list.className).toContain('[&::-webkit-scrollbar]:hidden!');
    // `min-h-0`: thiếu nó thì nội dung đẩy phình thẻ và không gì cuộn cả.
    expect(list.className).toContain('min-h-0');
  });

  describe('gập / mở chương', () => {
    it('mặc định mở hết — mọi mục của mọi chương đều thấy', () => {
      const fixture = render();
      expect(rows(fixture).length).toBe(3);
      expect(chapterButtons(fixture)[0].getAttribute('aria-expanded')).toBe('true');
    });

    it('bấm hàng chương thì gập chương ĐÓ, chương khác giữ nguyên', () => {
      const fixture = render();
      chapterButtons(fixture)[0].click();
      fixture.detectChanges();

      expect(rows(fixture).map((r) => r.textContent)).toHaveLength(1);
      expect(rows(fixture)[0].textContent).toContain('Lý thuyết vectơ');
      expect(chapterButtons(fixture)[0].getAttribute('aria-expanded')).toBe('false');
      expect(chapterButtons(fixture)[1].getAttribute('aria-expanded')).toBe('true');
    });

    it('bấm lần hai thì mở lại', () => {
      const fixture = render();
      chapterButtons(fixture)[0].click();
      fixture.detectChanges();
      chapterButtons(fixture)[0].click();
      fixture.detectChanges();
      expect(rows(fixture).length).toBe(3);
    });

    /**
     * Gỡ 2026-12-08 (người dùng). HỆ QUẢ cố ý: gập chương lại thì KHÔNG còn
     * biết chương đó học tới đâu — tiến độ chỉ đọc ở đầu thẻ, cho cả khoá.
     */
    it('dải đầu chương KHÔNG còn dòng "1/2 mục"', () => {
      const fixture = render();
      expect(chapterButtons(fixture)[0].textContent).not.toContain('1/2 mục');
      chapterButtons(fixture)[0].click();
      fixture.detectChanges();
      expect(chapterButtons(fixture)[0].textContent).not.toContain('mục');
    });

    it('gập chương đang chứa mục đang học thì hàng chương đeo chấm "Đang học"', () => {
      const fixture = render(course(), 'l1');
      const dots = () => el(fixture).querySelectorAll('[data-testid="chapter-active-dot"]');
      expect(dots().length).toBe(0);

      chapterButtons(fixture)[0].click();
      fixture.detectChanges();
      expect(dots().length).toBe(1);
      expect(chapterButtons(fixture)[0].contains(dots()[0])).toBe(true);
      expect(chapterButtons(fixture)[1].textContent).not.toContain('Đang học');
    });

    /**
     * Chấm là dấu cho MẮT; trình đọc màn hình không "thấy" được nó nên chữ
     * "Đang học" phải ở lại dưới dạng `sr-only` — `sr-only` không chiếm chỗ
     * nên vẫn không xô lệch bố cục.
     */
    it('dấu "Đang học" vẫn đọc được bằng chữ cho trình đọc màn hình', () => {
      const fixture = render(course(), 'l1');
      expect(chapterButtons(fixture)[0].textContent).not.toContain('Đang học');

      chapterButtons(fixture)[0].click();
      fixture.detectChanges();
      const label = chapterButtons(fixture)[0].querySelector('.sr-only');
      expect(label?.textContent?.trim()).toBe('Đang học');
    });

    it('nút gập trỏ đúng khối nội dung nó điều khiển (`aria-controls`)', () => {
      const fixture = render();
      const id = chapterButtons(fixture)[0].getAttribute('aria-controls');
      expect(id).toBe('c1-units');
      expect(el(fixture).querySelector(`#${id}`)).not.toBeNull();

      chapterButtons(fixture)[0].click();
      fixture.detectChanges();
      expect(el(fixture).querySelector(`#${id}`)).toBeNull();
    });
  });
});

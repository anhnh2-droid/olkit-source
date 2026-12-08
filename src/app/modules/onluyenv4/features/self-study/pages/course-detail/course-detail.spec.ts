import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it, vi } from 'vitest';
import { COURSE_DETAIL } from '../../../../core/data/course-detail-data';
import { flattenLessons } from '../../../../shared/utils/course-outline';
import { CourseDetail } from './course-detail';

/**
 * Màn đọc `?lesson=` từ đường dẫn, nên phải dựng QUA ROUTER
 * (`RouterTestingHarness`) chứ không `TestBed.createComponent` thẳng: dựng
 * thẳng thì `ActivatedRoute` tiêm vào là route gốc và tham số truy vấn không
 * tới được màn.
 *
 * Đường dẫn KHÔNG còn `:courseId` — mọi môn dùng chung một route (quyết
 * 2026-12-08).
 */
async function open(url = '/onluyenv4/self-study/lessons/course-detail') {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideRouter([
        { path: 'onluyenv4/self-study/lessons', children: [] },
        { path: 'onluyenv4/self-study/lessons/course-detail', component: CourseDetail },
      ]),
    ],
  });
  const harness = await RouterTestingHarness.create();
  const page = await harness.navigateByUrl(url, CourseDetail);
  harness.detectChanges();
  return { harness, page, el: harness.routeNativeElement as HTMLElement };
}

describe('CourseDetail', () => {
  it('đối chứng dương: dựng đủ thanh trên, khung phát và mục lục', async () => {
    const { el } = await open();
    expect(el.querySelector('app-course-player-bar')).not.toBeNull();
    expect(el.querySelector('app-course-video')).not.toBeNull();
    expect(el.querySelector('app-course-outline')).not.toBeNull();
  });

  it('không có `?lesson=` thì mở mục ĐẦU TIÊN của khoá', async () => {
    const { page, el } = await open();
    const first = flattenLessons(COURSE_DETAIL)[0];
    expect(page.active()?.lesson.id).toBe(first.lesson.id);
    expect(el.textContent).toContain(first.lesson.title);
  });

  it('`?lesson=` chỉ đúng mục nào thì mở mục đó', async () => {
    const target = flattenLessons(COURSE_DETAIL)[4];
    const { page } = await open(
      `/onluyenv4/self-study/lessons/course-detail?lesson=${target.lesson.id}`,
    );
    expect(page.active()?.lesson.title).toBe(target.lesson.title);
  });

  it('`?lesson=` trỏ mục không có thật → rơi về mục đầu, KHÔNG để màn trống', async () => {
    const { page, el } = await open(
      '/onluyenv4/self-study/lessons/course-detail?lesson=khong-co-that',
    );
    expect(page.active()).not.toBeNull();
    expect(el.querySelector('app-course-video')).not.toBeNull();
  });

  it('chọn một mục trong mục lục thì ghi vào ĐƯỜNG DẪN, không giữ trong signal', async () => {
    const { harness, page } = await open();
    const target = flattenLessons(COURSE_DETAIL)[3];
    page.selectLesson(target.lesson.id);
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toContain(`lesson=${target.lesson.id}`);
  });

  /**
   * Đường dẫn không mang mã khoá nên không có mã sai để xử lý, và khoá mẫu là
   * hằng tĩnh — nhánh "không tìm thấy khoá học" đã gỡ cùng `:courseId`.
   */
  it('màn LUÔN có nội dung — không còn nhánh "không tìm thấy khoá học"', async () => {
    const { el } = await open();
    expect(el.querySelector('app-page-state')).toBeNull();
    expect(el.textContent).not.toContain('Không tìm thấy khoá học');
    expect(el.querySelector('app-course-video')).not.toBeNull();
  });

  it('tắt công tắc mục lục thì cột phải biến mất, khung phát còn nguyên', async () => {
    const { harness, page, el } = await open();
    page.outlineOpen.set(false);
    harness.detectChanges();
    expect(el.querySelector('app-course-outline')).toBeNull();
    expect(el.querySelector('app-course-video')).not.toBeNull();
  });

  /**
   * Trần CỐ ĐỊNH thì tắt mục lục ở màn rộng chẳng đổi gì và người học tưởng
   * công tắc hỏng — e2e đo bề ngang thật, ca này khoá cặp giá trị.
   */
  it('tắt mục lục thì trần bề ngang khung phát nới ra', async () => {
    const { page } = await open();
    expect(page.videoWidthClass()).toBe('max-w-4xl');
    page.outlineOpen.set(false);
    expect(page.videoWidthClass()).toBe('max-w-6xl');
  });

  /**
   * Mục lục không biết nó đang ở bố cục một cột hay hai cột (cột một-cột lại
   * RỘNG hơn), nên trang cha phải đặt cả mốc dính lẫn chặn chiều cao. Thiếu
   * nhánh một-cột thì đầu thẻ chui xuống dưới thanh trên dính đỉnh.
   */
  it('trang cha đặt mốc dính và chặn chiều cao của mục lục theo bố cục', async () => {
    const { el } = await open();
    const outline = el.querySelector('app-course-outline') as HTMLElement;
    expect(outline.className).toContain('[--outline-top:var(--player-bar-height,3.75rem)]');
    expect(outline.className).toContain('@[1024px]:[--outline-top:0px]');
    expect(outline.className).toContain('@[1024px]:max-h-[calc(100vh-7rem)]');
    expect(outline.className).toContain('@[1024px]:overflow-hidden');
    // `block` sẽ chọi với `flex` mà host của mục lục tự khai.
    expect(outline.className).not.toContain('block');
  });

  /**
   * Mốc dính ĐO từ thanh trên chứ không ghim số: thanh cao 57px ở điện thoại
   * và 59px từ tablet, ghim số nào cũng sai một bên.
   */
  it('chiều cao thanh trên được bơm xuống mục lục qua biến CSS', async () => {
    const { page, harness, el } = await open();
    const outline = el.querySelector('app-course-outline') as HTMLElement;
    expect(outline.style.getPropertyValue('--player-bar-height')).toBe('60px');

    page.playerBarHeight.set(48);
    harness.detectChanges();
    expect(outline.style.getPropertyValue('--player-bar-height')).toBe('48px');
  });

  it('Thoát quay về danh sách khoá học', async () => {
    const { harness, page } = await open();
    page.exit();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/onluyenv4/self-study/lessons');
  });

  /**
   * MỘT đường dẫn cho mọi môn (quyết 2026-12-08): màn luôn mở khoá mẫu, và
   * đường dẫn không nhận mã khoá nào để phân biệt.
   */
  it('màn luôn mở khoá MẪU, đường dẫn không mang mã khoá', async () => {
    const { page } = await open();
    expect(page.detail).toBe(COURSE_DETAIL);
    expect(TestBed.inject(Router).url).toBe('/onluyenv4/self-study/lessons/course-detail');
  });

  it('bấm hàng trong mục lục thật sự đổi mục đang phát', async () => {
    const { harness, el } = await open();
    const target = flattenLessons(COURSE_DETAIL)[2];
    const row = [...el.querySelectorAll('app-course-outline li button')].find((b) =>
      b.textContent?.includes(target.lesson.title),
    ) as HTMLButtonElement;
    expect(row).toBeTruthy();

    row.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(TestBed.inject(Router).url).toContain(`lesson=${target.lesson.id}`);
  });

  /**
   * jsdom KHÔNG có `requestFullscreen`, nên phải cắm một bản giả vào
   * `Element.prototype` thì mới quan sát được. Ca này gác chỗ dễ sai: phóng
   * cả trang (`document.documentElement`, như màn thi làm) thì mục lục cũng
   * phóng theo, chiếm 1/3 màn hình đúng lúc người học muốn xem video to.
   *
   * Kiểm bằng `this` của lời gọi chứ không bằng một spy thứ hai trên
   * `documentElement`: `vi.spyOn` một thuộc tính CHỈ có ở prototype sẽ vá
   * luôn prototype, nên spy đó bắt cả lời gọi trên phần tử khác và ca này
   * xanh/đỏ không theo thứ nó định đo.
   */
  it('toàn màn hình phóng KHUNG PHÁT, không phóng cả trang', async () => {
    const onElement = vi.fn();
    const proto = Element.prototype as unknown as { requestFullscreen?: () => Promise<void> };
    const had = 'requestFullscreen' in proto;
    proto.requestFullscreen = onElement;

    const { el } = await open();
    const stage = el.querySelector('app-course-video > div') as HTMLElement;
    const fullscreen = [...el.querySelectorAll('button')].find(
      (b) => b.getAttribute('aria-label') === 'Toàn màn hình',
    ) as HTMLButtonElement;
    fullscreen.click();

    expect(onElement).toHaveBeenCalledOnce();
    expect(onElement.mock.contexts[0]).toBe(stage);
    expect(onElement.mock.contexts[0]).not.toBe(document.documentElement);

    if (!had) delete proto.requestFullscreen;
  });
});

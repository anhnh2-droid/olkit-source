import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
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

type Page = Awaited<ReturnType<typeof open>>;

/**
 * Đưa màn về trạng thái ĐANG XEM DỞ: bấm nút phát thật rồi cho đồng hồ chạy
 * vài giây.
 *
 * Bấm nút thật + đồng hồ giả chứ KHÔNG chọc tay vào signal `elapsed` của trình
 * phát: chính điều kiện "thế nào là dở" là thứ các ca dưới đây đang đo, đặt tay
 * một giá trị vào thì ca thử chỉ còn đo lại cái nó vừa tự đặt.
 *
 * Trả đồng hồ thật lại NGAY: điều hướng của router chạy bằng promise, để đồng
 * hồ giả thì `whenStable()` dưới kia treo.
 */
function watchAWhile({ el, harness }: Page, seconds = 3): void {
  vi.useFakeTimers();
  const play = [...el.querySelectorAll('button')].find((b) =>
    b.getAttribute('aria-label')?.startsWith('Phát'),
  ) as HTMLButtonElement;
  play.click();
  vi.advanceTimersByTime(seconds * 1000);
  harness.detectChanges();
  vi.useRealTimers();
}

/**
 * Hộp xác nhận đang mở, hoặc `null`.
 *
 * Tìm trong `document` chứ không trong `el` của màn: `ol-modal` dựng lớp nền
 * `fixed` ở cuối thân trang, ngoài cây DOM của route.
 */
function leaveDialog(): HTMLElement | null {
  return document.querySelector('[role="dialog"]');
}

/** Bấm một nút theo nhãn chữ, trong hộp xác nhận đang mở. */
function clickDialogButton(label: string): void {
  const dialog = leaveDialog();
  expect(dialog, `không có hộp nào đang mở để bấm "${label}"`).not.toBeNull();
  const button = [...dialog!.querySelectorAll('button')].find(
    (b) => b.textContent?.trim() === label,
  ) as HTMLButtonElement | undefined;
  expect(button, `hộp không có nút "${label}"`).toBeTruthy();
  button!.click();
}

/** Chờ điều hướng sau khi bấm nút trong hộp. */
async function settle({ harness }: Page): Promise<void> {
  await harness.fixture.whenStable();
  harness.detectChanges();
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

  /**
   * HỎI TRƯỚC KHI RỜI MỤC ĐANG XEM DỞ (người dùng 2026-12-08).
   *
   * Điều kiện hỏi là phần dễ làm hỏng màn nhất: hỏi thiếu thì người học mất
   * chỗ đang xem, hỏi thừa thì mục lục 36 mục thành 36 cái bẫy. Vì vậy cả hai
   * chiều đều có ca thử — "có hỏi" và "KHÔNG hỏi" nặng ngang nhau.
   *
   * Các ca này đi qua HỘP THẬT trong DOM (`app-exam-confirm-modal`), không
   * giả lập một service: kiểu hộp là thứ người dùng chốt, nên ca thử phải
   * chạm được vào đúng cái nút mà người học bấm.
   */
  describe('hộp xác nhận khi rời mục đang xem dở', () => {
    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    const other = () => flattenLessons(COURSE_DETAIL)[3];

    it('CHƯA xem gì thì chuyển mục đi thẳng, không hỏi', async () => {
      const ctx = await open();

      ctx.page.selectLesson(other().lesson.id);
      await settle(ctx);

      expect(leaveDialog()).toBeNull();
      expect(TestBed.inject(Router).url).toContain(`lesson=${other().lesson.id}`);
    });

    it('CHƯA xem gì thì Thoát đi thẳng, không hỏi', async () => {
      const ctx = await open();

      ctx.page.exit();
      await settle(ctx);

      expect(leaveDialog()).toBeNull();
      expect(TestBed.inject(Router).url).toBe('/onluyenv4/self-study/lessons');
    });

    it('đang xem dở mà bấm hàng trong mục lục thì HỎI, chọn "Ở lại" là không đi đâu', async () => {
      const ctx = await open();
      watchAWhile(ctx);

      const row = [...ctx.el.querySelectorAll('app-course-outline li button')].find((b) =>
        b.textContent?.includes(other().lesson.title),
      ) as HTMLButtonElement;
      row.click();
      ctx.harness.detectChanges();

      expect(leaveDialog()).not.toBeNull();
      expect(TestBed.inject(Router).url).toBe('/onluyenv4/self-study/lessons/course-detail');

      clickDialogButton('Ở lại');
      await settle(ctx);

      expect(leaveDialog()).toBeNull();
      expect(TestBed.inject(Router).url).toBe('/onluyenv4/self-study/lessons/course-detail');
    });

    it('đang xem dở, bấm "Chuyển mục" trong hộp thì đổi mục thật', async () => {
      const ctx = await open();
      watchAWhile(ctx);

      ctx.page.selectLesson(other().lesson.id);
      ctx.harness.detectChanges();
      clickDialogButton('Chuyển mục');
      await settle(ctx);

      expect(leaveDialog()).toBeNull();
      expect(TestBed.inject(Router).url).toContain(`lesson=${other().lesson.id}`);
    });

    it('đang xem dở mà bấm Thoát thì HỎI, chọn "Ở lại" là vẫn ở màn học', async () => {
      const ctx = await open();
      watchAWhile(ctx);

      ctx.page.exit();
      ctx.harness.detectChanges();
      expect(leaveDialog()).not.toBeNull();

      clickDialogButton('Ở lại');
      await settle(ctx);

      expect(TestBed.inject(Router).url).toBe('/onluyenv4/self-study/lessons/course-detail');
    });

    it('đang xem dở, bấm "Thoát khoá học" trong hộp thì về danh sách', async () => {
      const ctx = await open();
      watchAWhile(ctx);

      ctx.page.exit();
      ctx.harness.detectChanges();
      clickDialogButton('Thoát khoá học');
      await settle(ctx);

      expect(TestBed.inject(Router).url).toBe('/onluyenv4/self-study/lessons');
    });

    /**
     * Kiểu hộp do người dùng chốt (2026-12-08): ĐÚNG hộp "Rời khỏi bài làm?"
     * của màn thi — thẻ trắng, nút X ở góc, hai nút dồn phải. Không phải
     * `ol-alert-dialog` (hộp cảnh báo có vòng icon màu) như bản đầu.
     */
    it('hộp dựng bằng app-exam-confirm-modal, có nút X đóng', async () => {
      const ctx = await open();
      watchAWhile(ctx);

      ctx.page.exit();
      ctx.harness.detectChanges();

      const modal = ctx.harness.fixture.nativeElement.querySelector('app-exam-confirm-modal');
      expect(modal, 'màn phải dựng hộp bằng component dùng chung của self-study').not.toBeNull();
      expect(document.querySelector('ol-alert-dialog')).toBeNull();
      expect(leaveDialog()!.querySelector('ol-modal-header')).not.toBeNull();
    });

    /**
     * Hộp nào cũng giống hộp nào thì đọc xong vẫn không biết mình sắp bỏ cái
     * gì — câu mô tả phải mang TÊN MỤC đang mở, và hai lối ra có nhan đề riêng.
     */
    it('câu hỏi nói rõ đang bỏ dở mục nào; hai lối ra có nhan đề và nút riêng', async () => {
      const ctx = await open();
      watchAWhile(ctx);
      const current = flattenLessons(COURSE_DETAIL)[0].lesson.title;

      ctx.page.selectLesson(other().lesson.id);
      ctx.harness.detectChanges();
      expect(leaveDialog()!.textContent).toContain('Chuyển sang mục khác?');
      expect(leaveDialog()!.textContent).toContain(current);
      expect(leaveDialog()!.textContent).toContain('Chuyển mục');
      expect(leaveDialog()!.textContent).toContain('Ở lại');

      clickDialogButton('Ở lại');
      await settle(ctx);

      ctx.page.exit();
      ctx.harness.detectChanges();
      expect(leaveDialog()!.textContent).toContain('Thoát khoá học?');
      expect(leaveDialog()!.textContent).toContain(current);
    });

    /**
     * Đóng hộp bằng nút X / Esc / bấm nền mà KHÔNG bỏ việc đang chờ thì lần mở
     * sau sẽ chạy việc của lần trước — bấm Thoát mà lại nhảy sang mục khác.
     * Đây là chỗ hỏng kín nhất của luồng này.
     */
    it('đóng hộp bằng nút X rồi mở lại lối khác thì KHÔNG chạy việc của lần trước', async () => {
      const ctx = await open();
      watchAWhile(ctx);

      // Lần 1: định chuyển mục, nhưng đóng bằng nút X của `ol-modal`.
      ctx.page.selectLesson(other().lesson.id);
      ctx.harness.detectChanges();
      (leaveDialog()!.querySelector('ol-modal-header button') as HTMLButtonElement).click();
      await settle(ctx);
      expect(leaveDialog()).toBeNull();
      expect(TestBed.inject(Router).url).toBe('/onluyenv4/self-study/lessons/course-detail');

      // Lần 2: bấm Thoát rồi xác nhận — phải THOÁT, không được chuyển mục.
      ctx.page.exit();
      ctx.harness.detectChanges();
      clickDialogButton('Thoát khoá học');
      await settle(ctx);
      expect(TestBed.inject(Router).url).toBe('/onluyenv4/self-study/lessons');
    });

    /**
     * Hộp "bạn có muốn bỏ chỗ đang xem không" cho một thao tác chẳng đi đâu là
     * hộp vô nghĩa — mà bấm Xác nhận lại nạp lại đúng mục đó và mất thật.
     */
    it('bấm lại CHÍNH mục đang mở thì không hỏi và không điều hướng', async () => {
      const ctx = await open();
      watchAWhile(ctx);

      ctx.page.selectLesson(flattenLessons(COURSE_DETAIL)[0].lesson.id);
      await settle(ctx);

      expect(leaveDialog()).toBeNull();
      expect(TestBed.inject(Router).url).toBe('/onluyenv4/self-study/lessons/course-detail');
    });

    /** Xem hết rồi thì không còn gì để mất — hỏi nữa là hỏi thừa. */
    it('xem HẾT mục thì chuyển mục không hỏi', async () => {
      const ctx = await open();
      const duration = flattenLessons(COURSE_DETAIL)[0].lesson.durationSeconds;
      watchAWhile(ctx, duration + 5);

      ctx.page.selectLesson(other().lesson.id);
      await settle(ctx);

      expect(leaveDialog()).toBeNull();
      expect(TestBed.inject(Router).url).toContain(`lesson=${other().lesson.id}`);
    });

    /**
     * Tự luyện · Tài liệu · Kiểm tra... không có trình phát nên đồng hồ không
     * bao giờ chạy. Không có nút phát để bấm, nên ca này chỉ cần mở mục rồi
     * kiểm là màn im lặng đi thẳng.
     */
    it('mục KHÔNG có trình phát (Tự luyện, Tài liệu...) thì không hỏi', async () => {
      const practice = flattenLessons(COURSE_DETAIL).find((x) => x.lesson.kind !== 'video');
      expect(practice).toBeTruthy();

      const ctx = await open(
        `/onluyenv4/self-study/lessons/course-detail?lesson=${practice!.lesson.id}`,
      );

      ctx.page.exit();
      await settle(ctx);

      expect(leaveDialog()).toBeNull();
      expect(TestBed.inject(Router).url).toBe('/onluyenv4/self-study/lessons');
    });
  });
});

import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Tests } from './tests';

/** Dữ liệu đồng bộ từ `TestSessionStore` + `tests.json` — vẽ một lần là đủ. */
describe('Tests', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<Tests>;
  let el: HTMLElement;
  let router: Router;

  const settle = () => fixture.detectChanges();

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [Tests],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(Tests);
    el = fixture.nativeElement;
  });

  it('đối chứng dương: 20 thẻ đề môn đầu tiên và dòng "1–20 trong 412"', () => {
    settle();
    expect(el.querySelectorAll('app-test-card')).toHaveLength(20);
    expect(el.textContent).toContain('1–20 trong 412');
    expect(el.textContent).toContain('Đề thi sát cấu trúc');
  });

  it('lưới 2 cột cả màn bé: base grid-cols-2, 3 cột từ 700px bề ngang khối', () => {
    settle();
    const classes = fixture.componentInstance.gridClasses();
    expect(classes).toContain('grid-cols-2');
    expect(classes).not.toContain('grid-cols-1');
    expect(classes).not.toContain('@[440px]:grid-cols-2');
    expect(classes).toContain('@[700px]:grid-cols-3');
    // Chế độ lưới mặc định: lưới hiện (không ẩn từ 640px như chế độ bảng).
    expect(classes).not.toContain('@[640px]:hidden');
  });

  it('cuộn xuống: cột môn, ô chọn môn và thanh lọc đều dính phía trên', () => {
    settle();
    const lists = [...el.querySelectorAll('app-subject-list')];
    const list = lists.find((n) => n.classList.contains('w-60'))!;
    expect(list.classList.contains('sticky')).toBe(true);
    const select = lists.find((n) => !n.classList.contains('w-60'))!;
    expect(select.classList.contains('sticky')).toBe(true);
    const filters = el.querySelector('app-test-filters')!;
    expect(filters.classList.contains('sticky')).toBe(true);
    // Vùng dính phải có nền đặc, không thì thẻ đề cuộn qua sẽ lộ phía sau.
    expect(filters.classList.contains('bg-neutral-secondary')).toBe(true);
    // Desktop (xl): thanh lọc dính từ mép trên (top-0) với pt-4, nên nội
    // dung vẫn bắt đầu ở 16px ngang hàng sidebar nhưng nền đặc phủ kín
    // khoảng 0–16px — thẻ đề không còn chui qua phía trên thanh lọc.
    expect(filters.classList.contains('xl:top-0')).toBe(true);
    expect(filters.classList.contains('xl:pt-4')).toBe(true);
    // Ô chọn môn (màn vừa) cũng phủ kín mép trên, không để hở 0–16px.
    expect(select.classList.contains('md:top-0')).toBe(true);
    expect(select.classList.contains('md:pt-4')).toBe(true);
    // Sidebar (desktop) dính đối xứng với thanh lọc: top-0 + pt-4, nên lúc
    // chưa cuộn thẻ môn bắt đầu ở đỉnh hàng + 16px, ngang ô search (cũng
    // +16px do xl:pt-4) — không còn lệch 17px như bản sidebar top-4 cũ.
    expect(list.classList.contains('top-0')).toBe(true);
    expect(list.classList.contains('pt-4')).toBe(true);
  });

  it('thẻ "Đề đang làm" hiện 13/24 câu', () => {
    settle();
    expect(el.querySelector('app-resume-test-card')?.textContent).toContain('13/24 câu');
  });

  it('bấm "Làm ngay" mở modal hướng dẫn, chưa rời trang', () => {
    settle();
    const nav = vi.spyOn(router, 'navigate');
    const todo = [...el.querySelectorAll('app-test-card button')].find((b) =>
      b.textContent?.includes('Làm ngay'),
    ) as HTMLButtonElement;
    todo.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.guideOpen()).toBe(true);
    expect(nav).not.toHaveBeenCalled();
  });

  it('bấm "Bắt đầu" trong modal thì vào màn làm bài của đúng đề', () => {
    settle();
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const cmp = fixture.componentInstance;
    const test = cmp.page().items.find((t) => t.status === 0)!;
    cmp.openTest(test);
    cmp.startPending();
    expect(nav).toHaveBeenCalledWith(['/onluyenv4/self-study/tests', test.testId, 'attempt']);
  });

  it('đổi bộ lọc thì ghi lên đường dẫn và về trang 1', () => {
    settle();
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.componentInstance.updateFilters({ province: '1' });
    const params = nav.mock.calls[0][1]!.queryParams!;
    expect(params['province']).toBe('1');
    expect(params['page']).toBeNull();
  });

  it('chuyển trang thì giữ số trang mới', () => {
    settle();
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.componentInstance.updateFilters({ page: 3 });
    expect(nav.mock.calls[0][1]!.queryParams!['page']).toBe('3');
  });

  /**
   * Hộp "môn chưa có gói" (quyết 2026-12-15, người dùng) — phần màn này lo:
   * giữ môn vừa chạm, mở/đóng hộp, và đi tới trang gói.
   *
   * Phần vẽ dòng môn khoá nằm ở `SubjectList` và có bộ ca riêng.
   */
  /**
   * "Làm lại" trên thẻ đề đã làm (quyết 2026-12-15, người dùng).
   *
   * Việc này KHÔNG hoàn tác được — `TestSessionStore.start()` dựng phiên mới
   * khi đề không còn ở trạng thái "Đang làm", tức xoá kết quả cũ — nên màn
   * phải hỏi trước rồi mới cho đi.
   */
  describe('làm lại đề đã làm', () => {
    const doneTest = () => fixture.componentInstance.page().items.find((t) => t.status === 2)!;

    it('mặc định: không đề nào chờ xác nhận, không dựng hộp', () => {
      settle();
      expect(fixture.componentInstance.retryTest()).toBeNull();
      expect(fixture.componentInstance.retryOpen()).toBe(false);
    });

    it('bấm "Làm lại" chỉ MỞ HỘP HỎI, chưa điều hướng và chưa mở hướng dẫn', () => {
      settle();
      const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      const cmp = fixture.componentInstance;

      cmp.retryTestClick(doneTest());
      settle();

      expect(cmp.retryOpen()).toBe(true);
      expect(cmp.guideOpen()).toBe(false);
      expect(nav).not.toHaveBeenCalled();
    });

    it('huỷ hộp hỏi thì xoá đề đang chờ, bấm lại mở lại được', () => {
      settle();
      const cmp = fixture.componentInstance;

      cmp.retryTestClick(doneTest());
      cmp.onRetryOpenChange(false);
      expect(cmp.retryTest()).toBeNull();
      expect(cmp.retryOpen()).toBe(false);

      cmp.retryTestClick(doneTest());
      expect(cmp.retryOpen()).toBe(true);
    });

    /**
     * Xác nhận xong vẫn chưa đi: còn một bước modal HƯỚNG DẪN, đúng luồng của
     * nút "Làm ngay". Dùng lại `pendingTest` + `guideOpen` nên chỉ có MỘT
     * đường vào màn làm bài.
     */
    it('xác nhận thì đóng hộp hỏi và mở hướng dẫn với ĐÚNG đề đó', () => {
      settle();
      const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      const cmp = fixture.componentInstance;
      const test = doneTest();

      cmp.retryTestClick(test);
      cmp.confirmRetry();
      settle();

      expect(cmp.retryOpen()).toBe(false);
      expect(cmp.guideOpen()).toBe(true);
      expect(cmp.pendingTest()?.testId).toBe(test.testId);
      expect(nav).not.toHaveBeenCalled();
    });

    it('"Bắt đầu" trong hướng dẫn mới vào màn làm bài của đúng đề đó', () => {
      settle();
      const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      const cmp = fixture.componentInstance;
      const test = doneTest();

      cmp.retryTestClick(test);
      cmp.confirmRetry();
      cmp.startPending();

      expect(nav).toHaveBeenCalledWith(['/onluyenv4/self-study/tests', test.testId, 'attempt']);
    });

    /**
     * `confirmRetry()` không được nổ khi chẳng có đề nào đang chờ — lối này
     * xảy ra thật nếu hộp phát `confirm` sau khi đã bị đóng bằng Esc.
     */
    it('xác nhận lúc không có đề nào đang chờ thì không làm gì', () => {
      settle();
      const cmp = fixture.componentInstance;
      const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);

      cmp.confirmRetry();

      expect(cmp.guideOpen()).toBe(false);
      expect(cmp.pendingTest()).toBeNull();
      expect(nav).not.toHaveBeenCalled();
    });

    /**
     * MỘT hộp hỏi cho cả lưới 20 thẻ — 20 hộp là 20 lớp phủ toàn màn và 20 bẫy
     * tiêu điểm chờ bật.
     */
    it('chỉ MỘT hộp xác nhận trên màn, dù lưới có 20 thẻ', () => {
      settle();
      expect(el.querySelectorAll('app-test-card').length).toBe(20);
      expect(el.querySelectorAll('app-exam-confirm-modal')).toHaveLength(1);
    });

    /** Dữ liệu mẫu phải CÓ đề đã làm, nếu không cả nhóm ca trên chạy rỗng. */
    it('dữ liệu mẫu có đề đã làm để bấm', () => {
      settle();
      expect(doneTest()).toBeDefined();
    });
  });

  describe('hộp "môn chưa có gói"', () => {
    /** Môn khoá trong dữ liệu mẫu (`core/data/subjects.json`). */
    const LOCKED_ID = 'TINTHPT';

    const subjectLists = () => [...el.querySelectorAll('app-subject-list')];

    it('mặc định: không môn nào đang được nói tới, hộp không dựng', () => {
      settle();
      expect(fixture.componentInstance.lockedSubject()).toBeNull();
      expect(fixture.componentInstance.lockedModalOpen()).toBe(false);
      expect(el.querySelector('[role="dialog"]')).toBeNull();
    });

    /**
     * MỘT hộp cho cả màn dù `app-subject-list` được dựng HAI lần (ô chọn cho
     * màn hẹp + cột dọc cho màn rộng, một cái chỉ bị ẩn bằng CSS). Hai hộp là
     * hai lớp phủ toàn màn và hai bẫy tiêu điểm chờ bật.
     */
    it('chỉ MỘT hộp trên màn, dù cột môn được dựng hai lần', () => {
      settle();
      expect(subjectLists()).toHaveLength(2);
      expect(el.querySelectorAll('app-subject-locked-modal')).toHaveLength(1);
    });

    it('chạm môn khoá thì hộp mở, gọi đúng tên môn và KHÔNG điều hướng', () => {
      settle();
      const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      const cmp = fixture.componentInstance;
      const subject = cmp.subjects.find((s) => s.id === LOCKED_ID)!;

      cmp.onLockedSubject(subject);
      settle();

      expect(cmp.lockedModalOpen()).toBe(true);
      expect(el.querySelector('[role="dialog"]')?.textContent).toContain(subject.name);
      expect(nav).not.toHaveBeenCalled();
    });

    /**
     * `ol-modal` đóng theo nhiều lối (nút Đóng, nút X, Esc, bấm ra ngoài) —
     * lối nào cũng đẩy `false` lên. Quên xoá môn đang giữ thì hộp đóng rồi mà
     * `lockedModalOpen()` vẫn `true`, và lần chạm sau không mở lại được.
     */
    it('hộp báo đóng thì xoá môn đang giữ, chạm lại mở lại được', () => {
      settle();
      const cmp = fixture.componentInstance;
      const subject = cmp.subjects.find((s) => s.id === LOCKED_ID)!;

      cmp.onLockedSubject(subject);
      cmp.onLockedModalOpenChange(false);
      settle();
      expect(cmp.lockedSubject()).toBeNull();
      expect(cmp.lockedModalOpen()).toBe(false);

      cmp.onLockedSubject(subject);
      settle();
      expect(cmp.lockedModalOpen()).toBe(true);
    });

    /**
     * Đóng hộp RỒI mới đi: để hộp mở lúc chuyển route thì `lockedSubject` vẫn
     * giữ môn — quay lại bằng nút Back là thấy hộp tự bật lên dù người học
     * chưa chạm gì.
     */
    it('"Xem gói học tập" đóng hộp TRƯỚC rồi mới sang trang Hồ sơ', () => {
      settle();
      const cmp = fixture.componentInstance;
      const nav = vi.spyOn(router, 'navigate').mockImplementation(() => {
        // Lúc điều hướng chạy, hộp phải đã đóng.
        expect(cmp.lockedSubject()).toBeNull();
        return Promise.resolve(true);
      });

      cmp.onLockedSubject(cmp.subjects.find((s) => s.id === LOCKED_ID)!);
      cmp.onViewPackages();

      expect(nav).toHaveBeenCalledWith(['/onluyenv4/profile']);
      expect(cmp.lockedModalOpen()).toBe(false);
    });

    /**
     * Dữ liệu mẫu phải có CẢ hai loại môn, nếu không bộ ca trên màn này chạy
     * xanh trong khi màn thật không có dòng khoá nào để chạm.
     *
     * Bốn môn khoá ở đây đúng bằng bốn khoá học khoá ở màn Bài giảng
     * (`courses.json`) — cùng một người học thì cùng một bộ gói.
     */
    it('dữ liệu mẫu có cả môn mở lẫn môn khoá', () => {
      const subjects = fixture.componentInstance.subjects;
      const locked = subjects.filter((s) => !s.isAccess);
      expect(locked.length).toBeGreaterThan(0);
      expect(locked.length).toBeLessThan(subjects.length);
      expect(locked.map((s) => s.id)).toEqual(['KTPLTHPT', 'QPANTHPT', 'CNTHPT', 'TINTHPT']);
    });
  });
});

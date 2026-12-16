import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TestItem, TestStatus } from '../../../../../shared/models/test.types';
import { TestCard } from './test-card';

const test = (status: TestStatus, duration = 90): TestItem => ({
  testId: 'x',
  title: 'Đề kiểm tra cuối học kì 1 - THPT Chu Văn An',
  subjectId: 'TOANTHPT',
  duration,
  status,
  hashtags: [],
  isAccess: true,
});

describe('TestCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestCard],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(status: TestStatus, duration?: number) {
    const fixture = TestBed.createComponent(TestCard);
    fixture.componentRef.setInput('test', test(status, duration));
    fixture.detectChanges();
    return fixture;
  }

  const badge = (fixture: ReturnType<typeof render>) =>
    fixture.nativeElement.querySelector('span.rounded-full') as HTMLElement;

  it('đối chứng dương: hiện tên đề và thời lượng', () => {
    const text = render(TestStatus.Todo).nativeElement.textContent as string;
    expect(text).toContain('THPT Chu Văn An');
    expect(text).toContain('90′');
  });

  it.each([
    [TestStatus.Todo, 'Làm ngay'],
    [TestStatus.Doing, 'Tiếp tục'],
  ])('trạng thái %s → MỘT nút "%s" chiếm trọn bề ngang', (status, label) => {
    const el = render(status).nativeElement as HTMLElement;
    const buttons = el.querySelectorAll('button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0].textContent).toContain(label);
  });

  it.each([
    [45, 'bg-success'],
    [60, 'bg-orange'],
    [90, 'bg-purple'],
    [120, 'bg-pink'],
  ])('thời lượng %s phút → nhãn màu %s, cùng bậc 500', (duration, cls) => {
    expect(badge(render(TestStatus.Todo, duration)).className).toContain(cls);
  });

  it('nhãn đúng kích thước file SVG: cao 21px, chữ 14px, đệm 6px, icon 14px', () => {
    const pill = badge(render(TestStatus.Todo, 120));
    expect(pill.className).toContain('h-[21px]');
    expect(pill.className).toContain('text-sm');
    expect(pill.className).toContain('px-1.5');
    expect(pill.className).toContain('gap-1.5');
    // ol-card bọc nội dung bằng flex-col: thiếu self-start là pill bị stretch full chiều rộng thẻ.
    expect(pill.className).toContain('self-start');
  });

  it('thời lượng ngoài 4 giá trị của dữ liệu rơi về gray-500', () => {
    expect(badge(render(TestStatus.Todo, 30)).className).toContain('bg-dark');
  });

  it('bấm nút phát chính đề đó', () => {
    const fixture = render(TestStatus.Todo);
    let opened: TestItem | null = null;
    fixture.componentInstance.open.subscribe((t) => (opened = t));
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    expect(opened!.testId).toBe('x');
  });

  /**
   * Đề ĐÃ LÀM có hai việc làm tiếp (quyết 2026-12-15, người dùng): "Làm lại"
   * 1/3 bên trái, "Xem kết quả" 2/3 bên phải, cùng một hàng.
   *
   * Ở đây chỉ khoá được CẤU TRÚC và TÊN CLASS — jsdom không tính CSS nên tỉ lệ
   * 1:2 thật, việc hai nút có nằm cùng hàng không, và chữ có bị cắt không phải
   * đo bằng Playwright (`e2e/onluyenv4-self-study-tests.spec.ts`).
   */
  describe('đề đã làm: hàng hai nút', () => {
    const row = (fixture: ReturnType<typeof render>) =>
      fixture.nativeElement.querySelector('.grid') as HTMLElement;

    it('đối chứng dương: đúng hai nút, "Làm lại" đứng TRƯỚC "Xem kết quả"', () => {
      const buttons = [...render(TestStatus.Finish).nativeElement.querySelectorAll('button')];
      expect(buttons).toHaveLength(2);
      expect(buttons[0].textContent).toContain('Làm lại');
      expect(buttons[1].textContent).toContain('Xem kết quả');
    });

    /**
     * Tỉ lệ 1/3 — 2/3 dựng bằng LƯỚI 3 cột: nút thứ hai `col-span-2`. Đây là
     * phần người dùng chốt bằng con số nên khoá thẳng vào tên class.
     */
    /**
     * Tỉ lệ 1/3 — 2/3 dựng bằng LƯỚI 3 cột: nút thứ hai `col-span-2`. Đây là
     * phần người dùng chốt bằng con số nên khoá thẳng vào tên class.
     */
    it('lưới 3 cột, nút "Xem kết quả" chiếm 2 cột', () => {
      const fixture = render(TestStatus.Finish);
      expect(row(fixture).className).toContain('@[185px]:grid-cols-3');
      const hosts = [...fixture.nativeElement.querySelectorAll('ol-button')] as HTMLElement[];
      expect(hosts[0].className).not.toContain('col-span-2');
      expect(hosts[1].className).toContain('@[185px]:col-span-2');
      // `min-w-0` cho phép ô hẹp hơn chữ bên trong — thiếu nó thì hai nút tự
      // nong cột ra và tỉ lệ 1:2 trôi mất.
      expect(hosts.every((h) => h.className.includes('min-w-0'))).toBe(true);
    });

    /**
     * MỌI nút của thẻ cao bằng nhau, kể cả so với hai trạng thái một nút
     * (quyết 2026-12-15, người dùng): cùng cỡ `base` → `h-10`.
     *
     * Đo bằng CLASS chứ không bằng pixel: jsdom không tính CSS nên
     * `getBoundingClientRect()` ở đây luôn ra 0. Chiều cao thật đo bằng
     * Playwright.
     */
    it('hai nút cùng chiều cao với nút của trạng thái khác (h-10)', () => {
      const heightClasses = (status: TestStatus) =>
        [...render(status).nativeElement.querySelectorAll('button')].map((b) =>
          [...b.classList].filter((c) => /^h-\d/.test(c)),
        );
      expect(heightClasses(TestStatus.Finish)).toEqual([['h-10'], ['h-10']]);
      expect(heightClasses(TestStatus.Todo)).toEqual([['h-10']]);
      expect(heightClasses(TestStatus.Doing)).toEqual([['h-10']]);
    });

    /**
     * Nút "Làm lại" KHÔNG có icon (quyết 2026-12-15, người dùng) — icon ăn
     * thêm ~20px bề ngang, đúng bằng phần làm ô 1/3 không đủ chỗ cho chữ.
     */
    it('nút "Làm lại" chỉ có chữ, không icon', () => {
      const fixture = render(TestStatus.Finish);
      const hosts = [...fixture.nativeElement.querySelectorAll('ol-button')] as HTMLElement[];
      expect(hosts[0].querySelector('ol-icon')).toBeNull();
      expect(hosts[0].textContent?.trim()).toBe('Làm lại');
      // Nút chính vẫn giữ icon của nó.
      expect(hosts[1].querySelector('ol-icon')).not.toBeNull();
    });

    /**
     * Đệm ngang phải bóp qua selector CÓ `.px-4` và CÓ `!`: `isolation.css`
     * của thư viện ghi `ol-button > button.px-4 { padding-left: … !important }`,
     * nên `[&>button]:px-1` thường thua im lặng — class có trong DOM mà đệm
     * vẫn 16px. Đây là chỗ dễ bị "dọn cho gọn" rồi hỏng không ai thấy.
     */
    it('đệm ngang bóp bằng selector đủ mạnh để thắng isolation.css', () => {
      const hosts = [
        ...render(TestStatus.Finish).nativeElement.querySelectorAll('ol-button'),
      ] as HTMLElement[];
      for (const h of hosts) {
        expect(h.className).toContain('[&>button.px-4]:px-1!');
      }
    });

    /**
     * Chữ "Làm lại" một mình không nói rõ làm lại CÁI GÌ khi đọc tách khỏi
     * thẻ, nên nhãn trợ năng phải mang theo tên đề.
     *
     * Đo trên thẻ <button> THẬT chứ không trên host ol-button: đặt
     * [attr.aria-label] lên host thì thuộc tính nằm ngoài nút và trình đọc
     * màn hình không lấy — bản đầu sai đúng chỗ này, ca này là chỗ bắt.
     */
    it('nhãn trợ năng nằm trên thẻ <button> thật và mang theo tên đề', () => {
      const el = render(TestStatus.Finish).nativeElement as HTMLElement;
      const button = el.querySelector('button') as HTMLButtonElement;
      expect(button.getAttribute('aria-label')).toBe(
        'Làm lại Đề kiểm tra cuối học kì 1 - THPT Chu Văn An',
      );
      // Host chỉ là lớp bọc — nhãn KHÔNG được dừng ở đó.
      expect(el.querySelector('ol-button')?.hasAttribute('aria-label')).toBe(false);
    });

    it('bấm "Làm lại" phát `retry`, KHÔNG phát `open`', () => {
      const fixture = render(TestStatus.Finish);
      const retried: TestItem[] = [];
      const opened: TestItem[] = [];
      fixture.componentInstance.retry.subscribe((t) => retried.push(t));
      fixture.componentInstance.open.subscribe((t) => opened.push(t));

      (fixture.nativeElement.querySelectorAll('button')[0] as HTMLButtonElement).click();

      expect(retried.map((t) => t.testId)).toEqual(['x']);
      expect(opened).toEqual([]);
    });

    it('bấm "Xem kết quả" phát `open`, KHÔNG phát `retry`', () => {
      const fixture = render(TestStatus.Finish);
      const retried: TestItem[] = [];
      const opened: TestItem[] = [];
      fixture.componentInstance.retry.subscribe((t) => retried.push(t));
      fixture.componentInstance.open.subscribe((t) => opened.push(t));

      (fixture.nativeElement.querySelectorAll('button')[1] as HTMLButtonElement).click();

      expect(opened.map((t) => t.testId)).toEqual(['x']);
      expect(retried).toEqual([]);
    });

    /** Hai trạng thái kia KHÔNG được mọc thêm nút "Làm lại". */
    it.each([TestStatus.Todo, TestStatus.Doing])('trạng thái %s không có nút Làm lại', (status) => {
      const el = render(status).nativeElement as HTMLElement;
      expect(el.textContent).not.toContain('Làm lại');
    });
  });
});

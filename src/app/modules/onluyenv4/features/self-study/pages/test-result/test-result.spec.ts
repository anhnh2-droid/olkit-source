import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotifyService } from '../../../../core/services/notify.service';
import { TestSessionStore } from '../../../../core/services/test-session.store';
import { TestResult } from './test-result';

const TEST_ID = 'TOANTHPT-1';

describe('TestResult', () => {
  let fixture: ComponentFixture<TestResult>;
  let el: HTMLElement;
  let router: Router;

  function setup(submitted: boolean) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestResult],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ testId: TEST_ID }) } },
        },
      ],
    });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    if (submitted) {
      const store = TestBed.inject(TestSessionStore);
      store.start(TEST_ID);
      store.answer(`${TEST_ID}~0`, '3'); // Q0 đúng (240)
      store.answer(`${TEST_ID}~1`, '0'); // Q1 sai (đúng là B)
      // Câu 1 (đúng) và câu 3 (chưa làm) được đánh dấu lúc làm bài.
      store.toggleFlag(`${TEST_ID}~0`);
      store.toggleFlag(`${TEST_ID}~2`);
      store.submit(TEST_ID);
    }
    fixture = TestBed.createComponent(TestResult);
    el = fixture.nativeElement;
    fixture.detectChanges();
  }

  afterEach(() => fixture?.destroy());

  const sidebar = () => el.querySelector('app-result-sidebar') as HTMLElement;

  const statValue = (label: string): string | null => {
    const dts = [...sidebar().querySelectorAll('dt')];
    const dt = dts.find((d) => d.textContent?.trim() === label);
    return dt?.nextElementSibling?.textContent?.trim() ?? null;
  };

  it('chưa nộp trong phiên thì báo rõ, không vẽ số liệu rỗng', () => {
    setup(false);
    expect(el.textContent).toContain('Chưa có kết quả');
    expect(el.querySelectorAll('app-question-view')).toHaveLength(0);
    expect(el.querySelectorAll('app-result-sidebar')).toHaveLength(0);
  });

  it('layout v2: top bar sáng + sidebar trái + footer navigator, 24 câu ở chế độ xem lại, không còn header navy/watermark v1', () => {
    setup(true);
    expect(el.textContent).toContain('Quay lại');
    expect(el.textContent).toContain('Đề kiểm tra cuối học kì 1 - THPT Nguyễn Khuyến');
    expect(el.querySelectorAll('app-result-sidebar')).toHaveLength(1);
    expect(el.querySelectorAll('app-question-view')).toHaveLength(24);
    expect(el.querySelectorAll('app-player-header')).toHaveLength(0);
    expect(el.querySelectorAll('app-question-navigator')).toHaveLength(1);
    expect(el.querySelectorAll('app-exam-watermark')).toHaveLength(0);
  });

  it('sidebar: điểm /10, thống kê đúng/sai/tổng, lưới 2 phần theo trạng thái', () => {
    setup(true);
    expect(sidebar().textContent).toContain('0.4');
    expect(sidebar().textContent).toContain('/ 10');
    expect(statValue('Số câu đúng')).toBe('1');
    expect(statValue('Số câu sai')).toBe('1');
    expect(statValue('Tổng số câu')).toBe('24');
    expect(statValue('Điểm số')).toBe('2/48 điểm');
    expect(statValue('Thời gian')).toBe('0 phút');
    expect(statValue('Tốc độ')).toBe('—');
    expect(statValue('Độ chính xác')).toBe('4%');
    expect(sidebar().textContent).toContain('Phần 1');
    expect(sidebar().textContent).toContain('Phần 2');
    expect(sidebar().textContent).toContain('2/44');
    expect(sidebar().textContent).toContain('0/4');
    expect(sidebar().textContent).toContain('In đề');
    const aria = [...sidebar().querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(aria).toHaveLength(24);
    expect(aria[0]).toBe('Câu 1, đúng');
    expect(aria[1]).toBe('Câu 2, sai');
    expect(aria[2]).toBe('Câu 3, chưa làm');
    expect(aria[22]).toBe('Câu 23, chưa làm');
    expect(aria[23]).toBe('Câu 24, chưa làm');
  });

  it('thẻ câu: điểm x/y từng câu, 23 khối giải đáp (câu 6 không có lời giải), 2 câu Đúng/Sai', () => {
    setup(true);
    expect(el.textContent).toContain('(Điểm số: 2/2)');
    expect(el.textContent).toContain('(Điểm số: 0/2)');
    expect((el.textContent?.match(/✦ Giải đáp/g) ?? []).length).toBe(23);
    expect(
      (el.textContent?.match(/Trong mỗi ý ở câu dưới đây, hãy chọn đúng hoặc sai\./g) ?? []).length,
    ).toBe(2);
  });

  it('bấm ô trong lưới sidebar thì cuộn tới câu đó', () => {
    setup(true);
    const scrollIntoView = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = scrollIntoView;
    const buttons = sidebar().querySelectorAll('[role="listitem"] button');
    (buttons[5] as HTMLElement).click();
    expect(scrollIntoView).toHaveBeenCalled();
  });

  it('bấm "In đề" thì toast chưa hỗ trợ in', () => {
    setup(true);
    const notify = TestBed.inject(NotifyService);
    const info = vi.spyOn(notify, 'info');
    const btn = [...sidebar().querySelectorAll('button')].find((b) =>
      b.textContent?.trim().startsWith('In đề'),
    ) as HTMLElement;
    btn.click();
    expect(info).toHaveBeenCalledWith('Chưa hỗ trợ in trong bản xem trước');
  });

  it('nút Quay lại về màn kết quả tổng quan', () => {
    setup(true);
    const btn = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Quay lại'),
    ) as HTMLButtonElement;
    btn.click();
    expect(router.navigate).toHaveBeenCalledWith([
      '/onluyenv4/self-study/tests',
      TEST_ID,
      'result',
    ]);
  });

  it('footer navigator: 6 trạng thái — đúng/sai, đang chọn (ring), đã lưu (chấm)', () => {
    setup(true);
    const nav = el.querySelector('app-question-navigator') as HTMLElement;
    const cells = [...nav.querySelectorAll('[role="listitem"] button')] as HTMLElement[];
    expect(cells).toHaveLength(24);
    expect(cells[0].getAttribute('aria-label')).toBe('Câu 1, đúng, đang chọn, đã lưu');
    expect(cells[1].getAttribute('aria-label')).toBe('Câu 2, sai');
    expect(cells[2].getAttribute('aria-label')).toBe('Câu 3, chưa làm, đã lưu');
    expect(cells[0].className).toContain('ring-2');
    expect(cells[0].className).toContain('ring-success');
    // Chấm "đã lưu" là span absolute góc trên-phải (nút cũng rounded-full + bg-*
    // nên phải lọc span.absolute mới đếm đúng chấm).
    expect(nav.querySelectorAll('span.absolute.rounded-full.bg-success').length).toBe(1);
    expect(nav.querySelectorAll('span.absolute.rounded-full').length).toBe(2);
  });
});

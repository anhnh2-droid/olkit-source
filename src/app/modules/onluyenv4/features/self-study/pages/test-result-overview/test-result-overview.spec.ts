import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TestSessionStore } from '../../../../core/services/test-session.store';
import { TestResultOverview } from './test-result-overview';

const TEST_ID = 'TOANTHPT-1';
const ONE_SECTION_TEST_ID = 'TOANTHPT-2';

describe('TestResultOverview', () => {
  let fixture: ComponentFixture<TestResultOverview>;
  let cmp: TestResultOverview;
  let router: Router;
  let el: HTMLElement;

  function setup(submitted = false, testId = TEST_ID): void {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestResultOverview],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ testId }) } },
        },
      ],
    });
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    // Nộp TRƯỚC khi tạo component: màn tổng quan đọc snapshot trong constructor.
    // Nộp ngay sau khi bắt đầu nên thời gian làm bài = 0 phút.
    if (submitted) {
      const store = TestBed.inject(TestSessionStore);
      store.start(testId);
      store.answer(`${testId}~0`, '3'); // Q0 đúng
      store.answer(`${testId}~1`, '0'); // Q1 sai
      store.toggleFlag(`${testId}~2`); // Q2 đã lưu lúc làm bài
      store.submit(testId);
    }
    fixture = TestBed.createComponent(TestResultOverview);
    cmp = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  }

  afterEach(() => fixture?.destroy());

  it('đề 2 phần: đủ 4 chip + bảng theo phần, số liệu tính từ data thật', () => {
    setup(true);
    expect(el.textContent).toContain('Hoàn thành bài kiểm tra');
    expect(el.textContent).toContain('Đề kiểm tra cuối học kì 1');
    expect(el.textContent).toContain('/ 10');
    expect(el.textContent).toContain('0.4');
    const values = [...el.querySelectorAll('.grid .text-2xl.font-bold')].map((n) =>
      n.textContent?.trim(),
    );
    expect(values).toEqual(['1', '1', '22', '0 phút']);
    // Hàng là <ol-table-row> (host display: table-row), không phải <tr>.
    const rows = [...el.querySelectorAll('tbody ol-table-row')];
    expect(rows).toHaveLength(2);
    const cells = (r: Element): string[] =>
      [...r.querySelectorAll('td')].map((c) => c.textContent?.trim() ?? '');
    expect(cells(rows[0])).toEqual(['Phần 1', '', '2', '1', '1', '20']);
    expect(cells(rows[1])).toEqual(['Phần 2', '', '0', '0', '0', '2']);
  });

  it('đề 1 phần: không có bảng kết quả theo phần', () => {
    setup(true, ONE_SECTION_TEST_ID);
    expect(el.textContent).toContain('Hoàn thành bài kiểm tra');
    expect(el.textContent).toContain('1.0');
    expect(el.querySelector('ol-table')).toBeNull();
    expect(el.textContent).not.toContain('Kết quả theo từng phần');
  });

  it('chưa nộp trong phiên: báo rõ "Chưa có kết quả"', () => {
    setup(false);
    expect(el.textContent).toContain('Chưa có kết quả');
  });

  it('bấm "Xem chi tiết" sang màn chi tiết', () => {
    setup(true);
    const btn = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Xem chi tiết'),
    ) as HTMLButtonElement;
    btn.click();
    expect(router.navigate).toHaveBeenCalledWith([
      '/onluyenv4/self-study/tests',
      TEST_ID,
      'result',
      'detail',
    ]);
  });

  it('bấm "Làm lại" mở modal hướng dẫn, bấm "Bắt đầu" vào lại màn làm bài', () => {
    setup(true);
    const redo = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Làm lại'),
    ) as HTMLButtonElement;
    redo.click();
    fixture.detectChanges();
    expect(cmp.guideOpen()).toBe(true);
    expect(el.textContent).toContain('Bắt đầu');
    const start = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.trim() === 'Bắt đầu',
    ) as HTMLButtonElement;
    start.click();
    expect(router.navigate).toHaveBeenCalledWith([
      '/onluyenv4/self-study/tests',
      TEST_ID,
      'attempt',
    ]);
  });

  it('bấm "Thoát" về danh sách đề', () => {
    setup(true);
    const exit = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Thoát'),
    ) as HTMLButtonElement;
    exit.click();
    expect(router.navigate).toHaveBeenCalledWith(['/onluyenv4/self-study/tests']);
  });
});

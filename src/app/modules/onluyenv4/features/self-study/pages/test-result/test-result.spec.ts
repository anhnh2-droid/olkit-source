import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
      store.submit(TEST_ID);
    }
    fixture = TestBed.createComponent(TestResult);
    el = fixture.nativeElement;
    fixture.detectChanges();
  }

  afterEach(() => fixture?.destroy());

  it('chưa nộp trong phiên thì báo rõ, không vẽ số liệu rỗng', () => {
    setup(false);
    expect(el.textContent).toContain('Chưa có kết quả');
    expect(el.querySelectorAll('app-question-view')).toHaveLength(0);
  });

  it('đối chứng dương: tóm tắt điểm, header điểm, 22 câu ở chế độ xem lại', () => {
    setup(true);
    expect(el.textContent).toContain('Kết quả bài kiểm tra');
    expect(el.textContent).toContain('1/22 câu đúng · 2/44 điểm');
    expect(el.querySelector('app-player-header')?.textContent).toContain('2/44 điểm');
    expect(el.querySelectorAll('app-question-view')).toHaveLength(22);
    expect(el.textContent).toContain('Lời giải');
  });

  it('nhãn từng câu: 1 đúng, 1 sai, 20 chưa làm', () => {
    setup(true);
    const badges = [...el.querySelectorAll('ol-badge')].map((b) => b.textContent?.trim());
    expect(badges.filter((t) => t === 'Đúng')).toHaveLength(1);
    expect(badges.filter((t) => t === 'Sai')).toHaveLength(1);
    expect(badges.filter((t) => t === 'Chưa làm')).toHaveLength(20);
  });

  it('footer tô theo trạng thái từng câu', () => {
    setup(true);
    const aria = [...el.querySelectorAll('app-question-navigator [role="listitem"] button')].map(
      (b) => b.getAttribute('aria-label'),
    );
    expect(aria).toHaveLength(22);
    expect(aria[0]).toBe('Câu 1, đúng');
    expect(aria[1]).toBe('Câu 2, sai');
    expect(aria[2]).toBe('Câu 3, chưa làm');
  });

  it('nút về danh sách đề trong header', () => {
    setup(true);
    const btn = [...el.querySelectorAll('app-player-header button')].find((b) =>
      b.textContent?.includes('Danh sách đề'),
    ) as HTMLButtonElement;
    btn.click();
    expect(router.navigate).toHaveBeenCalledWith(['/onluyenv4/self-study/tests']);
  });
});

import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  type ReviewCell,
  type SidebarQuestion,
  StepStatus,
} from '../../../../shared/models/test.types';
import { QuestionNavigator } from './question-navigator';

const q = (
  index: number,
  status: StepStatus,
  sectionId = 's1',
  sectionName = 'Phần 1',
): SidebarQuestion => ({
  index,
  stepId: `t~${index}`,
  status,
  sectionId,
  sectionName,
});

const r = (
  stepId: string,
  status: ReviewCell['status'],
  sectionId = 's1',
  sectionName = 'Phần 1',
  saved = false,
): ReviewCell => ({ stepId, status, sectionId, sectionName, saved });

/** Class chính xác (không nhầm `hover:bg-brand` của bản outline). */
const hasClass = (el: Element, name: string) => el.className.split(/\s+/).includes(name);

describe('QuestionNavigator', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [QuestionNavigator],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(
    questions: SidebarQuestion[],
    opts: { mode?: 'attempt' | 'review'; review?: ReviewCell[]; currentStepId?: string } = {},
  ) {
    const fixture = TestBed.createComponent(QuestionNavigator);
    fixture.componentRef.setInput('questions', questions);
    if (opts.mode !== undefined) fixture.componentRef.setInput('mode', opts.mode);
    if (opts.review !== undefined) fixture.componentRef.setInput('review', opts.review);
    if (opts.currentStepId !== undefined)
      fixture.componentRef.setInput('currentStepId', opts.currentStepId);
    fixture.detectChanges();
    return fixture;
  }

  const sectionLabels = (el: HTMLElement): string[] =>
    [...el.querySelectorAll('button[aria-label^="Tới "]')].map((b) => b.textContent?.trim() ?? '');

  const questions = [
    q(0, StepStatus.Todo),
    q(1, StepStatus.Doing),
    q(2, StepStatus.ReviewLater),
    q(3, StepStatus.DoingAndReviewLater),
  ];

  it('đối chứng dương: mỗi câu một nút tròn đánh số từ 1, dải cố định dưới cùng', () => {
    const el: HTMLElement = render(questions).nativeElement;
    const labels = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.textContent?.trim(),
    );
    expect(labels).toEqual(['1', '2', '3', '4']);
    expect(el.className).toContain('fixed');
  });

  it('nhãn trợ năng nói rõ trạng thái từng ô', () => {
    const el: HTMLElement = render(questions).nativeElement;
    const aria = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(aria[0]).toBe('Câu 1, chưa làm');
    expect(aria[3]).toBe('Câu 4, đã làm, đánh dấu');
  });

  it('pill đã làm: nền đặc brand-700 (Stitch Q5a), không còn viền outline', () => {
    const el: HTMLElement = render(questions).nativeElement;
    const buttons = [...el.querySelectorAll('[role="listitem"] button')] as HTMLElement[];
    // Câu 2 đã làm → nút trong có class bg-brand (đặc), chữ trắng.
    expect(hasClass(buttons[1], 'bg-brand')).toBe(true);
    expect(hasClass(buttons[1], 'text-white')).toBe(true);
    expect(hasClass(buttons[1], 'border-brand')).toBe(false);
    // Câu 1 chưa làm → nền trắng (light).
    expect(hasClass(buttons[0], 'bg-neutral-tertiary')).toBe(true);
  });

  it('pill đã đánh dấu: chấm vàng 10px ở góc, không tô cả pill (Stitch Q5b)', () => {
    const el: HTMLElement = render(questions).nativeElement;
    const dots = [...el.querySelectorAll('span[aria-hidden="true"].rounded-full')];
    // Câu 3 (chưa làm + đánh dấu) và câu 4 (đã làm + đánh dấu).
    expect(dots).toHaveLength(2);
    for (const dot of dots) {
      expect(hasClass(dot, 'bg-warning')).toBe(true);
      expect(hasClass(dot, 'size-2.5')).toBe(true);
    }
    // Câu 4 vẫn nền đặc brand (không phải nền warning).
    const buttons = [...el.querySelectorAll('[role="listitem"] button')] as HTMLElement[];
    expect(hasClass(buttons[3], 'bg-brand')).toBe(true);
  });

  it('câu đang xem ở chế độ làm bài: vòng ring-2 brand (Stitch Q5c)', () => {
    const el: HTMLElement = render(questions, { currentStepId: 't~1' }).nativeElement;
    const hosts = [...el.querySelectorAll('[role="listitem"]')];
    expect(hosts[1].className).toContain('ring-2');
    expect(hosts[1].className).toContain('ring-brand');
    expect(hosts[0].className).not.toContain('ring-2');
    const aria = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(aria[1]).toBe('Câu 2, đã làm, đang xem');
  });

  it('bấm ô phát stepId', () => {
    const fixture = render(questions);
    let picked = '';
    fixture.componentInstance.select.subscribe((id) => (picked = id));
    (
      fixture.nativeElement.querySelectorAll('[role="listitem"] button')[1] as HTMLButtonElement
    ).click();
    expect(picked).toBe('t~1');
  });

  it('màn kết quả: vòng tròn tô theo đúng/sai/chưa làm', () => {
    const review: ReviewCell[] = [r('t~0', 'correct'), r('t~1', 'wrong'), r('t~2', 'unanswered')];
    const el: HTMLElement = render([], { mode: 'review', review }).nativeElement;
    const aria = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(aria).toEqual(['Câu 1, đúng', 'Câu 2, sai', 'Câu 3, chưa làm']);
  });

  it('nhiều phần: liệt kê 1 hàng — nhãn phần + vòng tròn của phần đó', () => {
    const multi = [
      q(0, StepStatus.Todo),
      q(1, StepStatus.Doing),
      q(2, StepStatus.Todo, 's2', 'Phần 2'),
    ];
    const el: HTMLElement = render(multi).nativeElement;
    expect(sectionLabels(el)).toEqual(['Phần 1', 'Phần 2']);
    const labels = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.textContent?.trim(),
    );
    expect(labels).toEqual(['1', '2', '3']);
  });

  it('nhãn phần xanh nhạt giống nhãn phần trong nội dung (fidelity 2026-11-23)', () => {
    const multi = [
      q(0, StepStatus.Todo),
      q(1, StepStatus.Doing),
      q(2, StepStatus.Todo, 's2', 'Phần 2'),
    ];
    const fixture = render(multi);
    const el = fixture.nativeElement as HTMLElement;
    // Dải thu gọn: nhãn phần là button "Tới Phần N".
    const stripLabel = el.querySelector('button[aria-label="Tới Phần 1"]') as HTMLElement;
    expect(hasClass(stripLabel, 'bg-brand-soft')).toBe(true);
    expect(hasClass(stripLabel, 'text-fg-brand-strong')).toBe(true);
    expect(hasClass(stripLabel, 'bg-neutral-tertiary')).toBe(false);
    // Sheet "Mở rộng": nhãn phần là span trong hàng của phần.
    const expand = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Mở rộng'),
    ) as HTMLButtonElement;
    expand.click();
    fixture.detectChanges();
    const sheet = el.querySelector('[aria-label="Danh sách câu hỏi theo phần"]') as HTMLElement;
    const sheetLabel = [...sheet.querySelectorAll('span')].find(
      (s) => s.textContent?.trim() === 'Phần 1',
    ) as HTMLElement;
    expect(hasClass(sheetLabel, 'bg-brand-soft')).toBe(true);
    expect(hasClass(sheetLabel, 'text-fg-brand-strong')).toBe(true);
    expect(hasClass(sheetLabel, 'bg-neutral-tertiary')).toBe(false);
  });

  it('một phần thì không hiện nhãn phần', () => {
    const el: HTMLElement = render(questions).nativeElement;
    expect(sectionLabels(el)).toEqual([]);
  });

  it('sheet "Mở rộng" ở đề 1 phần thì không hiện nhãn phần (fix 2026-11-27)', () => {
    const fixture = render(questions);
    const el = fixture.nativeElement as HTMLElement;
    const expand = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Mở rộng'),
    ) as HTMLButtonElement;
    expand.click();
    fixture.detectChanges();
    const sheet = el.querySelector('[aria-label="Danh sách câu hỏi theo phần"]') as HTMLElement;
    expect(sheet.textContent).not.toContain('Phần');
    expect(
      [...sheet.querySelectorAll('span')].some((s) => s.textContent?.trim() === 'Phần 1'),
    ).toBe(false);
  });

  it('bấm nhãn phần thì tới câu đầu phần đó', () => {
    const multi = [
      q(0, StepStatus.Todo),
      q(1, StepStatus.Doing),
      q(2, StepStatus.Todo, 's2', 'Phần 2'),
    ];
    const fixture = render(multi);
    let picked = '';
    fixture.componentInstance.select.subscribe((id) => (picked = id));
    (
      fixture.nativeElement.querySelector('button[aria-label="Tới Phần 2"]') as HTMLButtonElement
    ).click();
    expect(picked).toBe('t~2');
  });

  it('pill tròn thật 32×32 — h-8 ép thắng h-9 nội bộ của ol-button (exam-check 2026-11-25)', () => {
    const el: HTMLElement = render(questions).nativeElement;
    const hosts = [...el.querySelectorAll('[role="listitem"]')];
    expect(hosts).toHaveLength(4);
    for (const h of hosts) {
      // `!` (important) trên h-8 bắt chiều cao 32px thắng h-9 (36px) của
      // size sm; jsdom không tính cascade nên chỉ assert class, số đo thật
      // 32×32 + tâm dọc nút "Mở rộng" = tâm dọc dải kiểm ở browser thật.
      expect(h.className).toContain('[&>button]:h-8!');
      expect(h.className).toContain('[&>button]:w-8');
    }
  });

  it('màn kết quả: 6 trạng thái — đúng/sai, đang chọn (ring-2), đã lưu (chấm)', () => {
    const review: ReviewCell[] = [
      r('t~0', 'correct'),
      r('t~1', 'wrong'),
      r('t~2', 'correct', 's1', 'Phần 1', true),
      r('t~3', 'wrong', 's1', 'Phần 1', true),
    ];
    const el: HTMLElement = render([], {
      mode: 'review',
      review,
      currentStepId: 't~1',
    }).nativeElement;
    const aria = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(aria).toEqual([
      'Câu 1, đúng',
      'Câu 2, sai, đang chọn',
      'Câu 3, đúng, đã lưu',
      'Câu 4, sai, đã lưu',
    ]);
    // Ô đang chọn có vòng ring-2 (màu theo trạng thái), ô đã lưu có chấm.
    const hosts = [...el.querySelectorAll('[role="listitem"]')];
    expect(hosts[1].className).toContain('ring-2');
    expect(hosts[1].className).toContain('ring-danger');
    expect(hosts[0].className).not.toContain('ring-2');
    const dots = el.querySelectorAll('span[aria-hidden="true"].rounded-full');
    expect(dots).toHaveLength(2);
  });

  it('nút cuộn hai đầu + nút "Mở rộng" mở sheet lưới theo phần (Stitch Q5d)', () => {
    const fixture = render(questions);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('button[aria-label="Cuộn danh sách câu sang trái"]')).toBeTruthy();
    expect(el.querySelector('button[aria-label="Cuộn danh sách câu sang phải"]')).toBeTruthy();
    const expand = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Mở rộng'),
    ) as HTMLButtonElement;
    expect(expand).toBeTruthy();
    expect(el.querySelector('[aria-label="Danh sách câu hỏi theo phần"]')).toBeNull();

    expand.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Thu gọn');
    const sheet = el.querySelector('[aria-label="Danh sách câu hỏi theo phần"]') as HTMLElement;
    expect(sheet).toBeTruthy();
    expect(sheet.className).toContain('max-h-[368px]');
    // Sheet chỉ có 1 hàng (1 phần), đủ 4 ô; dải thu gọn đã ẩn.
    expect(el.querySelector('[aria-label="Danh sách câu hỏi"]')).toBeNull();
    const labels = [...sheet.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.textContent?.trim(),
    );
    expect(labels).toEqual(['1', '2', '3', '4']);

    // Bấm ô trong sheet cũng phát stepId, bấm "Thu gọn" thì về dải thu gọn.
    let picked = '';
    fixture.componentInstance.select.subscribe((id) => (picked = id));
    (sheet.querySelectorAll('[role="listitem"] button')[2] as HTMLButtonElement).click();
    expect(picked).toBe('t~2');
    const collapse = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Thu gọn'),
    ) as HTMLButtonElement;
    collapse.click();
    fixture.detectChanges();
    expect(el.querySelector('[aria-label="Danh sách câu hỏi theo phần"]')).toBeNull();
    expect(el.querySelector('[aria-label="Danh sách câu hỏi"]')).toBeTruthy();
  });
});

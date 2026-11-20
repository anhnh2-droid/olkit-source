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
    const multi = [q(0, StepStatus.Todo), q(1, StepStatus.Doing), q(2, StepStatus.Todo, 's2', 'Phần 2')];
    const el: HTMLElement = render(multi).nativeElement;
    expect(sectionLabels(el)).toEqual(['Phần 1', 'Phần 2']);
    const labels = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.textContent?.trim(),
    );
    expect(labels).toEqual(['1', '2', '3']);
  });

  it('một phần thì không hiện nhãn phần', () => {
    const el: HTMLElement = render(questions).nativeElement;
    expect(sectionLabels(el)).toEqual([]);
  });

  it('bấm nhãn phần thì tới câu đầu phần đó', () => {
    const multi = [q(0, StepStatus.Todo), q(1, StepStatus.Doing), q(2, StepStatus.Todo, 's2', 'Phần 2')];
    const fixture = render(multi);
    let picked = '';
    fixture.componentInstance.select.subscribe((id) => (picked = id));
    (
      fixture.nativeElement.querySelector('button[aria-label="Tới Phần 2"]') as HTMLButtonElement
    ).click();
    expect(picked).toBe('t~2');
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
});

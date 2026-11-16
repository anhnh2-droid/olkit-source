import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  type ReviewCell,
  type SidebarQuestion,
  StepStatus,
} from '../../../../shared/models/test.types';
import { QuestionNavigator } from './question-navigator';

const q = (index: number, status: StepStatus): SidebarQuestion => ({
  index,
  stepId: `t~${index}`,
  status,
});

describe('QuestionNavigator', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [QuestionNavigator],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(
    questions: SidebarQuestion[],
    opts: { mode?: 'attempt' | 'review'; review?: ReviewCell[] } = {},
  ) {
    const fixture = TestBed.createComponent(QuestionNavigator);
    fixture.componentRef.setInput('questions', questions);
    if (opts.mode !== undefined) fixture.componentRef.setInput('mode', opts.mode);
    if (opts.review !== undefined) fixture.componentRef.setInput('review', opts.review);
    fixture.detectChanges();
    return fixture;
  }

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
    const review: ReviewCell[] = [
      { stepId: 't~0', status: 'correct' },
      { stepId: 't~1', status: 'wrong' },
      { stepId: 't~2', status: 'unanswered' },
    ];
    const el: HTMLElement = render([], { mode: 'review', review }).nativeElement;
    const aria = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(aria).toEqual(['Câu 1, đúng', 'Câu 2, sai', 'Câu 3, chưa làm']);
  });
});

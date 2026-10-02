import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { SidebarQuestion, StepStatus } from '../../../../common/models/test.types';
import { QuestionNavigatorComponent } from './question-navigator.component';

const q = (index: number, status: StepStatus): SidebarQuestion => ({
  index,
  stepId: `t~${index}`,
  status,
});

describe('QuestionNavigatorComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [QuestionNavigatorComponent],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(questions: SidebarQuestion[], current = '', layout: 'panel' | 'strip' = 'panel') {
    const fixture = TestBed.createComponent(QuestionNavigatorComponent);
    fixture.componentRef.setInput('questions', questions);
    fixture.componentRef.setInput('currentStepId', current);
    fixture.componentRef.setInput('layout', layout);
    fixture.detectChanges();
    return fixture;
  }

  const questions = [
    q(0, StepStatus.Todo),
    q(1, StepStatus.Doing),
    q(2, StepStatus.ReviewLater),
    q(3, StepStatus.DoingAndReviewLater),
  ];

  it('đối chứng dương: mỗi câu một nút đánh số từ 1', () => {
    const el: HTMLElement = render(questions).nativeElement;
    const labels = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.textContent?.trim(),
    );
    expect(labels).toEqual(['1', '2', '3', '4']);
  });

  it('thống kê đếm đúng: đã làm gồm cả câu vừa làm vừa đánh dấu', () => {
    const text = render(questions).nativeElement.textContent as string;
    expect(text).toMatch(/Câu đã làm\s*2/);
    expect(text).toMatch(/Câu chưa làm\s*2/);
    expect(text).toMatch(/Câu đánh dấu\s*2/);
  });

  it('nhãn trợ năng nói rõ trạng thái từng ô', () => {
    const el: HTMLElement = render(questions).nativeElement;
    const aria = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(aria[0]).toBe('Câu 1, chưa làm');
    expect(aria[3]).toBe('Câu 4, đã làm, đánh dấu');
  });

  it('đúng một ô mang aria-current là câu đang xem', () => {
    const el: HTMLElement = render(questions, 't~2').nativeElement;
    const current = el.querySelectorAll('[aria-current="step"]');
    expect(current).toHaveLength(1);
    expect(current[0].textContent?.trim()).toBe('3');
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

  it('dạng dải không có nút Nộp và thẻ Thống kê', () => {
    const text = render(questions, '', 'strip').nativeElement.textContent as string;
    expect(text).not.toContain('Thống kê');
    expect(text).not.toContain('Nộp bài');
    expect(text).toMatch(/2\/4\s*câu đã làm/);
  });
});

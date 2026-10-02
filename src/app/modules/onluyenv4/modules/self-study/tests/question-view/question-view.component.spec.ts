import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AnswerType, QuestionDetail } from '../../../../common/models/test.types';
import { QuestionViewComponent } from './question-view.component';

const detail = (over: Partial<QuestionDetail> = {}): QuestionDetail => ({
  stepId: 't~0',
  stepNextId: 't~1',
  stepIndex: 0,
  totalStep: 22,
  numberQuestion: 13531556,
  question: 'Cho u<sub>1</sub> = −5',
  typeAnswer: AnswerType.SingleChoice,
  options: ['270', '480', '525/2', '240'].map((content, i) => ({ id: `${i}`, content })),
  userOptionId: [],
  startTimeByTest: 0,
  endTimeByTest: 0,
  serverTime: 0,
  ...over,
});

describe('QuestionViewComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [QuestionViewComponent],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(q: QuestionDetail, selected = '') {
    const fixture = TestBed.createComponent(QuestionViewComponent);
    fixture.componentRef.setInput('question', q);
    fixture.componentRef.setInput('selectedId', selected);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: số câu, mã câu, bốn đáp án A–D', () => {
    const el: HTMLElement = render(detail()).nativeElement;
    expect(el.textContent).toContain('Câu: 1');
    expect(el.textContent).toContain('#13531556');
    expect(el.querySelectorAll('input[type="radio"], input[type="checkbox"]')).toHaveLength(4);
  });

  it('đề là HTML — chỉ số dưới vẽ thành thẻ sub, không hiện chữ "<sub>"', () => {
    const el: HTMLElement = render(detail()).nativeElement;
    expect(el.querySelector('sub')?.textContent).toBe('1');
    expect(el.textContent).not.toContain('<sub>');
  });

  it('bấm một đáp án phát id của nó', () => {
    const fixture = render(detail());
    let chosen = '';
    fixture.componentInstance.choose.subscribe((id) => (chosen = id));
    const cards = fixture.nativeElement.querySelectorAll('ol-checkbox-radio-form > div');
    (cards[2] as HTMLElement).click();
    expect(chosen).toBe('2');
  });

  it('câu đầu khoá "Câu trước", câu cuối khoá "Câu tiếp"', () => {
    const first: HTMLElement = render(detail()).nativeElement;
    const btn = (el: HTMLElement, label: string) =>
      [...el.querySelectorAll('button')].find((b) =>
        b.textContent?.includes(label),
      ) as HTMLButtonElement;
    expect(btn(first, 'Câu trước').disabled).toBe(true);
    const last: HTMLElement = render(
      detail({ stepIndex: 21, stepId: 't~21', stepNextId: 't~21' }),
    ).nativeElement;
    expect(btn(last, 'Câu tiếp').disabled).toBe(true);
  });

  it('dạng câu chưa hỗ trợ thì báo rõ, không vẽ đáp án', () => {
    const el: HTMLElement = render(detail({ typeAnswer: AnswerType.TrueFalse })).nativeElement;
    expect(el.textContent).toContain('Dạng câu này chưa hỗ trợ trên web');
    expect(el.querySelectorAll('ol-checkbox-radio-form')).toHaveLength(0);
  });
});

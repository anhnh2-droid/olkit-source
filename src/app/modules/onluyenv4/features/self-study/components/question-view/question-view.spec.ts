import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AnswerType, QuestionDetail } from '../../../../shared/models/test.types';
import { QuestionView } from './question-view';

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
  points: 2,
  startTimeByTest: 0,
  endTimeByTest: 0,
  serverTime: 0,
  ...over,
});

describe('QuestionView', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [QuestionView],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(q: QuestionDetail, selected = '', mode: 'answer' | 'review' = 'answer') {
    const fixture = TestBed.createComponent(QuestionView);
    fixture.componentRef.setInput('question', q);
    fixture.componentRef.setInput('selectedId', selected);
    fixture.componentRef.setInput('mode', mode);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: số câu + điểm, mã câu, bốn đáp án radio trần A–D', () => {
    const el: HTMLElement = render(detail()).nativeElement;
    expect(el.textContent).toContain('Câu 1');
    expect(el.textContent).toContain('(2 điểm)');
    expect(el.textContent).toContain('#13531556');
    expect(el.querySelectorAll('input[type="radio"]')).toHaveLength(4);
    expect(el.querySelectorAll('ol-checkbox-radio-form').length).toBe(4);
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

  it('dạng câu chưa hỗ trợ thì báo rõ, không vẽ đáp án', () => {
    const el: HTMLElement = render(detail({ typeAnswer: AnswerType.TrueFalse })).nativeElement;
    expect(el.textContent).toContain('Dạng câu này chưa hỗ trợ trên web');
    expect(el.querySelectorAll('ol-checkbox-radio-form')).toHaveLength(0);
  });

  it('màn kết quả: chọn đúng thì nhãn Đúng + đáp án đúng tô xanh + lời giải', () => {
    const q = detail({ correctOptionId: '3', explanation: 'S₁₅ = 240.' });
    const el: HTMLElement = render(q, '3', 'review').nativeElement;
    expect(el.textContent).toContain('Đúng');
    expect(el.textContent).toContain('Đáp án đúng');
    expect(el.textContent).toContain('Lời giải');
    expect(el.textContent).toContain('S₁₅ = 240.');
    expect(el.textContent).not.toContain('Bạn đã chọn');
    expect(el.querySelectorAll('ol-checkbox-radio-form')[3].closest('div')?.className).toContain(
      'bg-success-soft',
    );
  });

  it('màn kết quả: chọn sai thì nhãn Sai + đáp án đã chọn tô đỏ, đáp án đúng vẫn xanh', () => {
    const q = detail({ correctOptionId: '3', explanation: 'S₁₅ = 240.' });
    const el: HTMLElement = render(q, '1', 'review').nativeElement;
    expect(el.textContent).toContain('Sai');
    expect(el.textContent).toContain('Bạn đã chọn');
    const rows = el.querySelectorAll('ol-checkbox-radio-form');
    expect(rows[1].closest('div')?.className).toContain('bg-danger-soft');
    expect(rows[3].closest('div')?.className).toContain('bg-success-soft');
  });

  it('màn kết quả: chưa làm thì nhãn Chưa làm, không tô đáp án nào', () => {
    const q = detail({ correctOptionId: '3', explanation: 'S₁₅ = 240.' });
    const el: HTMLElement = render(q, '', 'review').nativeElement;
    expect(el.textContent).toContain('Chưa làm');
    // Đáp án đúng vẫn tô xanh để học lại (optionStatus() luôn trả 'correct'
    // cho đáp án đúng ở chế độ review); chỉ không có ô nào tô đỏ vì chưa chọn.
    expect(el.textContent).toContain('Đáp án đúng');
    expect(el.textContent).toContain('Lời giải');
    const rows = el.querySelectorAll('ol-checkbox-radio-form');
    expect(rows[3].closest('div')?.className).toContain('bg-success-soft');
    expect(el.querySelector('.bg-danger-soft')).toBeNull();
  });

  it('màn kết quả: đáp án khoá, bấm không phát choose', () => {
    const fixture = render(detail({ correctOptionId: '3' }), '3', 'review');
    let chosen = '';
    fixture.componentInstance.choose.subscribe((id) => (chosen = id));
    const cards = fixture.nativeElement.querySelectorAll('ol-checkbox-radio-form > div');
    (cards[0] as HTMLElement).click();
    expect(chosen).toBe('');
  });
});

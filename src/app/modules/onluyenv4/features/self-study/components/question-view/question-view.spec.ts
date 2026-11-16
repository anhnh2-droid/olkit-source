import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  AnswerType,
  type QuestionDetail,
  type TrueFalseStatement,
} from '../../../../shared/models/test.types';
import { QuestionView } from './question-view';

const detail = (over: Partial<QuestionDetail> = {}): QuestionDetail => ({
  stepId: 't~0',
  stepNextId: 't~1',
  stepIndex: 0,
  totalStep: 24,
  numberQuestion: 13531556,
  sectionId: 's1',
  sectionName: 'Phần 1',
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

const tfStatements = (
  answers: (boolean | null)[],
): TrueFalseStatement[] => [
  { id: 'a', content: 'Hàm số đồng biến trên (1; +∞).', correct: true, userAnswer: answers[0] ?? null },
  { id: 'b', content: 'Hàm số đạt cực đại tại x = 1.', correct: false, userAnswer: answers[1] ?? null },
  { id: 'c', content: 'Đồ thị có đúng 2 điểm chung với trục hoành.', correct: true, userAnswer: answers[2] ?? null },
  { id: 'd', content: 'Giá trị cực tiểu bằng 0.', correct: true, userAnswer: answers[3] ?? null },
];

const tfDetail = (
  answers: (boolean | null)[] = [null, null, null, null],
  over: Partial<QuestionDetail> = {},
): QuestionDetail =>
  detail({
    stepId: 't~22',
    stepIndex: 22,
    numberQuestion: 13531578,
    question: 'Cho hàm số y = x<sup>3</sup> − 3x + 2.',
    typeAnswer: AnswerType.TrueFalse,
    options: [],
    statements: tfStatements(answers),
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

  it('dạng câu chưa hỗ trợ (tự luận) thì báo rõ, không vẽ đáp án', () => {
    const el: HTMLElement = render(detail({ typeAnswer: AnswerType.Essay })).nativeElement;
    expect(el.textContent).toContain('Dạng câu này chưa hỗ trợ trên web');
    expect(el.querySelectorAll('ol-checkbox-radio-form')).toHaveLength(0);
    expect(el.querySelectorAll('ol-segmented')).toHaveLength(0);
  });

  it('màn kết quả: chọn đúng thì icon ✓ + (Điểm số: 2/2) + đáp án đúng tô xanh + giải đáp', () => {
    const q = detail({ correctOptionId: '3', explanation: 'S₁₅ = 240.', earnedPoints: 2 });
    const el: HTMLElement = render(q, '3', 'review').nativeElement;
    expect(el.textContent).toContain('Câu này đúng');
    expect(el.textContent).toContain('✓');
    expect(el.textContent).toContain('(Điểm số: 2/2)');
    expect(el.textContent).toContain('Hãy chọn đáp án đúng');
    expect(el.textContent).toContain('Đáp án đúng');
    expect(el.textContent).toContain('✦ Giải đáp');
    expect(el.textContent).toContain('S₁₅ = 240.');
    expect(el.textContent).not.toContain('Bạn đã chọn');
    expect(el.querySelectorAll('ol-checkbox-radio-form')[3].closest('div')?.className).toContain(
      'bg-success-soft',
    );
  });

  it('màn kết quả: chọn sai thì icon ✗ + (Điểm số: 0/2) + đáp án đã chọn tô đỏ, đáp án đúng vẫn xanh', () => {
    const q = detail({ correctOptionId: '3', explanation: 'S₁₅ = 240.', earnedPoints: 0 });
    const el: HTMLElement = render(q, '1', 'review').nativeElement;
    expect(el.textContent).toContain('Câu này sai');
    expect(el.textContent).toContain('✗');
    expect(el.textContent).toContain('(Điểm số: 0/2)');
    expect(el.textContent).toContain('Bạn đã chọn');
    const rows = el.querySelectorAll('ol-checkbox-radio-form');
    expect(rows[1].closest('div')?.className).toContain('bg-danger-soft');
    expect(rows[3].closest('div')?.className).toContain('bg-success-soft');
  });

  it('màn kết quả: chưa làm thì icon ○ + (Điểm số: 0/2), đáp án đúng vẫn tô xanh để học lại', () => {
    const q = detail({ correctOptionId: '3', explanation: 'S₁₅ = 240.', earnedPoints: 0 });
    const el: HTMLElement = render(q, '', 'review').nativeElement;
    expect(el.textContent).toContain('Câu này chưa làm');
    expect(el.textContent).toContain('○');
    expect(el.textContent).toContain('(Điểm số: 0/2)');
    // Đáp án đúng vẫn tô xanh để học lại (optionStatus() luôn trả 'correct'
    // cho đáp án đúng ở chế độ review); chỉ không có ô nào tô đỏ vì chưa chọn.
    expect(el.textContent).toContain('Đáp án đúng');
    expect(el.textContent).toContain('✦ Giải đáp');
    const rows = el.querySelectorAll('ol-checkbox-radio-form');
    expect(rows[3].closest('div')?.className).toContain('bg-success-soft');
    expect(el.querySelector('.bg-danger-soft')).toBeNull();
  });

  it('màn kết quả: không có lời giải thì không hiện khối giải đáp', () => {
    const q = detail({ correctOptionId: '3', earnedPoints: 2 });
    const el: HTMLElement = render(q, '3', 'review').nativeElement;
    expect(el.textContent).not.toContain('Giải đáp');
  });

  it('màn kết quả: tiêu đề có khoảng trắng giữa mã câu và (Điểm số: …) — h2 flex + gap', () => {
    const q = detail({ correctOptionId: '3', explanation: 'S₁₅ = 240.', earnedPoints: 2 });
    const el: HTMLElement = render(q, '3', 'review').nativeElement;
    const h2 = el.querySelector('h2') as HTMLElement;
    expect(h2.className).toContain('flex');
    expect(h2.className).toContain('gap-x-2');
    expect(h2.textContent).toContain('#13531556');
    expect(h2.textContent).toContain('(Điểm số: 2/2)');
  });

  it('làm bài: tiêu đề có khoảng trắng giữa "Câu 1 |" và (2 điểm) — h2 flex + gap', () => {
    const el: HTMLElement = render(detail()).nativeElement;
    const h2 = el.querySelector('h2') as HTMLElement;
    expect(h2.className).toContain('flex');
    expect(h2.className).toContain('gap-x-2');
  });

  it('màn kết quả: màu (Điểm số: x/y) theo trạng thái — đủ điểm xanh, 0 điểm đỏ, đúng một phần chữ thường', () => {
    const full = render(detail({ correctOptionId: '3', earnedPoints: 2 }), '3', 'review')
      .nativeElement as HTMLElement;
    const fullSpan = [...full.querySelectorAll('h2 span')].pop() as HTMLElement;
    expect(fullSpan.className).toContain('text-fg-success');
    expect(fullSpan.className).not.toContain('text-fg-danger');

    const zero = render(detail({ correctOptionId: '3', earnedPoints: 0 }), '1', 'review')
      .nativeElement as HTMLElement;
    const zeroSpan = [...zero.querySelectorAll('h2 span')].pop() as HTMLElement;
    expect(zeroSpan.className).toContain('text-fg-danger');

    const partial = render(tfDetail([true, true, true, false], { earnedPoints: 1 }), '', 'review')
      .nativeElement as HTMLElement;
    const partialSpan = [...partial.querySelectorAll('h2 span')].pop() as HTMLElement;
    expect(partialSpan.className).toContain('text-heading');
    expect(partialSpan.className).not.toContain('text-fg-success');
    expect(partialSpan.className).not.toContain('text-fg-danger');
  });

  it('màn kết quả: đáp án khoá, bấm không phát choose', () => {
    const fixture = render(detail({ correctOptionId: '3' }), '3', 'review');
    let chosen = '';
    fixture.componentInstance.choose.subscribe((id) => (chosen = id));
    const cards = fixture.nativeElement.querySelectorAll('ol-checkbox-radio-form > div');
    (cards[0] as HTMLElement).click();
    expect(chosen).toBe('');
  });

  // ── Câu Đúng/Sai ─────────────────────────────────────────────────────

  it('làm bài: câu Đúng/Sai vẽ 4 dòng ý, mỗi ý một segmented Đúng/Sai', () => {
    const el: HTMLElement = render(tfDetail()).nativeElement;
    expect(el.textContent).toContain('Câu 23');
    expect(el.querySelectorAll('ol-segmented')).toHaveLength(4);
    expect(el.querySelectorAll('ol-checkbox-radio-form')).toHaveLength(0);
    expect(el.textContent).toContain('a)');
    expect(el.textContent).toContain('d)');
  });

  it('làm bài: bấm Đúng ở một ý phát chooseTrueFalse với id ý + giá trị', () => {
    const fixture = render(tfDetail());
    let emitted: { statementId: string; value: boolean } | null = null;
    fixture.componentInstance.chooseTrueFalse.subscribe((e) => (emitted = e));
    const first = fixture.nativeElement.querySelector('ol-segmented') as HTMLElement;
    const radios = first.querySelectorAll('[role="radio"]');
    (radios[0] as HTMLElement).click(); // Đúng
    expect(emitted).toEqual({ statementId: 'a', value: true });
  });

  it('màn kết quả Đúng/Sai: đúng hết thì icon ✓ + (Điểm số: 2/2)', () => {
    const q = tfDetail([true, false, true, true], {
      earnedPoints: 2,
      explanation: "y' = 3x² − 3.",
    });
    const el: HTMLElement = render(q, '', 'review').nativeElement;
    expect(el.textContent).toContain('Câu này đúng');
    expect(el.textContent).toContain('(Điểm số: 2/2)');
    expect(el.textContent).toContain('Trong mỗi ý ở câu dưới đây, hãy chọn đúng hoặc sai.');
    expect(el.textContent).toContain('✦ Giải đáp');
    const marks = [...el.querySelectorAll('ol-badge')].map((b) => b.textContent?.trim());
    expect(marks.filter((t) => t === 'Đúng')).toHaveLength(4);
    expect(marks.filter((t) => t === 'Sai')).toHaveLength(4);
  });

  it('màn kết quả Đúng/Sai: đúng 2/4 ý thì icon ✗ + (Điểm số: 1/2), pill đáp án đúng xanh, pill chọn sai đỏ', () => {
    const q = tfDetail([true, true, true, false], { earnedPoints: 1 });
    const el: HTMLElement = render(q, '', 'review').nativeElement;
    expect(el.textContent).toContain('Câu này sai');
    expect(el.textContent).toContain('(Điểm số: 1/2)');
    // Mỗi ý có 2 pill; pill đáp án đúng luôn xanh (4 ý → 4 pill xanh).
    const pills = [...el.querySelectorAll('ol-badge span')].map((s) => s.className);
    expect(pills.filter((c) => c.includes('bg-success-soft'))).toHaveLength(4);
    // 2 ý chọn sai (b, d) → 2 pill đỏ.
    expect(pills.filter((c) => c.includes('bg-danger-soft'))).toHaveLength(2);
    // Dấu ✓/✗ cuối dòng: a ✓, b ✗, c ✓, d ✗.
    expect(el.textContent).toMatch(/✓.*✗.*✓.*✗/s);
  });

  it('màn kết quả Đúng/Sai: chưa trả lời ý nào thì icon ○, không có dấu ✓/✗', () => {
    const q = tfDetail([null, null, null, null], { earnedPoints: 0 });
    const el: HTMLElement = render(q, '', 'review').nativeElement;
    expect(el.textContent).toContain('Câu này chưa làm');
    expect(el.textContent).toContain('○');
    expect(el.textContent).not.toContain('✓');
    expect(el.textContent).not.toContain('✗');
  });
});

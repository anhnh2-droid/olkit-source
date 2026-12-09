import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  AnswerType,
  type QuestionDetail,
  type TrueFalseStatement,
} from '../../../../shared/models/test.types';
import { QuestionView, type SaveState } from './question-view';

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

const tfStatements = (answers: (boolean | null)[]): TrueFalseStatement[] => [
  {
    id: 'a',
    content: 'Hàm số đồng biến trên (1; +∞).',
    correct: true,
    userAnswer: answers[0] ?? null,
  },
  {
    id: 'b',
    content: 'Hàm số đạt cực đại tại x = 1.',
    correct: false,
    userAnswer: answers[1] ?? null,
  },
  {
    id: 'c',
    content: 'Đồ thị có đúng 2 điểm chung với trục hoành.',
    correct: true,
    userAnswer: answers[2] ?? null,
  },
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

  function render(
    q: QuestionDetail,
    selected = '',
    mode: 'answer' | 'review' = 'answer',
    opts: { flagged?: boolean; saveState?: SaveState } = {},
  ) {
    const fixture = TestBed.createComponent(QuestionView);
    fixture.componentRef.setInput('question', q);
    fixture.componentRef.setInput('selectedId', selected);
    fixture.componentRef.setInput('mode', mode);
    if (opts.flagged !== undefined) fixture.componentRef.setInput('flagged', opts.flagged);
    if (opts.saveState !== undefined) fixture.componentRef.setInput('saveState', opts.saveState);
    fixture.detectChanges();
    return fixture;
  }

  /** Tên icon theo thứ tự DOM — đọc từ component instance vì [name] động
      không phản ánh thành attribute HTML trên host ol-icon. */
  const iconNames = (fixture: ComponentFixture<QuestionView>): string[] =>
    fixture.debugElement
      .queryAll(By.css('ol-icon'))
      .map((d) => (d.componentInstance as { name?: string }).name ?? '');

  /** Icon trạng thái ở tiêu đề (màn kết quả) — bold 20px, Stitch SC06. */
  const statusIconName = (fixture: ComponentFixture<QuestionView>) => iconNames(fixture)[0] ?? '';

  it('đối chứng dương: số câu + điểm, bốn đáp án radio trần A–D — màn làm bài KHÔNG hiện mã câu (Stitch SC02)', () => {
    const el: HTMLElement = render(detail()).nativeElement;
    expect(el.textContent).toContain('Câu 1');
    expect(el.textContent).toContain('(2 điểm)');
    expect(el.textContent).not.toContain('#13531556');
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

  it('làm bài: đáp án đã chọn tô viền brand + nền brand-50 (Stitch SC02)', () => {
    const el: HTMLElement = render(detail(), '2').nativeElement;
    const rows = [...el.querySelectorAll('ol-checkbox-radio-form')].map((f) =>
      f.closest('div'),
    ) as HTMLElement[];
    expect(rows[2].className).toContain('border-brand');
    expect(rows[2].className).toContain('bg-brand-softer');
    expect(rows[0].className).toContain('border-default');
    expect(rows[0].className).not.toContain('bg-brand-softer');
  });

  it('làm bài: trạng thái lưu "Đã lưu" / "Đang lưu…" / không hiện (Stitch Q7)', () => {
    const saved: HTMLElement = render(detail(), '2', 'answer', {
      saveState: 'saved',
    }).nativeElement;
    expect(saved.textContent).toContain('Đã lưu');
    expect(saved.textContent).not.toContain('Đang lưu');
    const saving: HTMLElement = render(detail(), '2', 'answer', {
      saveState: 'saving',
    }).nativeElement;
    expect(saving.textContent).toContain('Đang lưu…');
    const none: HTMLElement = render(detail(), '', 'answer', { saveState: 'none' }).nativeElement;
    expect(none.textContent).not.toContain('Đã lưu');
    expect(none.textContent).not.toContain('Đang lưu');
  });

  it('làm bài: nút "Báo lỗi" dạng text + nút bookmark dạng pill (Stitch SC02)', () => {
    const fixture = render(detail(), '', 'answer', { flagged: true });
    const el: HTMLElement = fixture.nativeElement;
    const report = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Báo lỗi'),
    ) as HTMLElement;
    expect(report).toBeTruthy();
    expect(report.querySelector('ol-icon')?.getAttribute('name')).toBe('solar:flag-linear');
    const flag = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Đã đánh dấu'),
    ) as HTMLElement;
    expect(flag.className).toContain('bg-warning-soft');
    // Icon bookmark là [name] động → đọc từ component instance (thứ 2 sau flag-linear).
    expect(iconNames(fixture)[1]).toBe('solar:bookmark-bold');
    const unflagged: HTMLElement = render(detail(), '', 'answer', { flagged: false }).nativeElement;
    const flag2 = [...unflagged.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Đánh dấu'),
    ) as HTMLElement;
    expect(flag2.textContent).toContain('Đánh dấu');
    expect(flag2.className).not.toContain('bg-warning-soft');
  });

  it('màn kết quả: chọn đúng thì icon check bold + (Điểm số: 2/2) + 2 badge + giải đáp', () => {
    const q = detail({ correctOptionId: '3', explanation: 'S₁₅ = 240.', earnedPoints: 2 });
    const fixture = render(q, '3', 'review');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Câu này đúng');
    expect(statusIconName(fixture)).toBe('solar:check-circle-bold');
    expect(el.textContent).toContain('(Điểm số: 2/2)');
    expect(el.textContent).toContain('Hãy chọn đáp án đúng');
    expect(el.textContent).toContain('Đáp án đúng');
    expect(el.textContent).toContain('Bạn đã chọn');
    expect(el.textContent).toContain('Giải đáp');
    expect(el.textContent).toContain('S₁₅ = 240.');
    expect(el.querySelectorAll('ol-checkbox-radio-form')[3].closest('div')?.className).toContain(
      'bg-success-soft',
    );
  });

  it('màn kết quả: chọn sai thì icon close bold + (Điểm số: 0/2) + đáp án đã chọn tô đỏ, đáp án đúng vẫn xanh', () => {
    const q = detail({ correctOptionId: '3', explanation: 'S₁₅ = 240.', earnedPoints: 0 });
    const fixture = render(q, '1', 'review');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Câu này sai');
    expect(statusIconName(fixture)).toBe('solar:close-circle-bold');
    expect(el.textContent).toContain('(Điểm số: 0/2)');
    expect(el.textContent).toContain('Bạn đã chọn');
    const rows = el.querySelectorAll('ol-checkbox-radio-form');
    expect(rows[1].closest('div')?.className).toContain('bg-danger-soft');
    expect(rows[3].closest('div')?.className).toContain('bg-success-soft');
  });

  it('màn kết quả: chưa làm thì icon minus bold + (Điểm số: 0/2), đáp án đúng vẫn tô xanh để học lại', () => {
    const q = detail({ correctOptionId: '3', explanation: 'S₁₅ = 240.', earnedPoints: 0 });
    const fixture = render(q, '', 'review');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Câu này chưa làm');
    expect(statusIconName(fixture)).toBe('solar:minus-circle-bold');
    expect(el.textContent).toContain('(Điểm số: 0/2)');
    // Đáp án đúng vẫn tô xanh để học lại (optionStatus() luôn trả 'correct'
    // cho đáp án đúng ở chế độ review); chỉ không có ô nào tô đỏ vì chưa chọn.
    expect(el.textContent).toContain('Đáp án đúng');
    expect(el.textContent).toContain('Giải đáp');
    const rows = el.querySelectorAll('ol-checkbox-radio-form');
    expect(rows[3].closest('div')?.className).toContain('bg-success-soft');
    expect(el.querySelector('.bg-danger-soft')).toBeNull();
  });

  it('màn kết quả: không có lời giải thì không hiện khối giải đáp', () => {
    const q = detail({ correctOptionId: '3', earnedPoints: 2 });
    const el: HTMLElement = render(q, '3', 'review').nativeElement;
    expect(el.textContent).not.toContain('Giải đáp');
  });

  it('màn kết quả: tiêu đề "Câu 1 #… (Điểm số: …)", không dấu "|" — h2 flex + gap', () => {
    const q = detail({ correctOptionId: '3', explanation: 'S₁₅ = 240.', earnedPoints: 2 });
    const el: HTMLElement = render(q, '3', 'review').nativeElement;
    const h2 = el.querySelector('h2') as HTMLElement;
    expect(h2.className).toContain('flex');
    expect(h2.className).toContain('gap-x-2');
    expect(h2.textContent).toContain('#13531556');
    expect(h2.textContent).toContain('(Điểm số: 2/2)');
    expect(h2.textContent).not.toContain('|');
  });

  it('làm bài: tiêu đề "Câu 1 (2 điểm)", không mã câu, không dấu "|" — h2 flex + gap', () => {
    const el: HTMLElement = render(detail()).nativeElement;
    const h2 = el.querySelector('h2') as HTMLElement;
    expect(h2.className).toContain('flex');
    expect(h2.className).toContain('gap-x-2');
    expect(h2.textContent).toContain('Câu 1');
    expect(h2.textContent).toContain('(2 điểm)');
    expect(h2.textContent).not.toContain('|');
    expect(el.textContent).not.toContain('#13531556');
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

  it('màn kết quả: badge "Đã đánh dấu" chỉ hiện khi câu được đánh dấu lúc làm bài', () => {
    const q = detail({ correctOptionId: '3', earnedPoints: 2 });
    const flagged: HTMLElement = render(q, '3', 'review', { flagged: true }).nativeElement;
    expect(flagged.textContent).toContain('Đã đánh dấu');
    const plain: HTMLElement = render(q, '3', 'review', { flagged: false }).nativeElement;
    expect(plain.textContent).not.toContain('Đã đánh dấu');
    expect(plain.textContent).toContain('Báo lỗi');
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

  it('làm bài: chưa chọn đủ ý thì nhắc "Còn N ý chưa chọn", chọn đủ thì hết nhắc (Stitch Q6)', () => {
    const partial: HTMLElement = render(tfDetail([true, null, null, null])).nativeElement;
    expect(partial.textContent).toContain('Còn 3 ý chưa chọn');
    const all: HTMLElement = render(tfDetail([true, false, true, true])).nativeElement;
    expect(all.textContent).not.toContain('Còn');
    expect(all.textContent).not.toContain('ý chưa chọn');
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

  it('màn kết quả Đúng/Sai: đúng hết thì icon check bold + (Điểm số: 2/2)', () => {
    const q = tfDetail([true, false, true, true], {
      earnedPoints: 2,
      explanation: "y' = 3x² − 3.",
    });
    const fixture = render(q, '', 'review');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Câu này đúng');
    expect(statusIconName(fixture)).toBe('solar:check-circle-bold');
    expect(el.textContent).toContain('(Điểm số: 2/2)');
    expect(el.textContent).toContain('Trong mỗi ý ở câu dưới đây, hãy chọn đúng hoặc sai.');
    expect(el.textContent).toContain('Giải đáp');
    const pills = [...el.querySelectorAll('span.rounded-full')].map((s) => s.textContent?.trim());
    expect(pills.filter((t) => t === 'Đúng')).toHaveLength(4);
    expect(pills.filter((t) => t === 'Sai')).toHaveLength(4);
  });

  it('màn kết quả Đúng/Sai: đúng 2/4 ý thì icon close bold + (Điểm số: 1/2), pill đáp án đúng xanh, pill chọn sai đỏ', () => {
    const q = tfDetail([true, true, true, false], { earnedPoints: 1 });
    const fixture = render(q, '', 'review');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Câu này sai');
    expect(statusIconName(fixture)).toBe('solar:close-circle-bold');
    expect(el.textContent).toContain('(Điểm số: 1/2)');
    // Mỗi ý có 2 pill; pill chọn đúng luôn xanh mềm (a, c), pill chọn sai đỏ
    // (b-Đúng, d-Sai), đáp án đúng khi chưa chọn viền 2px success (d-Đúng, b-Sai).
    const pills = [...el.querySelectorAll('span.rounded-full')].map((s) => s.className);
    expect(pills.filter((c) => c.includes('bg-success-soft'))).toHaveLength(2);
    expect(pills.filter((c) => c.includes('bg-danger-soft'))).toHaveLength(2);
    expect(pills.filter((c) => c.includes('border-2'))).toHaveLength(2);
    // Icon trạng thái cuối dòng: a ✓, b ✗, c ✓, d ✗ (đọc từ sr-only trong khối ý).
    const marks = [...el.querySelectorAll('[role="group"] .sr-only')].map((s) =>
      s.textContent?.trim(),
    );
    expect(marks).toEqual(['Ý này đúng', 'Ý này sai', 'Ý này đúng', 'Ý này sai']);
  });

  it('màn kết quả Đúng/Sai: chưa trả lời ý nào thì icon minus bold, không có dấu đúng/sai', () => {
    const q = tfDetail([null, null, null, null], { earnedPoints: 0 });
    const fixture = render(q, '', 'review');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Câu này chưa làm');
    expect(statusIconName(fixture)).toBe('solar:minus-circle-bold');
    const marks = [...el.querySelectorAll('[role="group"] .sr-only')].map((s) =>
      s.textContent?.trim(),
    );
    expect(marks).toEqual([
      'Chưa trả lời ý này',
      'Chưa trả lời ý này',
      'Chưa trả lời ý này',
      'Chưa trả lời ý này',
    ]);
  });
});

import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { RESUME_TEST_ID, findTest } from '../data/test-builder';
import { AnswerType, StepStatus, TestStatus } from '../../shared/models/test.types';
import { TestSessionStore } from './test-session.store';

/** Mỗi ca một TestBed mới → một store mới, không phải reset tay. */
describe('TestSessionStore', () => {
  let store: TestSessionStore;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    store = TestBed.inject(TestSessionStore);
  });

  it('đề đang làm khớp Figma: 13/24 câu, còn khoảng 42 phút', () => {
    const r = store.resumeTest();
    expect(r?.testId).toBe(RESUME_TEST_ID);
    expect(r?.answered).toBe(13);
    expect(r?.total).toBe(24);
    expect(r?.remainingMinutes).toBeGreaterThanOrEqual(41);
    expect(r?.remainingMinutes).toBeLessThanOrEqual(42);
  });

  it('vào lại đề đang làm thì tiếp câu dở, không đếm lại giờ', () => {
    const before = store.resumeTest()!;
    const info = store.start(RESUME_TEST_ID);
    expect(info.currentIdQuestion.endsWith('~13')).toBe(true);
    expect(store.resumeTest()?.remainingMinutes).toBe(before.remainingMinutes);
  });

  it('bắt đầu đề mới thì đề chuyển Đang làm và version tăng', () => {
    const v = store.version();
    store.start('TOANTHPT-1');
    expect(store.version()).toBeGreaterThan(v);
    expect(
      store
        .page({
          subjectId: 'TOANTHPT',
          province: '',
          group: '',
          status: TestStatus.Doing,
          q: '',
          pageIndex: 1,
          pageSize: 50,
        })
        .items.map((t) => t.testId),
    ).toContain('TOANTHPT-1');
  });

  it('trả lời rồi đọc lại câu thì thấy đáp án đã chọn', () => {
    const { currentIdQuestion: stepId } = store.start('TOANTHPT-1');
    store.answer(stepId, '2');
    expect(store.question('TOANTHPT-1', stepId).userOptionId).toEqual(['2']);
    expect(store.navigator('TOANTHPT-1')[0].status).toBe(StepStatus.Doing);
  });

  it('đánh dấu là bật/tắt; đã làm + đánh dấu có trạng thái riêng', () => {
    const { currentIdQuestion: stepId } = store.start('TOANTHPT-1');
    store.answer(stepId, '0');
    expect(store.toggleFlag(stepId)).toBe(true);
    expect(store.navigator('TOANTHPT-1')[0].status).toBe(StepStatus.DoingAndReviewLater);
    expect(store.toggleFlag(stepId)).toBe(false);
    expect(store.navigator('TOANTHPT-1')[0].status).toBe(StepStatus.Doing);
  });

  it('nộp bài: đề thành Đã làm, không còn đề đang làm', () => {
    store.start(RESUME_TEST_ID);
    expect(store.submit(RESUME_TEST_ID).attempted).toBe(13);
    expect(
      store
        .page({
          subjectId: 'TOANTHPT',
          province: '',
          group: '',
          status: TestStatus.Finish,
          q: '',
          pageIndex: 1,
          pageSize: 100,
        })
        .items.map((t) => t.testId),
    ).toContain(RESUME_TEST_ID);
    expect(store.resumeTest()).toBeNull();
    // Bộ sinh thuần không bị đổi — trạng thái chỉ nằm trong store.
    expect(findTest(RESUME_TEST_ID)?.status).toBe(TestStatus.Doing);
  });

  it('câu cuối có stepNextId trỏ về chính nó', () => {
    store.start('TOANTHPT-1');
    const last = store.question('TOANTHPT-1', 'TOANTHPT-1~23');
    expect(last.stepNextId).toBe(last.stepId);
  });

  it('đề không tồn tại thì start ném lỗi', () => {
    expect(() => store.start('KHONGCO-1')).toThrow();
  });

  it('nộp bài thì snapshot kết quả: chấm đúng/sai + điểm từ đáp án lúc nộp', () => {
    store.start('TOANTHPT-1');
    store.answer('TOANTHPT-1~0', '3'); // Q0 đúng (240)
    store.answer('TOANTHPT-1~1', '0'); // Q1 sai (đúng là B)
    expect(store.result('TOANTHPT-1')).toBeNull();
    store.submit('TOANTHPT-1');
    const r = store.result('TOANTHPT-1')!;
    expect(r.correct).toBe(1);
    expect(r.total).toBe(24);
    expect(r.earnedPoints).toBe(2);
    expect(r.totalPoints).toBe(48);
    expect(r.subjectName).toBe('Toán');
    expect(r.questions[0].correctOptionId).toBe('3');
    expect(r.questions[0].explanation).toContain('240');
    expect(r.questions[0].userOptionId).toEqual(['3']);
    expect(r.questions[1].userOptionId).toEqual(['0']);
    expect(r.questions[2].userOptionId).toEqual([]);
    expect(r.sections).toEqual([
      { id: 's1', name: 'Phần 1', weight: 6 },
      { id: 's2', name: 'Phần 2', weight: 4 },
    ]);
    expect(r.submittedAt).toBeGreaterThanOrEqual(r.startedAt);
  });

  it('câu hỏi khi làm bài không lộ đáp án đúng, vẫn có điểm', () => {
    store.start('TOANTHPT-1');
    const q = store.question('TOANTHPT-1', 'TOANTHPT-1~0');
    expect(q.correctOptionId).toBeUndefined();
    expect(q.explanation).toBeUndefined();
    expect(q.points).toBe(2);
  });

  it('Đúng/Sai: trả lời từng ý, đổi được, tính vào đã làm', () => {
    store.start('TOANTHPT-1');
    const stepId = 'TOANTHPT-1~22'; // Câu 23, Phần 2
    store.answerTrueFalse(stepId, 'a', true);
    store.answerTrueFalse(stepId, 'b', false);
    let q = store.question('TOANTHPT-1', stepId);
    expect(q.typeAnswer).toBe(AnswerType.TrueFalse);
    expect(q.sectionId).toBe('s2');
    expect(q.sectionName).toBe('Phần 2');
    expect(q.statements).toHaveLength(4);
    expect(q.statements?.[0].userAnswer).toBe(true);
    expect(q.statements?.[1].userAnswer).toBe(false);
    expect(q.statements?.[2].userAnswer).toBeNull();
    // Đáp án đúng không lộ khi làm bài.
    expect(q.statements?.[0].correct).toBeUndefined();
    expect(store.navigator('TOANTHPT-1')[22].status).toBe(StepStatus.Doing);
    expect(store.summary('TOANTHPT-1').attempted).toBe(1);
    // Đổi đáp án một ý.
    store.answerTrueFalse(stepId, 'a', false);
    q = store.question('TOANTHPT-1', stepId);
    expect(q.statements?.[0].userAnswer).toBe(false);
  });

  it('Đúng/Sai: chấm theo ý, điểm từng ý = điểm câu / 4, đúng hết mới tính câu đúng', () => {
    store.start('TOANTHPT-1');
    store.answer('TOANTHPT-1~0', '3'); // Q0 đúng: 2 điểm
    // Câu 23 (đáp án đúng T/F/T/T): trả lời đúng 2/4 ý → 1 điểm, không tính câu đúng.
    store.answerTrueFalse('TOANTHPT-1~22', 'a', true);
    store.answerTrueFalse('TOANTHPT-1~22', 'b', true);
    store.answerTrueFalse('TOANTHPT-1~22', 'c', true);
    store.answerTrueFalse('TOANTHPT-1~22', 'd', false);
    // Câu 24 (đáp án đúng T/F/T/F): trả lời đúng hết → 2 điểm, tính câu đúng.
    store.answerTrueFalse('TOANTHPT-1~23', 'a', true);
    store.answerTrueFalse('TOANTHPT-1~23', 'b', false);
    store.answerTrueFalse('TOANTHPT-1~23', 'c', true);
    store.answerTrueFalse('TOANTHPT-1~23', 'd', false);
    store.submit('TOANTHPT-1');
    const r = store.result('TOANTHPT-1')!;
    expect(r.questions[22].earnedPoints).toBe(1);
    expect(r.questions[23].earnedPoints).toBe(2);
    expect(r.correct).toBe(2); // Q0 + câu 24
    expect(r.earnedPoints).toBe(5);
    expect(r.questions[22].statements?.map((s) => s.correct)).toEqual([true, false, true, true]);
    expect(r.questions[23].statements?.map((s) => s.correct)).toEqual([true, false, true, false]);
  });

  it('câu 6 (nguyên hàm của 2x) không có lời giải trong snapshot', () => {
    store.start('TOANTHPT-1');
    store.submit('TOANTHPT-1');
    const r = store.result('TOANTHPT-1')!;
    expect(r.questions[5].explanation).toBeUndefined();
    expect(r.questions[0].explanation).toContain('240');
  });

  it('đề mẫu 1 phần (TOANTHPT-2): 10 MCQ, chỉ Phần 1, 15 phút', () => {
    const test = findTest('TOANTHPT-2');
    expect(test?.title).toContain('15 phút');
    expect(test?.duration).toBe(15);
    const info = store.start('TOANTHPT-2');
    expect(info.countQuestion).toBe(10);
    expect(info.duration).toBe(15);
    const nav = store.navigator('TOANTHPT-2');
    expect(nav).toHaveLength(10);
    expect(nav.every((q) => q.sectionId === 's1' && q.sectionName === 'Phần 1')).toBe(true);
    expect(store.summary('TOANTHPT-2').totalQuestion).toBe(10);
    expect(store.question('TOANTHPT-2', 'TOANTHPT-2~9').totalStep).toBe(10);
    expect(store.question('TOANTHPT-2', 'TOANTHPT-2~9').stepNextId).toBe('TOANTHPT-2~9');
    store.answer('TOANTHPT-2~0', '3'); // Q0 đúng
    store.submit('TOANTHPT-2');
    const r = store.result('TOANTHPT-2')!;
    expect(r.total).toBe(10);
    expect(r.totalPoints).toBe(20);
    expect(r.sections).toEqual([{ id: 's1', name: 'Phần 1', weight: 10 }]);
    expect(r.correct).toBe(1);
  });

  it('nộp bài thì snapshot ghi lại câu đã đánh dấu (flaggedStepIds)', () => {
    store.start('TOANTHPT-1');
    store.toggleFlag('TOANTHPT-1~2');
    store.toggleFlag('TOANTHPT-1~0');
    store.answer('TOANTHPT-1~0', '3');
    store.submit('TOANTHPT-1');
    const r = store.result('TOANTHPT-1')!;
    expect(r.flaggedStepIds).toEqual(['TOANTHPT-1~0', 'TOANTHPT-1~2']);
  });

  it('đề 2 phần không bị ảnh hưởng: TOANTHPT-1 vẫn 24 câu, 2 phần', () => {
    const info = store.start('TOANTHPT-1');
    expect(info.countQuestion).toBe(24);
    expect(store.navigator('TOANTHPT-1')).toHaveLength(24);
    expect(store.navigator('TOANTHPT-1')[22].sectionId).toBe('s2');
  });
});

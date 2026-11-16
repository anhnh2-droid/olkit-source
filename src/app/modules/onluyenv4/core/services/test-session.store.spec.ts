import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { RESUME_TEST_ID, findTest } from '../data/test-builder';
import { StepStatus, TestStatus } from '../../shared/models/test.types';
import { TestSessionStore } from './test-session.store';

/** Mỗi ca một TestBed mới → một store mới, không phải reset tay. */
describe('TestSessionStore', () => {
  let store: TestSessionStore;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    store = TestBed.inject(TestSessionStore);
  });

  it('đề đang làm khớp Figma: 13/22 câu, còn khoảng 42 phút', () => {
    const r = store.resumeTest();
    expect(r?.testId).toBe(RESUME_TEST_ID);
    expect(r?.answered).toBe(13);
    expect(r?.total).toBe(22);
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
    const last = store.question('TOANTHPT-1', 'TOANTHPT-1~21');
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
    expect(r.total).toBe(22);
    expect(r.earnedPoints).toBe(2);
    expect(r.totalPoints).toBe(44);
    expect(r.subjectName).toBe('Toán');
    expect(r.questions[0].correctOptionId).toBe('3');
    expect(r.questions[0].explanation).toContain('240');
    expect(r.questions[0].userOptionId).toEqual(['3']);
    expect(r.questions[1].userOptionId).toEqual(['0']);
    expect(r.questions[2].userOptionId).toEqual([]);
  });

  it('câu hỏi khi làm bài không lộ đáp án đúng, vẫn có điểm', () => {
    store.start('TOANTHPT-1');
    const q = store.question('TOANTHPT-1', 'TOANTHPT-1~0');
    expect(q.correctOptionId).toBeUndefined();
    expect(q.explanation).toBeUndefined();
    expect(q.points).toBe(2);
  });
});

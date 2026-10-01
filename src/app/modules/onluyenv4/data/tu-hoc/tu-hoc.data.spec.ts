import { beforeEach, describe, expect, it } from 'vitest';
import { StepStatus, TestListQuery, TestStatus } from '../api.types';
import {
  questionDetail,
  resetTestSessions,
  resumeTest,
  sendAnswer,
  sidebarQuestions,
  startTest,
  submitTest,
  toggleFlag,
} from './test-session.data';
import { RESUME_TEST_ID, buildTestPage, findTest, resetTestStatuses } from './tests.data';

const query = (over: Partial<TestListQuery> = {}): TestListQuery => ({
  subjectId: 'TOANTHPT',
  province: '',
  group: '',
  status: null,
  q: '',
  pageIndex: 1,
  pageSize: 20,
  ...over,
});

describe('dữ liệu giả Tự học › Kiểm tra', () => {
  beforeEach(() => {
    resetTestStatuses();
    resetTestSessions();
  });

  it('đối chứng dương: Toán đủ 412 đề, trang 1 có 20 đề', () => {
    const page = buildTestPage(query());
    expect(page.total).toBe(412);
    expect(page.items).toHaveLength(20);
  });

  it('trang cuối chỉ có phần dư', () => {
    expect(buildTestPage(query({ pageIndex: 21 })).items).toHaveLength(412 - 20 * 20);
  });

  it('lọc tỉnh chỉ giữ đề gắn đúng tỉnh đó', () => {
    const page = buildTestPage(query({ province: '1', pageSize: 500 }));
    expect(page.total).toBeGreaterThan(0);
    expect(page.items.every((t) => t.hashtags.includes('tinh:1'))).toBe(true);
  });

  it('tìm không dấu vẫn ra đề có dấu', () => {
    const page = buildTestPage(query({ q: 'nguyen khuyen', pageSize: 500 }));
    expect(page.total).toBeGreaterThan(0);
    expect(page.items.every((t) => t.title.includes('Nguyễn Khuyến'))).toBe(true);
  });

  it('lọc trạng thái Đang làm ra đúng đề dở', () => {
    const page = buildTestPage(query({ status: TestStatus.Doing }));
    expect(page.items.map((t) => t.testId)).toEqual([RESUME_TEST_ID]);
  });

  it('cùng truy vấn luôn ra cùng kết quả — tải lại không nhảy', () => {
    expect(buildTestPage(query({ pageIndex: 3 }))).toEqual(buildTestPage(query({ pageIndex: 3 })));
  });

  it('đề đang làm khớp Figma: 13/22 câu, còn khoảng 42 phút', () => {
    const r = resumeTest();
    expect(r?.testId).toBe(RESUME_TEST_ID);
    expect(r?.answered).toBe(13);
    expect(r?.total).toBe(22);
    expect(r?.remainingMinutes).toBeGreaterThanOrEqual(41);
    expect(r?.remainingMinutes).toBeLessThanOrEqual(42);
  });

  it('vào lại đề đang làm thì tiếp câu dở, không đếm lại giờ', () => {
    const before = resumeTest()!;
    const info = startTest(RESUME_TEST_ID);
    expect(info.currentIdQuestion.endsWith('~13')).toBe(true);
    expect(resumeTest()?.remainingMinutes).toBe(before.remainingMinutes);
  });

  it('bắt đầu đề mới thì đề chuyển sang Đang làm', () => {
    const id = 'TOANTHPT-1';
    startTest(id);
    expect(findTest(id)?.status).toBe(TestStatus.Doing);
  });

  it('trả lời rồi đọc lại câu thì thấy đáp án đã chọn', () => {
    const info = startTest('TOANTHPT-1');
    const stepId = info.currentIdQuestion;
    sendAnswer({ stepId, dataOptionId: ['2'], isSkip: false });
    expect(questionDetail('TOANTHPT-1', stepId).userOptionId).toEqual(['2']);
    expect(sidebarQuestions('TOANTHPT-1')[0].status).toBe(StepStatus.Doing);
  });

  it('đánh dấu là bật/tắt, câu đã làm + đánh dấu có trạng thái riêng', () => {
    const { currentIdQuestion: stepId } = startTest('TOANTHPT-1');
    sendAnswer({ stepId, dataOptionId: ['0'], isSkip: false });
    expect(toggleFlag(stepId).status).toBe(2);
    expect(sidebarQuestions('TOANTHPT-1')[0].status).toBe(StepStatus.DoingAndReviewLater);
    expect(toggleFlag(stepId).status).toBe(1);
    expect(sidebarQuestions('TOANTHPT-1')[0].status).toBe(StepStatus.Doing);
  });

  it('nộp bài thì đề thành Đã làm và không còn là đề đang làm', () => {
    startTest(RESUME_TEST_ID);
    const summary = submitTest(RESUME_TEST_ID);
    expect(summary.attempted).toBe(13);
    expect(findTest(RESUME_TEST_ID)?.status).toBe(TestStatus.Finish);
    expect(resumeTest()).toBeNull();
  });

  it('câu cuối có stepNextId trỏ về chính nó', () => {
    startTest('TOANTHPT-1');
    const last = questionDetail('TOANTHPT-1', 'TOANTHPT-1~21');
    expect(last.stepNextId).toBe(last.stepId);
  });
});

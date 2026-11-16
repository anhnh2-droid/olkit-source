import { Injectable, signal } from '@angular/core';
import TESTS from '../data/tests.json';
import { TEST_SUBJECTS } from '../data/subjects-data';
import { RESUME_TEST_ID, buildTestPage, findTest } from '../data/test-builder';
import {
  AnswerType,
  type QuestionDetail,
  type ReportQuestionBody,
  type ResumeTest,
  type SidebarQuestion,
  StepStatus,
  type TestInfo,
  type TestResult,
  type TestListQuery,
  type TestPage,
  TestStatus,
  type TestSummary,
} from '../../shared/models/test.types';

interface Session {
  testId: string;
  /** Epoch GIÂY. */
  startTime: number;
  /** PHÚT. */
  duration: number;
  answers: Map<string, string>;
  flags: Set<string>;
  current: string;
}

const now = (): number => Math.floor(Date.now() / 1000);

/** `stepId` mang theo `testId`: `<testId>~<chỉ số câu>`. */
const stepIdOf = (testId: string, index: number): string => `${testId}~${index}`;
const testIdOfStep = (stepId: string): string => stepId.slice(0, stepId.lastIndexOf('~'));
const indexOfStep = (stepId: string): number => Number(stepId.slice(stepId.lastIndexOf('~') + 1));

const QUESTIONS = TESTS.questions;

/** Mỗi câu 2 điểm — theo ảnh mẫu trang thi (mọi câu đều "(2 điểm)"). */
const POINTS_PER_QUESTION = 2;

/** Ngày thi dd/MM/yyyy — từ mốc bắt đầu phiên (epoch GIÂY). */
const formatExamDate = (startTime: number): string =>
  new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(
    new Date(startTime * 1000),
  );

/**
 * Phiên làm bài kiểm tra — giữ trong bộ nhớ suốt phiên trình duyệt.
 *
 * Trả lời rồi đi câu khác, quay lại vẫn còn; nộp xong đề chuyển "Đã làm" ở
 * danh sách. Tải lại trình duyệt là mất (không có máy chủ).
 *
 * `version` tăng sau mỗi thay đổi: `computed()` ở trang đọc nó để tính lại
 * danh sách / thẻ "Đề đang làm" — Map trong store không phải signal.
 *
 * Mọi mốc là epoch GIÂY.
 */
@Injectable({ providedIn: 'root' })
export class TestSessionStore {
  private readonly sessions = new Map<string, Session>();
  private readonly overrides = new Map<string, TestStatus>();
  /** Kết quả lần nộp gần nhất của mỗi đề — màn kết quả đọc, tải lại trang là mất. */
  private readonly lastResults = new Map<string, TestResult>();
  private readonly versionSignal = signal(0);

  /** Đọc trong `computed()` để tính lại khi phiên đổi. */
  readonly version = this.versionSignal.asReadonly();

  constructor() {
    this.seedResumeSession();
  }

  // ── Danh sách ────────────────────────────────────────────────────────

  /** Một trang đề, có tính trạng thái đã đổi trong phiên. */
  page(query: TestListQuery): TestPage {
    return buildTestPage(query, this.overrides);
  }

  /** Đề đang làm dở còn giờ — `null` khi không có. */
  resumeTest(): ResumeTest | null {
    const session = [...this.sessions.values()].find((s) => this.endTime(s) > now());
    const test = session && findTest(session.testId, this.overrides);
    if (!session || !test || test.status !== TestStatus.Doing) return null;
    return {
      testId: test.testId,
      title: test.title,
      subjectName: TEST_SUBJECTS.find((s) => s.id === test.subjectId)?.name ?? '',
      answered: session.answers.size,
      total: QUESTIONS.length,
      remainingMinutes: Math.max(0, Math.ceil((this.endTime(session) - now()) / 60)),
    };
  }

  // ── Làm bài ──────────────────────────────────────────────────────────

  /** Bắt đầu đề — đề đang làm còn giờ thì tiếp phiên cũ, không đếm lại giờ. */
  start(testId: string): TestInfo {
    const test = findTest(testId, this.overrides);
    if (!test) throw new Error(`Không có đề ${testId}`);
    const existing = this.sessions.get(testId);
    const session =
      existing && test.status === TestStatus.Doing && this.endTime(existing) > now()
        ? existing
        : this.createSession(testId, test.duration, now());
    this.overrides.set(testId, TestStatus.Doing);
    this.bump();
    const subjectName = TEST_SUBJECTS.find((s) => s.id === test.subjectId)?.name ?? '';
    return {
      testId,
      title: test.title,
      subjectName,
      examDate: formatExamDate(session.startTime),
      duration: test.duration,
      countQuestion: QUESTIONS.length,
      startTime: session.startTime,
      currentIdQuestion: session.current,
    };
  }

  /** Lưới số câu. */
  navigator(testId: string): SidebarQuestion[] {
    const session = this.sessionOf(testId);
    return QUESTIONS.map((_, index) => {
      const stepId = stepIdOf(testId, index);
      return { index, stepId, status: this.stepStatus(session, stepId) };
    });
  }

  /** Một câu hỏi, kèm đáp án đã chọn và mốc giờ của phiên. */
  question(testId: string, stepId: string): QuestionDetail {
    const session = this.sessionOf(testId);
    const index = indexOfStep(stepId);
    if (!QUESTIONS[index]) throw new Error(`Không có câu ${stepId}`);
    session.current = stepId;
    return this.detailOf(
      testId,
      index,
      session.answers.get(stepId),
      session.startTime,
      this.endTime(session),
      false,
    );
  }

  /** Kết quả lần nộp gần nhất — `null` khi chưa nộp đề này trong phiên. */
  result(testId: string): TestResult | null {
    return this.lastResults.get(testId) ?? null;
  }

  /** Chọn đáp án; `null` = bỏ chọn. */
  answer(stepId: string, optionId: string | null): void {
    const session = this.sessionOf(testIdOfStep(stepId));
    if (optionId) session.answers.set(stepId, optionId);
    else session.answers.delete(stepId);
    this.bump();
  }

  /** Bật/tắt đánh dấu. Trả trạng thái MỚI: `true` = đang đánh dấu. */
  toggleFlag(stepId: string): boolean {
    const session = this.sessionOf(testIdOfStep(stepId));
    const flagged = !session.flags.has(stepId);
    if (flagged) session.flags.add(stepId);
    else session.flags.delete(stepId);
    this.bump();
    return flagged;
  }

  /** Số câu đã/chưa làm — cho hộp xác nhận nộp. */
  summary(testId: string): TestSummary {
    const session = this.sessionOf(testId);
    return {
      attempted: session.answers.size,
      unAttempted: QUESTIONS.length - session.answers.size,
      totalQuestion: QUESTIONS.length,
    };
  }

  /** Nộp bài: đề thành "Đã làm", phiên đóng — snapshot đáp án cho màn kết quả trước. */
  submit(testId: string): TestSummary {
    const session = this.sessionOf(testId);
    const result = this.summary(testId);
    this.lastResults.set(testId, this.buildResult(testId, session));
    this.sessions.delete(testId);
    this.overrides.set(testId, TestStatus.Finish);
    this.bump();
    return result;
  }

  /** Một câu hỏi đầy đủ — `withKey` thì kèm đáp án đúng + lời giải (màn kết quả). */
  private detailOf(
    testId: string,
    index: number,
    answer: string | undefined,
    startTime: number,
    endTime: number,
    withKey: boolean,
  ): QuestionDetail {
    const source = QUESTIONS[index];
    const detail: QuestionDetail = {
      stepId: stepIdOf(testId, index),
      stepNextId: stepIdOf(testId, Math.min(index + 1, QUESTIONS.length - 1)),
      stepIndex: index,
      totalStep: QUESTIONS.length,
      numberQuestion: 13531556 + index,
      question: source.question,
      typeAnswer: AnswerType.SingleChoice,
      options: source.options.map((content, i) => ({ id: `${i}`, content })),
      userOptionId: answer ? [answer] : [],
      points: POINTS_PER_QUESTION,
      startTimeByTest: startTime,
      endTimeByTest: endTime,
      serverTime: now(),
    };
    if (withKey) {
      detail.correctOptionId = `${source.correct}`;
      detail.explanation = source.explanation;
    }
    return detail;
  }

  /** Kết quả lần nộp — chấm từ snapshot đáp án lúc nộp. */
  private buildResult(testId: string, session: Session): TestResult {
    const test = findTest(testId, this.overrides);
    const endTime = this.endTime(session);
    const questions = QUESTIONS.map((_, index) =>
      this.detailOf(
        testId,
        index,
        session.answers.get(stepIdOf(testId, index)),
        session.startTime,
        endTime,
        true,
      ),
    );
    let correct = 0;
    let earnedPoints = 0;
    for (const q of questions) {
      if (q.userOptionId[0] !== undefined && q.userOptionId[0] === q.correctOptionId) {
        correct++;
        earnedPoints += q.points;
      }
    }
    return {
      testId,
      title: test?.title ?? '',
      subjectName: TEST_SUBJECTS.find((s) => s.id === test?.subjectId)?.name ?? '',
      examDate: formatExamDate(session.startTime),
      questions,
      correct,
      total: questions.length,
      earnedPoints,
      totalPoints: questions.reduce((sum, q) => sum + q.points, 0),
    };
  }

  /** Báo lỗi một câu — chưa có nơi nhận, chỉ ghi nhận. */
  report(_body: ReportQuestionBody): void {
    // Không có máy chủ: báo lỗi chỉ để giao diện chạy đủ luồng.
  }

  // ── Nội bộ ───────────────────────────────────────────────────────────

  /** Đề mẫu đang làm dở: `answered`/22 câu, còn `minutesLeft` phút — khớp Figma. */
  private seedResumeSession(): void {
    const test = findTest(RESUME_TEST_ID);
    if (!test) return;
    const { answered, minutesLeft } = TESTS.resumeTest;
    const session = this.createSession(
      RESUME_TEST_ID,
      test.duration,
      now() - (test.duration - minutesLeft) * 60,
    );
    for (let i = 0; i < answered; i++) session.answers.set(stepIdOf(RESUME_TEST_ID, i), `${i % 4}`);
    session.current = stepIdOf(RESUME_TEST_ID, answered);
  }

  private createSession(testId: string, duration: number, startTime: number): Session {
    const session: Session = {
      testId,
      startTime,
      duration,
      answers: new Map(),
      flags: new Set(),
      current: stepIdOf(testId, 0),
    };
    this.sessions.set(testId, session);
    return session;
  }

  private sessionOf(testId: string): Session {
    const session = this.sessions.get(testId);
    if (!session) throw new Error(`Chưa bắt đầu đề ${testId}`);
    return session;
  }

  private endTime(session: Session): number {
    return session.startTime + session.duration * 60;
  }

  private stepStatus(session: Session, stepId: string): StepStatus {
    const answered = session.answers.has(stepId);
    const flagged = session.flags.has(stepId);
    if (answered && flagged) return StepStatus.DoingAndReviewLater;
    if (flagged) return StepStatus.ReviewLater;
    return answered ? StepStatus.Doing : StepStatus.Todo;
  }

  private bump(): void {
    this.versionSignal.update((v) => v + 1);
  }
}

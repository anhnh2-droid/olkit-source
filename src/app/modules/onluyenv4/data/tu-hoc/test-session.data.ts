import {
  AnswerBody,
  AnswerResult,
  AnswerType,
  FlagResult,
  QuestionDetail,
  ReportQuestionBody,
  ResumeTest,
  SidebarQuestion,
  StepStatus,
  TestInfo,
  TestStatus,
  TestSummary,
} from '../api.types';
import SUBJECTS from './subjects.json';
import { TEST_QUESTIONS } from './test-questions.data';
import { RESUME_TEST_ID, findTest, setTestStatus } from './tests.data';

/**
 * "Máy chủ giả" của màn làm bài — giữ bài làm trong bộ nhớ suốt phiên.
 *
 * API thật lưu từng câu lên máy chủ (`POST /api/tests/sendanswer`), vào lại đề
 * thì đọc trạng thái từ máy chủ. Ở đây giữ trong `Map` để luồng đó chạy được
 * thật: trả lời rồi rời trang, quay lại vẫn thấy đáp án cũ; nộp xong thì danh
 * sách đề chuyển sang "Đã làm".
 *
 * Mốc thời gian là epoch GIÂY như mọi phần khác của `data/`.
 */

interface Session {
  testId: string;
  startTime: number;
  duration: number;
  answers: Map<string, string>;
  flags: Set<string>;
  current: string;
}

const sessions = new Map<string, Session>();

const now = (): number => Math.floor(Date.now() / 1000);

/** `stepId` mang theo `testId` — API chỉ gửi `stepId` ở vài endpoint. */
const stepIdOf = (testId: string, index: number): string => `${testId}~${index}`;
const testIdOfStep = (stepId: string): string => stepId.slice(0, stepId.lastIndexOf('~'));
const indexOfStep = (stepId: string): number => Number(stepId.slice(stepId.lastIndexOf('~') + 1));

function createSession(testId: string, duration: number, startTime: number): Session {
  const session: Session = {
    testId,
    startTime,
    duration,
    answers: new Map(),
    flags: new Set(),
    current: stepIdOf(testId, 0),
  };
  sessions.set(testId, session);
  return session;
}

/**
 * Đề đang làm dở của học sinh mẫu: 13/22 câu, còn 42 phút — khớp Figma.
 * Gieo lười ở lần đầu cần, để `resetTestSessions()` gieo lại được.
 */
function seedResumeSession(): void {
  if (sessions.has(RESUME_TEST_ID)) return;
  const test = findTest(RESUME_TEST_ID);
  if (!test || test.status !== TestStatus.Doing) return;
  const session = createSession(RESUME_TEST_ID, test.duration, now() - (test.duration - 42) * 60);
  for (let i = 0; i < 13; i++) session.answers.set(stepIdOf(RESUME_TEST_ID, i), `${i % 4}`);
  session.current = stepIdOf(RESUME_TEST_ID, 13);
}

function sessionOf(testId: string): Session {
  seedResumeSession();
  const session = sessions.get(testId);
  if (!session) throw new Error(`Chưa bắt đầu đề ${testId}`);
  return session;
}

function endTime(session: Session): number {
  return session.startTime + session.duration * 60;
}

function stepStatus(session: Session, stepId: string): StepStatus {
  const answered = session.answers.has(stepId);
  const flagged = session.flags.has(stepId);
  if (answered && flagged) return StepStatus.DoingAndReviewLater;
  if (flagged) return StepStatus.ReviewLater;
  return answered ? StepStatus.Doing : StepStatus.Todo;
}

/** Xoá mọi phiên — chỉ dùng trong spec. */
export function resetTestSessions(): void {
  sessions.clear();
}

/** Giả lập endpoint ĐỀ NGHỊ `GET /api/tests/doing`. */
export function resumeTest(): ResumeTest | null {
  seedResumeSession();
  const session = [...sessions.values()].find((s) => endTime(s) > now());
  const test = session && findTest(session.testId);
  if (!session || !test || test.status !== TestStatus.Doing) return null;
  const subject = SUBJECTS.find((s) => s.id === test.subjectId);
  return {
    testId: test.testId,
    title: test.title,
    subjectName: subject?.name ?? '',
    answered: session.answers.size,
    total: TEST_QUESTIONS.length,
    remainingMinutes: Math.max(0, Math.ceil((endTime(session) - now()) / 60)),
  };
}

/** `GET /api/tests/start/{testId}` — đề đang làm thì trả phiên cũ, không đếm lại giờ. */
export function startTest(testId: string): TestInfo {
  seedResumeSession();
  const test = findTest(testId);
  if (!test) throw new Error(`Không có đề ${testId}`);
  const existing = sessions.get(testId);
  const session =
    existing && test.status === TestStatus.Doing && endTime(existing) > now()
      ? existing
      : createSession(testId, test.duration, now());
  setTestStatus(testId, TestStatus.Doing);
  return {
    testId,
    title: test.title,
    duration: test.duration,
    countQuestion: TEST_QUESTIONS.length,
    startTime: session.startTime,
    currentIdQuestion: session.current,
  };
}

/** `GET /api/tests/questions/{testId}` */
export function sidebarQuestions(testId: string): SidebarQuestion[] {
  const session = sessionOf(testId);
  return TEST_QUESTIONS.map((_, index) => {
    const stepId = stepIdOf(testId, index);
    return { index, stepId, status: stepStatus(session, stepId) };
  });
}

/** `GET /api/tests/questions/detail/{testId}/{stepId}` */
export function questionDetail(testId: string, stepId: string): QuestionDetail {
  const session = sessionOf(testId);
  const index = indexOfStep(stepId);
  const source = TEST_QUESTIONS[index];
  if (!source) throw new Error(`Không có câu ${stepId}`);
  session.current = stepId;
  const last = TEST_QUESTIONS.length - 1;
  const answer = session.answers.get(stepId);
  return {
    stepId,
    stepNextId: stepIdOf(testId, Math.min(index + 1, last)),
    stepIndex: index,
    totalStep: TEST_QUESTIONS.length,
    numberQuestion: 13531556 + index,
    question: source.question,
    typeAnswer: AnswerType.SingleChoice,
    options: source.options.map((content, i) => ({ id: `${i}`, content })),
    userOptionId: answer ? [answer] : [],
    startTimeByTest: session.startTime,
    endTimeByTest: endTime(session),
    serverTime: now(),
  };
}

/** `POST /api/tests/sendanswer` */
export function sendAnswer(body: AnswerBody): AnswerResult {
  const session = sessionOf(testIdOfStep(body.stepId));
  const option = body.dataOptionId[0];
  if (body.isSkip || !option) session.answers.delete(body.stepId);
  else session.answers.set(body.stepId, option);
  const next = Math.min(indexOfStep(body.stepId) + 1, TEST_QUESTIONS.length - 1);
  return { status: 1, stepid: stepIdOf(session.testId, next) };
}

/** `GET /api/tests/reviewlater/{stepId}` — bật/tắt. */
export function toggleFlag(stepId: string): FlagResult {
  const session = sessionOf(testIdOfStep(stepId));
  const flagged = !session.flags.has(stepId);
  if (flagged) session.flags.add(stepId);
  else session.flags.delete(stepId);
  return { status: flagged ? 2 : 1, stepId };
}

/** `GET /api/tests/pause/{testId}` */
export function testSummary(testId: string): TestSummary {
  const session = sessionOf(testId);
  return {
    attempted: session.answers.size,
    unAttempted: TEST_QUESTIONS.length - session.answers.size,
    totalQuestion: TEST_QUESTIONS.length,
  };
}

/** `GET /api/tests/done/{testId}` — nộp bài. */
export function submitTest(testId: string): TestSummary {
  const summary = testSummary(testId);
  sessions.delete(testId);
  setTestStatus(testId, TestStatus.Finish);
  return summary;
}

/** `POST /api/question/report` */
export function reportQuestion(_body: ReportQuestionBody): { status: number } {
  return { status: 1 };
}

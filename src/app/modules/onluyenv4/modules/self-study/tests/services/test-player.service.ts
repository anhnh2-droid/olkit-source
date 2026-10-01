import { Injectable } from '@angular/core';
import { Observable, defer } from 'rxjs';
import {
  AnswerBody,
  AnswerResult,
  FlagResult,
  QuestionDetail,
  ReportQuestionBody,
  SidebarQuestion,
  TestInfo,
  TestSummary,
} from '../../../../data/api.types';
import { mockApi } from '../../../../data/mock.helper';
import {
  questionDetail,
  reportQuestion,
  sendAnswer,
  sidebarQuestions,
  startTest,
  submitTest,
  testSummary,
  toggleFlag,
} from '../../../../data/tu-hoc/test-session.data';

/**
 * Dữ liệu màn làm bài — nhóm `/api/tests/*`, đều trả object TRẦN.
 *
 * Mọi hàm bọc `defer`: lời gọi chỉ chạy khi đăng ký, lỗi của máy chủ giả đi
 * vào nhánh `error` của Observable như lỗi mạng thật, không ném thẳng ra.
 */
@Injectable({ providedIn: 'root' })
export class TestPlayerService {
  /** `GET /api/tests/start/{testId}` — đề đang làm thì tiếp phiên cũ. */
  start(testId: string): Observable<TestInfo> {
    return defer(() => mockApi(startTest(testId)));
  }

  /** `GET /api/tests/questions/{testId}` */
  getNavigator(testId: string): Observable<SidebarQuestion[]> {
    return defer(() => mockApi(sidebarQuestions(testId)));
  }

  /** `GET /api/tests/questions/detail/{testId}/{stepId}` */
  getQuestion(testId: string, stepId: string): Observable<QuestionDetail> {
    return defer(() => mockApi(questionDetail(testId, stepId)));
  }

  /** `POST /api/tests/sendanswer` */
  answer(body: AnswerBody): Observable<AnswerResult> {
    return defer(() => mockApi(sendAnswer(body)));
  }

  /** `GET /api/tests/reviewlater/{stepId}` — bật/tắt đánh dấu. */
  toggleFlag(stepId: string): Observable<FlagResult> {
    return defer(() => mockApi(toggleFlag(stepId)));
  }

  /** `GET /api/tests/pause/{testId}` */
  getSummary(testId: string): Observable<TestSummary> {
    return defer(() => mockApi(testSummary(testId)));
  }

  /** `GET /api/tests/done/{testId}` */
  submit(testId: string): Observable<TestSummary> {
    return defer(() => mockApi(submitTest(testId)));
  }

  /** `POST /api/question/report` */
  report(body: ReportQuestionBody): Observable<{ status: number }> {
    return defer(() => mockApi(reportQuestion(body)));
  }
}

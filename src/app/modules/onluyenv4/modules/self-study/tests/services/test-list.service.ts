import { Injectable } from '@angular/core';
import { Observable, defer, map } from 'rxjs';
import {
  ApiEnvelope,
  Province,
  ResumeTest,
  TestGroup,
  TestItem,
  TestListQuery,
  TestPage,
  TestSubject,
} from '../../../../data/api.types';
import { mockApi, mockEnvelope } from '../../../../data/mock.helper';
import PROVINCES from '../../../../data/tu-hoc/provinces.json';
import SUBJECTS from '../../../../data/tu-hoc/subjects.json';
import TEST_GROUPS from '../../../../data/tu-hoc/test-groups.json';
import { buildTestPage } from '../../../../data/tu-hoc/tests.data';
import { resumeTest } from '../../../../data/tu-hoc/test-session.data';

/**
 * Dữ liệu màn danh sách đề — `api-contract.md` mục 7.
 *
 * `defer` để dữ liệu giả tính LÚC ĐĂNG KÝ, không lúc gọi hàm: nộp bài xong
 * quay lại danh sách phải thấy trạng thái mới, như gọi mạng thật.
 *
 * Nối API thật: thay thân từng hàm bằng `this.http.get(...)`, giữ chữ ký.
 */
@Injectable({ providedIn: 'root' })
export class TestListService {
  /** `GET /api/test/subject/{gradeId}` — mảng trần. */
  getSubjects(): Observable<TestSubject[]> {
    return mockApi([...(SUBJECTS as TestSubject[])].sort((a, b) => a.order - b.order));
  }

  /** `GET /api/common/province` — mảng trần. */
  getProvinces(): Observable<Province[]> {
    return mockApi(PROVINCES as Province[]);
  }

  /** ĐỀ NGHỊ — backend chưa có danh sách nhóm đề. */
  getTestGroups(): Observable<TestGroup[]> {
    return mockApi(TEST_GROUPS as TestGroup[]);
  }

  /**
   * `GET /api/tests/config/{codeApp}/{subjectCode}` — BỌC `ApiEnvelope`, bóc ở
   * đây. Tổng lấy từ `totalRecords`, không từ độ dài trang.
   */
  getTests(query: TestListQuery): Observable<TestPage> {
    return defer(() => {
      const page = buildTestPage(query);
      return mockEnvelope(page.items, page.total);
    }).pipe(map((res: ApiEnvelope<TestItem[]>) => ({ items: res.data, total: res.totalRecords })));
  }

  /** ĐỀ NGHỊ `GET /api/tests/doing` — `null` khi không có đề dở. */
  getResumeTest(): Observable<ResumeTest | null> {
    return defer(() => mockApi(resumeTest()));
  }
}

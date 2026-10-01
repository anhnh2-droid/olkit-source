import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ClassStudentsReport,
  ClassTasksReport,
  TeacherReportClasses,
  TeacherReportContext,
} from '../../../data/api.types';
import { mockApi } from '../../../data/mock.helper';
import {
  StudentQuery,
  TEACHER_REPORT_CONTEXT,
  buildClassStudents,
  buildClassTasks,
  buildClassesReport,
} from '../../../data/bao-cao/teacher-report.data';

/**
 * Dữ liệu màn "Báo cáo giáo viên bộ môn" — bốn endpoint, xem
 * `docs/api-contract.md` mục 6.
 *
 * Cả bốn trả object TRẦN (không bọc `{ data }`), đúng như mẫu API của thiết
 * kế. Nên không có bước bóc vỏ ở đây.
 *
 * Khi nối API thật: thay thân từng hàm bằng `this.http.get(...)`, giữ chữ ký.
 * `subjectId` hiện không dùng tới vì dữ liệu giả chỉ có một môn, nhưng vẫn là
 * tham số — backend cần nó, và bỏ đi thì lúc nối HTTP phải sửa mọi nơi gọi.
 */
@Injectable({ providedIn: 'root' })
export class TeacherReportService {
  /** `GET /teacher/report/context` — một lần khi mở màn. */
  getContext(): Observable<TeacherReportContext> {
    return mockApi(TEACHER_REPORT_CONTEXT);
  }

  /** `GET /teacher/report/classes?subjectId&periodId` — khi mở màn và khi đổi kỳ. */
  getClasses(subjectId: string, periodId: string): Observable<TeacherReportClasses> {
    return mockApi(buildClassesReport(periodId));
  }

  /** `GET /teacher/report/class/{classId}/tasks?subjectId&periodId` */
  getClassTasks(
    classId: string,
    subjectId: string,
    periodId: string,
  ): Observable<ClassTasksReport> {
    return mockApi(buildClassTasks(classId, periodId));
  }

  /**
   * `GET /teacher/report/class/{classId}/students?subjectId&periodId&sort&weakOnly&page&pageSize`
   *
   * Lọc và sắp ở backend — danh sách phân trang, lọc ở giao diện thì chỉ lọc
   * được trang đang có.
   */
  getClassStudents(
    classId: string,
    subjectId: string,
    periodId: string,
    query: StudentQuery,
  ): Observable<ClassStudentsReport> {
    return mockApi(buildClassStudents(classId, periodId, query));
  }
}

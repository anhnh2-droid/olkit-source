import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  ApiEnvelope,
  Assignment,
  CourseProgress,
  Mission,
  PracticeReport,
  StreakReport,
  Subject,
  TrendingTestItem,
} from '../../../data/api.types';
import { mockApi, mockEnvelope } from '../../../data/mock.helper';
import PRACTICE_REPORT from '../../../data/dashboard/practice-report.json';
import SUBJECTS from '../../../data/dashboard/subjects.json';
import { ASSIGNMENTS } from '../../../data/dashboard/assignments.data';
import { COURSES } from '../../../data/dashboard/courses.data';
import { MISSIONS } from '../../../data/dashboard/missions.data';
import { STREAK_REPORT } from '../../../data/dashboard/streak.data';
import { TRENDING_TESTS } from '../../../data/dashboard/trending-tests.data';

/**
 * Dữ liệu cho trang chủ.
 *
 * ## Vì sao bóc vỏ bọc ngay ở đây
 *
 * Backend trả ba dạng khác nhau: có endpoint bọc `{ data }`, có endpoint trả
 * mảng trần (chi tiết ở `../../../docs/api-contract.md` mục 2). Nếu để component
 * tự bóc thì mỗi màn phải nhớ endpoint nào thuộc dạng nào, và hôm nào backend
 * đổi vỏ bọc là phải sửa khắp nơi.
 *
 * Service này **luôn trả dữ liệu đã bóc**. Component chỉ thấy `Assignment[]`,
 * không thấy `ApiEnvelope`.
 *
 * ## Khi nối API thật
 *
 * Thay thân từng hàm bằng `this.http.get(...)`, giữ nguyên chữ ký và phép
 * `map` bóc vỏ. Component không phải sửa gì.
 */
@Injectable({ providedIn: 'root' })
export class DashboardService {
  /** `GET /school-online/report/practice/grades` — object trần, không bọc. */
  getPracticeReport(): Observable<PracticeReport> {
    return mockApi(PRACTICE_REPORT as PracticeReport);
  }

  /**
   * Chuỗi ngày học — endpoint **ĐỀ NGHỊ**, backend chưa có.
   *
   * Đề xuất `GET /school-online/streak/current`, trả object trần. Xem
   * `../../../docs/api-contract.md`. Khai sẵn ở đây để component không phải
   * biết nó là dữ liệu giả; nối API thật thì chỉ thay thân hàm.
   */
  getStreak(): Observable<StreakReport> {
    return mockApi(STREAK_REPORT);
  }

  /**
   * Bài kiểm tra thịnh hành — endpoint **ĐỀ NGHỊ**, backend chưa có.
   *
   * Đề xuất `GET /school-online/exam/trending?limit=10`, trả mảng trần đã sắp
   * theo `attemptCount` giảm dần. Xem `../../../docs/api-contract.md` mục 4c.
   */
  getTrendingTests(): Observable<TrendingTestItem[]> {
    return mockApi(TRENDING_TESTS);
  }

  /** `GET /subject/{gradeId}` — mảng trần. */
  getSubjects(): Observable<Subject[]> {
    return mockApi(SUBJECTS as Subject[]);
  }

  /** `GET /school-online/assignment/assign-student-suggest` — bọc `{ data }`. */
  getAssignments(): Observable<Assignment[]> {
    return mockEnvelope(ASSIGNMENTS, ASSIGNMENTS.length).pipe(
      map((response: ApiEnvelope<Assignment[]>) => response.data),
    );
  }

  /** `GET /school-online/mission/list-mission-suggest` — mảng trần. */
  getMissions(): Observable<Mission[]> {
    return mockApi(MISSIONS);
  }

  /** `GET {ETS}Student/list-course-by-time` — bọc `{ data }`. */
  getCourses(): Observable<CourseProgress[]> {
    return mockEnvelope(COURSES, COURSES.length).pipe(
      map((response: ApiEnvelope<CourseProgress[]>) => response.data),
    );
  }
}

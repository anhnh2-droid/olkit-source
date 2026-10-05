import HOME from './home.json';
import { epochInDays } from '../../shared/utils/date';
import type { Assignment, TrendingTestItem } from '../../shared/models/home.types';

/**
 * Dữ liệu mẫu trang chủ học sinh — đọc `core/data/home.json`.
 *
 * Mốc thời gian trong JSON là ĐỘ LỆCH GIỜ so với bây giờ
 * (`timeStartInHours`, `timeEndInHours`), đổi ra epoch lúc đọc — ghim ngày thì
 * tháng sau mọi bài đều "Quá hạn". Mẫu phủ đủ 8 trạng thái bài tập.
 */
export const ASSIGNMENTS: Assignment[] = HOME.assignments.map(
  ({ timeStartInHours, timeEndInHours, ...a }) => ({
    ...a,
    status: a.status as Assignment['status'],
    assignmentType: a.assignmentType as Assignment['assignmentType'],
    timeStart: epochInDays(timeStartInHours / 24),
    timeEnd: epochInDays(timeEndInHours / 24),
  }),
);

/** Bài kiểm tra thịnh hành — đủ năm môn để bộ lọc môn có việc. */
export const TRENDING_TESTS: TrendingTestItem[] = HOME.trendingTests;

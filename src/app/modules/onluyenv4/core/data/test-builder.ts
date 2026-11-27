import TESTS from './tests.json';
import { TEST_SUBJECTS } from './subjects-data';
import type { TestItem, TestListQuery, TestPage } from '../../shared/models/test.types';
import { TestStatus } from '../../shared/models/test.types';

/**
 * Sinh danh sách đề từ `core/data/tests.json` + `core/data/subjects.json` — hàm
 * THUẦN, đồng bộ.
 *
 * Không liệt kê từng đề trong JSON: Toán 412 đề, cả 12 môn ~2.500 đề viết tay
 * thì không ai sửa nổi. Đề SINH theo chỉ số từ `schools × provinces ×
 * testGroups × durations` — không `Math.random()`: tải lại phải ra đúng đề cũ
 * ở đúng trang cũ, spec mới ổn định.
 *
 * Tỉnh và nhóm đề nằm trong `hashtags` dạng `tinh:<cityId>` · `nhom:<code>`.
 */

/** Đề đang làm dở của học sinh mẫu — trùng thẻ "Đề đang làm" ở hero. */
export const RESUME_TEST_ID = TESTS.resumeTest.testId;

/** Đề mẫu 1 phần — 10 MCQ đầu, chỉ Phần 1 (user chốt Q2 2026-11-20). */
export const ONE_SECTION_TEST_ID = TESTS.oneSectionTest.testId;

/** Trạng thái đề đã đổi trong phiên (bắt đầu, nộp) — store truyền vào. */
export type StatusOverrides = ReadonlyMap<string, TestStatus>;

/** "Đề giữa học kì 1" → "Đề kiểm tra giữa học kì 1"; tên đã có "kiểm tra" giữ nguyên. */
function titlePrefix(groupName: string): string {
  return groupName.startsWith('Đề kiểm tra')
    ? groupName
    : groupName.replace(/^Đề /, 'Đề kiểm tra ');
}

/** Trạng thái gốc: đa số chưa làm, cứ 7 đề có 1 đề đã làm, đề mẫu đang làm. */
function baseStatus(testId: string, index: number): TestStatus {
  if (testId === RESUME_TEST_ID) return TestStatus.Doing;
  if (index % 7 === 3) return TestStatus.Finish;
  return TestStatus.Todo;
}

function buildTest(subjectId: string, index: number): TestItem {
  const testId = `${subjectId}-${index}`;
  const group = TESTS.testGroups[index % TESTS.testGroups.length];
  const province = TESTS.provinces[index % TESTS.provinces.length];
  const school = TESTS.schools[index % TESTS.schools.length];
  const isResume = testId === RESUME_TEST_ID;
  const isOneSection = testId === ONE_SECTION_TEST_ID;
  return {
    testId,
    title: isResume
      ? TESTS.resumeTest.title
      : isOneSection
        ? TESTS.oneSectionTest.title
        : `${titlePrefix(group.name)} - THPT ${school} - ${province.cityName} năm 25-26`,
    subjectId,
    duration: isOneSection
      ? TESTS.oneSectionTest.duration
      : TESTS.durations[index % TESTS.durations.length],
    status: baseStatus(testId, index),
    hashtags: isResume
      ? TESTS.resumeTest.hashtags
      : isOneSection
        ? TESTS.oneSectionTest.hashtags
        : [`tinh:${province.cityId}`, `nhom:${group.code}`],
    isAccess: true,
  };
}

const cache = new Map<string, TestItem[]>();

function testsOf(subjectId: string, overrides: StatusOverrides): TestItem[] {
  const subject = TEST_SUBJECTS.find((s) => s.id === subjectId);
  if (!subject) return [];
  if (!cache.has(subjectId)) {
    cache.set(
      subjectId,
      Array.from({ length: subject.count }, (_, i) => buildTest(subjectId, i)),
    );
  }
  return cache.get(subjectId)!.map((t) => ({ ...t, status: overrides.get(t.testId) ?? t.status }));
}

/** Tìm một đề theo id, mọi môn. */
export function findTest(
  testId: string,
  overrides: StatusOverrides = new Map(),
): TestItem | undefined {
  const subjectId = testId.slice(0, testId.lastIndexOf('-'));
  return testsOf(subjectId, overrides).find((t) => t.testId === testId);
}

/** So khớp không dấu, không phân biệt hoa thường — học sinh hay gõ "cuoi ki". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function matches(test: TestItem, query: TestListQuery): boolean {
  if (query.province && !test.hashtags.includes(`tinh:${query.province}`)) return false;
  if (query.group && !test.hashtags.includes(`nhom:${query.group}`)) return false;
  if (query.status !== null && test.status !== query.status) return false;
  if (query.q && !normalize(test.title).includes(normalize(query.q.trim()))) return false;
  return true;
}

/** Một trang đề đã lọc. */
export function buildTestPage(
  query: TestListQuery,
  overrides: StatusOverrides = new Map(),
): TestPage {
  const filtered = testsOf(query.subjectId, overrides).filter((t) => matches(t, query));
  const start = (query.pageIndex - 1) * query.pageSize;
  return { items: filtered.slice(start, start + query.pageSize), total: filtered.length };
}

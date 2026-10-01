import { TestItem, TestListQuery, TestPage, TestStatus, TestSubject } from '../api.types';
import PROVINCES from './provinces.json';
import SUBJECTS from './subjects.json';
import TEST_GROUPS from './test-groups.json';

/**
 * Danh sách đề giả — SINH ra cho đủ số đề từng môn (Toán 412 đề…).
 *
 * Sinh bằng phép tính trên chỉ số chứ không `Math.random()`: tải lại trang
 * phải ra đúng đề cũ ở đúng trang cũ, nếu không bộ lọc và phân trang không
 * kiểm được bằng mắt, còn spec thì lúc xanh lúc đỏ.
 *
 * Tỉnh và nhóm đề nằm trong `hashtags` dạng `tinh:<cityId>` · `nhom:<code>` —
 * cách backend gắn thật là SUY ĐOÁN (`api-contract.md` mục 7).
 */

const SCHOOLS = [
  'Lê Hồng Phong',
  'Nguyễn Khuyến',
  'Chu Văn An',
  'Chuyên Lương Văn Tụy',
  'Châu Văn Liêm',
  'Phú Quốc',
  'Trần Phú',
  'Nguyễn Trãi',
  'Lê Quý Đôn',
  'Phan Bội Châu',
  'Hùng Vương',
];

const DURATIONS = [45, 60, 90, 120];

/** Đề đang làm dở của học sinh mẫu — trùng với thẻ "Đề đang làm" ở hero. */
export const RESUME_TEST_ID = 'TOANTHPT-0';

/** Trạng thái bị ghi đè khi học sinh làm bài trong phiên (xem `test-session.data.ts`). */
const statusOverrides = new Map<string, TestStatus>();

export function setTestStatus(testId: string, status: TestStatus): void {
  statusOverrides.set(testId, status);
}

export function resetTestStatuses(): void {
  statusOverrides.clear();
}

/** Trạng thái gốc: đa số chưa làm, cứ 7 đề có 1 đề đã làm, đề đầu Toán đang làm. */
function baseStatus(testId: string, index: number): TestStatus {
  if (testId === RESUME_TEST_ID) return TestStatus.Doing;
  if (index % 7 === 3) return TestStatus.Finish;
  return TestStatus.Todo;
}

/** "Đề giữa học kì 1" → "Đề kiểm tra giữa học kì 1"; tên đã có "kiểm tra" giữ nguyên. */
function titlePrefix(groupName: string): string {
  return groupName.startsWith('Đề kiểm tra')
    ? groupName
    : groupName.replace(/^Đề /, 'Đề kiểm tra ');
}

function buildTest(subject: TestSubject, index: number): TestItem {
  const group = TEST_GROUPS[index % TEST_GROUPS.length];
  const province = PROVINCES[index % PROVINCES.length];
  const school = SCHOOLS[index % SCHOOLS.length];
  const testId = `${subject.id}-${index}`;
  const title =
    testId === RESUME_TEST_ID
      ? 'Đề kiểm tra cuối học kì 1 - THPT Nguyễn Khuyến - An Giang năm 25-26'
      : `${titlePrefix(group.name)} - THPT ${school} - ${province.cityName} năm 25-26`;
  return {
    testId,
    title,
    subjectId: subject.id,
    duration: DURATIONS[index % DURATIONS.length],
    status: baseStatus(testId, index),
    // Đề mẫu Figma là THPT Nguyễn Khuyến – An Giang, cuối kì 1: gắn đúng thẻ để
    // lọc "Hà Nội" không lòi ra một đề An Giang.
    hashtags:
      testId === RESUME_TEST_ID
        ? ['tinh:89', 'nhom:CUOI_HK1']
        : [`tinh:${province.cityId}`, `nhom:${group.code}`],
    isAccess: true,
  };
}

const cache = new Map<string, TestItem[]>();

function testsOf(subjectId: string): TestItem[] {
  const subject = (SUBJECTS as TestSubject[]).find((s) => s.id === subjectId);
  if (!subject) return [];
  if (!cache.has(subjectId)) {
    cache.set(
      subjectId,
      Array.from({ length: subject.count }, (_, i) => buildTest(subject, i)),
    );
  }
  return cache.get(subjectId)!.map((t) => ({
    ...t,
    status: statusOverrides.get(t.testId) ?? t.status,
  }));
}

/** Tìm một đề theo id, mọi môn. */
export function findTest(testId: string): TestItem | undefined {
  const subjectId = testId.slice(0, testId.lastIndexOf('-'));
  return testsOf(subjectId).find((t) => t.testId === testId);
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

/** Một trang đề đã lọc — giả lập `GET /api/tests/config/...` phía máy chủ. */
export function buildTestPage(query: TestListQuery): TestPage {
  const filtered = testsOf(query.subjectId).filter((t) => matches(t, query));
  const start = (query.pageIndex - 1) * query.pageSize;
  return { items: filtered.slice(start, start + query.pageSize), total: filtered.length };
}

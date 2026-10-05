import { describe, expect, it } from 'vitest';
import { RESUME_TEST_ID, buildTestPage, findTest } from './test-builder';
import { type TestListQuery, TestStatus } from '../../shared/models/test.types';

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

describe('test-builder — sinh đề từ tests.json', () => {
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

  it('đề mẫu An Giang không lọt vào bộ lọc Hà Nội', () => {
    const page = buildTestPage(query({ province: '1', pageSize: 500 }));
    expect(page.items.some((t) => t.testId === RESUME_TEST_ID)).toBe(false);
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

  it('trạng thái đổi trong phiên (overrides) được tính vào', () => {
    const overrides = new Map([['TOANTHPT-1', TestStatus.Finish]]);
    expect(findTest('TOANTHPT-1', overrides)?.status).toBe(TestStatus.Finish);
    expect(findTest('TOANTHPT-1')?.status).toBe(TestStatus.Todo);
  });

  it('cùng truy vấn luôn ra cùng kết quả — tải lại không nhảy', () => {
    expect(buildTestPage(query({ pageIndex: 3 }))).toEqual(buildTestPage(query({ pageIndex: 3 })));
  });

  it('môn không tồn tại ra trang rỗng, không ném lỗi', () => {
    expect(buildTestPage(query({ subjectId: 'KHONGCO' }))).toEqual({ items: [], total: 0 });
  });
});

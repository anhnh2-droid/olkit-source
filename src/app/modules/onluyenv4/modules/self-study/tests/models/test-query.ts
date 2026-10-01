import type { ParamMap, Params } from '@angular/router';
import { TestListQuery, TestStatus } from '../../../../data/api.types';

/** Kiểu xem danh sách đề. */
export type TestViewMode = 'grid' | 'table';

/** Bộ lọc của màn danh sách, trừ môn học (môn nằm trên đường dẫn). */
export interface TestFilters {
  province: string;
  group: string;
  status: TestStatus | null;
  q: string;
  page: number;
  pageSize: number;
  view: TestViewMode;
}

export const PAGE_SIZES = [20, 50] as const;

export const DEFAULT_FILTERS: TestFilters = {
  province: '',
  group: '',
  status: null,
  q: '',
  page: 1,
  pageSize: PAGE_SIZES[0],
  view: 'grid',
};

/**
 * Tên tham số trên đường dẫn — tiếng Việt không dấu vì học sinh nhìn thấy nó
 * khi chia sẻ link. Tên thuộc tính trong mã vẫn tiếng Anh.
 */
const KEY = {
  province: 'province',
  group: 'group',
  status: 'status',
  q: 'q',
  page: 'page',
  pageSize: 'size',
  view: 'view',
} as const;

const STATUS_VALUES = new Set<number>([TestStatus.Todo, TestStatus.Doing, TestStatus.Finish]);

function positiveInt(raw: string | null, fallback: number): number {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

/**
 * Đọc bộ lọc từ query string. Giá trị lạ (link sửa tay, link cũ) về mặc định
 * chứ không ném lỗi — trang vẫn mở được.
 */
export function readFilters(params: ParamMap): TestFilters {
  const status = params.get(KEY.status);
  const pageSize = positiveInt(params.get(KEY.pageSize), DEFAULT_FILTERS.pageSize);
  return {
    province: params.get(KEY.province) ?? '',
    group: params.get(KEY.group) ?? '',
    status:
      status !== null && STATUS_VALUES.has(Number(status)) ? (Number(status) as TestStatus) : null,
    q: params.get(KEY.q) ?? '',
    page: positiveInt(params.get(KEY.page), 1),
    pageSize: (PAGE_SIZES as readonly number[]).includes(pageSize)
      ? pageSize
      : DEFAULT_FILTERS.pageSize,
    view: params.get(KEY.view) === 'table' ? 'table' : 'grid',
  };
}

/**
 * Ghi bộ lọc ra query string — chỉ ghi giá trị KHÁC mặc định để link gọn.
 * Trả `null` cho khoá mặc định để `router.navigate(..., { queryParamsHandling:
 * 'merge' })` xoá nó khỏi đường dẫn.
 */
export function writeFilters(filters: TestFilters): Params {
  const params: Params = {};
  for (const key of Object.keys(KEY) as (keyof TestFilters)[]) {
    const value = filters[key];
    params[KEY[key]] = value === DEFAULT_FILTERS[key] ? null : String(value);
  }
  return params;
}

/** Bộ lọc giao diện → truy vấn gửi service. */
export function toQuery(subjectId: string, filters: TestFilters): TestListQuery {
  return {
    subjectId,
    province: filters.province,
    group: filters.group,
    status: filters.status,
    q: filters.q,
    pageIndex: filters.page,
    pageSize: filters.pageSize,
  };
}

import { convertToParamMap } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { TestStatus } from '../../../../data/api.types';
import { DEFAULT_FILTERS, readFilters, toQuery, writeFilters } from './test-query';

describe('test-query', () => {
  it('đường dẫn trống ra bộ lọc mặc định', () => {
    expect(readFilters(convertToParamMap({}))).toEqual(DEFAULT_FILTERS);
  });

  it('ghi rồi đọc lại ra đúng bộ lọc cũ', () => {
    const filters = {
      province: '1',
      group: 'CUOI_HK1',
      status: TestStatus.Finish,
      q: 'nguyen khuyen',
      page: 3,
      pageSize: 50,
      view: 'table' as const,
    };
    const params = writeFilters(filters);
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== null));
    expect(readFilters(convertToParamMap(clean))).toEqual(filters);
  });

  it('giá trị mặc định ghi thành null để xoá khỏi đường dẫn', () => {
    const params = writeFilters(DEFAULT_FILTERS);
    expect(Object.values(params).every((v) => v === null)).toBe(true);
  });

  it('dùng tên tham số tiếng Việt không dấu', () => {
    const params = writeFilters({ ...DEFAULT_FILTERS, province: '1', page: 2 });
    expect(params['tinh']).toBe('1');
    expect(params['trang']).toBe('2');
  });

  it('giá trị lạ trên link sửa tay thì về mặc định, không ném lỗi', () => {
    const f = readFilters(
      convertToParamMap({ trang: '-4', so: '999', trangThai: '6', xem: 'lol' }),
    );
    expect(f.page).toBe(1);
    expect(f.pageSize).toBe(DEFAULT_FILTERS.pageSize);
    expect(f.status).toBeNull();
    expect(f.view).toBe('grid');
  });

  it('trạng thái 0 (Chưa làm) không bị coi là rỗng', () => {
    expect(readFilters(convertToParamMap({ trangThai: '0' })).status).toBe(TestStatus.Todo);
  });

  it('chuyển sang truy vấn API đúng tên trường', () => {
    const q = toQuery('TOANTHPT', { ...DEFAULT_FILTERS, page: 2 });
    expect(q).toMatchObject({ subjectId: 'TOANTHPT', pageIndex: 2, pageSize: 20, status: null });
  });
});

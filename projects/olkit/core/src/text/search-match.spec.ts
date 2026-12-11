import { describe, expect, it } from 'vitest';
import { matchesSearch } from './search-match';

describe('matchesSearch', () => {
  it('tìm được tên lớp có dấu `-` giữa các từ, bất kể dấu cách/hoa thường', () => {
    expect(matchesSearch('10 LÝ - HÓA', '10 ly hoa')).toBe(true);
    expect(matchesSearch('10 LÝ - HÓA', '10 ly-hoa')).toBe(true);
    expect(matchesSearch('10 LÝ - HÓA', '10 LY HOA')).toBe(true);
  });

  it('tìm được bằng chữ cái đầu của các từ liền nhau', () => {
    expect(matchesSearch('12 SONG NGỮ', '12 sn')).toBe(true);
    expect(matchesSearch('12 SONG NGỮ', '12 song ngu')).toBe(true);
  });

  it('giữ hành vi chuỗi con cũ', () => {
    expect(matchesSearch('10A2', '10a')).toBe(true);
    expect(matchesSearch('10A2', 'a2')).toBe(true);
  });

  it('xử lý `đ`', () => {
    expect(matchesSearch('Đặng', 'dang')).toBe(true);
  });

  it('không khớp khi có từ không tìm thấy', () => {
    expect(matchesSearch('12 SONG NGỮ', '12 sx')).toBe(false);
    expect(matchesSearch('10 LÝ - HÓA', '11 ly')).toBe(false);
  });

  it('query rỗng hoặc chỉ có khoảng trắng luôn khớp', () => {
    expect(matchesSearch('10A2', '')).toBe(true);
    expect(matchesSearch('10A2', '   ')).toBe(true);
  });

  it('nhãn null/undefined được coi như chuỗi rỗng', () => {
    expect(matchesSearch(undefined as unknown as string, '')).toBe(true);
    expect(matchesSearch(null as unknown as string, 'a')).toBe(false);
  });
});

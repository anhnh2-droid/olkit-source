import { describe, expect, it } from 'vitest';
import { profileInitials } from './profile-format';

describe('profileInitials', () => {
  it('lấy chữ đầu của tên, viết hoa', () => {
    expect(profileInitials('Nguyễn Minh Anh')).toBe('N');
    expect(profileInitials('đặng Văn A')).toBe('Đ');
  });

  it('bỏ khoảng trắng đầu', () => {
    expect(profileInitials('   minh')).toBe('M');
  });

  it('tên rỗng hoặc toàn khoảng trắng → "?"', () => {
    expect(profileInitials('')).toBe('?');
    expect(profileInitials('   ')).toBe('?');
  });
});

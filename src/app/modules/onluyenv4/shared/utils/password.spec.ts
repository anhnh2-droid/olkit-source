import { describe, expect, it } from 'vitest';
import {
  MIN_PASSWORD_LENGTH,
  SUGGESTED_PASSWORD_LENGTH,
  checkPasswordChange,
  generatePassword,
  passwordMessage,
} from './password';

/**
 * Mật khẩu đề xuất: đủ độ dài, đủ ba loại ký tự, không ký tự dễ nhầm, mỗi lần
 * một khác. Tin nhắn Zalo có đủ tên, tài khoản, mật khẩu.
 */
describe('password', () => {
  it('đối chứng dương: mặc định 8 ký tự, có hoa, thường, số', () => {
    const p = generatePassword();

    expect(p).toHaveLength(SUGGESTED_PASSWORD_LENGTH);
    expect(p).toMatch(/[A-Z]/);
    expect(p).toMatch(/[a-z]/);
    expect(p).toMatch(/[0-9]/);
  });

  it('không có ký tự dễ nhầm 0 O o 1 l I, qua 500 lần sinh', () => {
    for (let i = 0; i < 500; i++) expect(generatePassword()).not.toMatch(/[0Oo1lI]/);
  });

  it('vẫn đủ ba loại ký tự khi hàm ngẫu nhiên luôn trả 0', () => {
    const p = generatePassword(8, () => 0);

    expect(p).toMatch(/[A-Z]/);
    expect(p).toMatch(/[a-z]/);
    expect(p).toMatch(/[2-9]/);
  });

  it('độ dài theo tham số, tối thiểu 3', () => {
    expect(generatePassword(12)).toHaveLength(12);
    expect(generatePassword(1)).toHaveLength(3);
  });

  it('hai lần sinh liên tiếp khác nhau', () => {
    expect(generatePassword()).not.toBe(generatePassword());
  });

  it('tin nhắn Zalo có tên, tài khoản và mật khẩu, mỗi ý một dòng', () => {
    const msg = passwordMessage(
      { name: 'Nguyễn Văn An', account: 'nguyenvanan.6a1@onluyen.vn' },
      'Ab3dEf7h',
    );

    expect(msg.split('\n')).toEqual([
      '[Ôn Luyện] Mật khẩu mới của học sinh Nguyễn Văn An',
      'Tài khoản: nguyenvanan.6a1@onluyen.vn',
      'Mật khẩu: Ab3dEf7h',
      'Đăng nhập tại onluyen.vn và đổi lại mật khẩu nếu cần.',
    ]);
  });
});

describe('checkPasswordChange — popup Đổi mật khẩu', () => {
  const ok = { current: 'cu123456', next: 'moi12345', confirm: 'moi12345' };

  it('đối chứng dương: hợp lệ thì không lỗi', () => {
    expect(checkPasswordChange(ok)).toEqual({});
  });

  it('bỏ trống cả ba: mỗi ô một lỗi', () => {
    expect(Object.keys(checkPasswordChange({ current: '', next: '', confirm: '' })).sort()).toEqual(
      ['confirm', 'current', 'next'],
    );
  });

  it(`mật khẩu mới < ${MIN_PASSWORD_LENGTH} ký tự`, () => {
    expect(checkPasswordChange({ ...ok, next: 'a1b2', confirm: 'a1b2' }).next).toContain(
      `${MIN_PASSWORD_LENGTH} ký tự`,
    );
  });

  it('mật khẩu mới thiếu chữ hoặc thiếu số', () => {
    expect(checkPasswordChange({ ...ok, next: '12345678', confirm: '12345678' }).next).toContain(
      'chữ và số',
    );
    expect(checkPasswordChange({ ...ok, next: 'abcdefgh', confirm: 'abcdefgh' }).next).toContain(
      'chữ và số',
    );
  });

  it('mật khẩu mới trùng mật khẩu hiện tại', () => {
    expect(
      checkPasswordChange({ current: 'abc12345', next: 'abc12345', confirm: 'abc12345' }).next,
    ).toContain('khác');
  });

  it('nhập lại không khớp — chỉ ô nhập lại báo lỗi', () => {
    expect(checkPasswordChange({ ...ok, confirm: 'moi12346' })).toEqual({
      confirm: 'Mật khẩu nhập lại không khớp.',
    });
  });
});

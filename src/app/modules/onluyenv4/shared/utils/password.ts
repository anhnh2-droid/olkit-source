/**
 * Mật khẩu đề xuất khi giáo viên đổi mật khẩu cho học sinh — hàm thuần.
 *
 * Bỏ ký tự dễ nhầm khi đọc qua tin nhắn / đọc to (`0 O o`, `1 l I`): học
 * sinh và phụ huynh gõ lại từ tin Zalo trên điện thoại.
 */
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWER = 'abcdefghijkmnpqrstuvwxyz';
const DIGIT = '23456789';
const ALL = UPPER + LOWER + DIGIT;

/** Độ dài mặc định — đủ ≥ 6 ký tự của luật đổi mật khẩu, vẫn dễ gõ. */
export const SUGGESTED_PASSWORD_LENGTH = 8;

/** Số ngẫu nhiên trong [0, 1) — mặc định từ `crypto`, test truyền hàm cố định. */
export type RandomFn = () => number;

const cryptoRandom: RandomFn = () => {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] / 2 ** 32;
};

const pick = (chars: string, rand: RandomFn) => chars[Math.floor(rand() * chars.length)];

/**
 * Mật khẩu `length` ký tự, chắc chắn có đủ chữ hoa, chữ thường và số; vị trí
 * ba ký tự bắt buộc được xáo trộn (không luôn đứng đầu).
 */
export function generatePassword(
  length = SUGGESTED_PASSWORD_LENGTH,
  rand: RandomFn = cryptoRandom,
): string {
  const n = Math.max(length, 3);
  const chars = [pick(UPPER, rand), pick(LOWER, rand), pick(DIGIT, rand)];
  while (chars.length < n) chars.push(pick(ALL, rand));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

/** Tin nhắn dán vào Zalo gửi học sinh / phụ huynh. */
export function passwordMessage(
  student: { name: string; account: string },
  password: string,
): string {
  return [
    `[Ôn Luyện] Mật khẩu mới của học sinh ${student.name}`,
    `Tài khoản: ${student.account}`,
    `Mật khẩu: ${password}`,
    'Đăng nhập tại onluyen.vn và đổi lại mật khẩu nếu cần.',
  ].join('\n');
}

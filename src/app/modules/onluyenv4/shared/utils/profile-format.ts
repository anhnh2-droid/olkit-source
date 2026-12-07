/** Chữ cái hiển thị trong ô avatar trang Hồ sơ — chữ đầu của tên, viết hoa; tên rỗng → "?". */
export function profileInitials(name: string): string {
  const first = name.trim().charAt(0);
  return first ? first.toUpperCase() : '?';
}

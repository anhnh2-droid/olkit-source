/**
 * Số giả ngẫu nhiên 0–1 có hạt — cùng đầu vào luôn cùng kết quả.
 *
 * Bộ sinh dữ liệu mẫu (`data/*-builder.ts`) dùng thay `Math.random()`: tải lại
 * trang phải ra đúng dữ liệu cũ, test mới viết được số cụ thể.
 */
export function seeded(a: number, b: number, c: number): number {
  const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return x - Math.floor(x);
}

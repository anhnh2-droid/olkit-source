/**
 * Bỏ dấu tiếng Việt để gõ không dấu vẫn tìm ra.
 *
 * Phải xử lý `đ`/`Đ` riêng: chúng KHÔNG phải `d` cộng dấu phụ nên `NFD` không
 * tách ra được, `đăng nhập` sẽ không khớp `dang nhap` nếu bỏ bước này.
 *
 * Dùng chung cho mọi ô có tìm kiếm (`ol-command`, `ol-select`); `ol-command`
 * export lại để giữ API công khai từ 1.1.1.
 */
export function stripDiacritics(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
}

/**
 * Cấu hình môi trường phát triển của onluyenv4.
 *
 * Đặt trong module (không ở `src/environments/`) để không sửa ngoài module.
 * Hệ quả: chưa có `fileReplacements` — bản build production vẫn dùng file này.
 * Khi có backend thật, thêm `fileReplacements` trong `angular.json` để thay
 * bằng `environment.prod.ts`.
 *
 * `apiUrl` rỗng: chưa có backend, màn vẫn đọc dữ liệu mẫu ở `core/data/`.
 */
export const environment = {
  production: false,
  apiUrl: '',
} as const;

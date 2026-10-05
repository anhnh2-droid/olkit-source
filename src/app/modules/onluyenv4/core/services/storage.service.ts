import { Injectable } from '@angular/core';

/**
 * Bọc `localStorage`.
 *
 * Mọi lần đọc/ghi đặt trong try/catch: chế độ ẩn danh, trình duyệt chặn dữ
 * liệu trang, hoặc hết hạn mức đều làm `localStorage` ném lỗi. Ứng dụng phải
 * chạy tiếp như khi kho trống, không vỡ cả màn vì một lần ghi hỏng.
 *
 * Giá trị lưu dạng JSON, nên đọc ra đúng kiểu đã ghi.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private static readonly PREFIX = 'onluyenv4.';

  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(StorageService.PREFIX + key);
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(StorageService.PREFIX + key, JSON.stringify(value));
    } catch {
      // kho không ghi được — bỏ qua, giá trị chỉ sống trong phiên
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(StorageService.PREFIX + key);
    } catch {
      // như trên
    }
  }
}

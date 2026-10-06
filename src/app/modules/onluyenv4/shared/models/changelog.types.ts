/**
 * Nhật ký thay đổi của app Ôn Luyện v4 — dữ liệu ở `core/data/changelog.json`,
 * hiện ở popup "Có gì mới" (menu tài khoản).
 */

/** `added` thêm chức năng · `changed` sửa / đổi cách làm · `fixed` sửa lỗi. */
export type ChangeType = 'added' | 'changed' | 'fixed';

export const CHANGE_TYPE_LABELS: Record<ChangeType, string> = {
  added: 'Thêm',
  changed: 'Thay đổi',
  fixed: 'Sửa lỗi',
};

/** Một thay đổi: làm gì, ở commit nào, đụng những file nào (đường dẫn tính từ gốc module). */
export interface ChangeEntry {
  type: ChangeType;
  text: string;
  /** Chi tiết từng ý: làm gì, vì sao, đo được gì (phần thân commit). */
  details?: string[];
  /** 8 ký tự đầu mã commit; bỏ trống khi chưa commit. */
  commit?: string;
  files: string[];
}

/** Một phiên bản app. `olkit` là phiên bản thư viện đi kèm. */
export interface Release {
  version: string;
  date: string;
  olkit: string;
  summary: string;
  changes: ChangeEntry[];
}

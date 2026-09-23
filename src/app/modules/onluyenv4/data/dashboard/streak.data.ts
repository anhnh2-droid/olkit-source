import { StreakReport } from '../api.types';

/**
 * Chuỗi ngày học — endpoint ĐỀ NGHỊ, backend chưa có.
 *
 * Xem `docs/api-contract.md`. Đề xuất `GET /school-online/streak/current`.
 *
 * ## Vì sao sinh ngày lúc chạy thay vì ghi cứng bảy chuỗi
 *
 * Ghi cứng `'2026-09-18'` thì hôm nay không bao giờ trùng ngày cuối, ô "Nay"
 * không bao giờ sáng, và nhánh đánh dấu hôm nay sẽ không được kiểm lần nào.
 * Sinh từ đồng hồ thì mock luôn khớp ngày thật — đúng cách API thật cư xử.
 *
 * Bản ghi có một ngày `isDone: false` **xen giữa** (T7 và CN) là cố ý: chuỗi
 * thật hay bị đứt cuối tuần, và không có ca đó thì nhánh vẽ ô "chưa học" cùng
 * cách tính "chuỗi tính tới hôm nay" đều không bao giờ chạy.
 */
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  // `sv-SE` cho đúng dạng `YYYY-MM-DD` mà không phải tự ghép chuỗi và không
  // lệch một ngày như `toISOString()` (hàm đó quy về UTC).
  return d.toLocaleDateString('sv-SE');
}

/**
 * Bảy ngày gần nhất, cũ nhất trước. Hôm nay là phần tử cuối.
 *
 * Bốn ngày đầu đã học, hai ngày cuối tuần nghỉ, hôm nay đã học lại — nên
 * `currentStreak` là **1**, khớp ảnh Figma ("Chuỗi 1 ngày").
 */
export const STREAK_REPORT: StreakReport = {
  currentStreak: 1,
  longestStreak: 12,
  days: [
    { date: daysAgo(6), isDone: true },
    { date: daysAgo(5), isDone: true },
    { date: daysAgo(4), isDone: true },
    { date: daysAgo(3), isDone: true },
    { date: daysAgo(2), isDone: false },
    { date: daysAgo(1), isDone: false },
    { date: daysAgo(0), isDone: true },
  ],
};

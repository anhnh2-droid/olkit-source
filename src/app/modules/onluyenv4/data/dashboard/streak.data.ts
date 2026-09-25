import { StreakDayItem, StreakReport } from '../api.types';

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
/**
 * Một ngày có phải ngày nghỉ không. Xem chú thích `STREAK_HISTORY` bên dưới.
 */
function isRestDay(daysAgoCount: number): boolean {
  // Bảy ngày gần nhất: bốn ngày học, hai ngày nghỉ cuối tuần, hôm nay học lại.
  const RECENT = [true, true, true, true, false, false, true];
  if (daysAgoCount <= 6) return !RECENT[6 - daysAgoCount];
  if (daysAgoCount >= 62 && daysAgoCount <= 75) return true;
  return new Date(daysAgo(daysAgoCount)).getDay() === 0;
}

/** 90 ngày gần nhất, cũ nhất trước. */
function buildHistory(): StreakDayItem[] {
  return Array.from({ length: 90 }, (_, i) => {
    const daysAgoCount = 89 - i;
    return { date: daysAgo(daysAgoCount), isDone: !isRestDay(daysAgoCount) };
  });
}

/** Chuỗi ngày học liên tiếp dài nhất trong một mảng ngày. */
function longestStreakIn(days: StreakDayItem[]): number {
  let current = 0;
  let longest = 0;
  for (const day of days) {
    current = day.isDone ? current + 1 : 0;
    longest = Math.max(longest, current);
  }
  return longest;
}

export const STREAK_REPORT: StreakReport = {
  currentStreak: 1,
  /**
   * TÍNH từ `STREAK_HISTORY`, không ghim số.
   *
   * Ghim `9` thì spec đỏ theo LỊCH: dữ liệu giả sinh từ đồng hồ, nên chuỗi dài
   * nhất đổi theo hôm nay là thứ mấy — đo được 9 ngày 2026-09-25 rồi 10 ngày
   * 2026-09-26. Một con số đúng hôm nay sai vào ngày mai là nợ chờ sẵn.
   */
  longestStreak: longestStreakIn(buildHistory()),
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

/**
 * Lịch sử 90 ngày cho TRANG chuỗi ngày học (`/chuoi-ngay-hoc`).
 *
 * ## Vì sao tách khỏi `STREAK_REPORT` thay vì nới nó ra 90 ngày
 *
 * Header nạp `STREAK_REPORT` ở MỌI màn. Nhồi 90 phần tử vào đó là bắt mọi
 * người dùng tải dữ liệu mà 89/90 phần tử chỉ một trang dùng tới. Hai hằng
 * số, hai endpoint — đúng cách backend sẽ chia.
 *
 * ## Hình dạng dữ liệu cố ý
 *
 * Mảng sinh theo quy tắc chứ không ghi tay 90 dòng, nhưng KHÔNG ngẫu nhiên:
 * `Math.random()` làm mỗi lần tải ra một lịch khác, ảnh chụp so sánh vô dụng
 * và lỗi "vẽ sai ô" biến mất khi tải lại. Quy tắc dưới đây tất định:
 *
 * - nghỉ Chủ nhật (`getDay() === 0`) — ai cũng có ngày nghỉ, và ô trống nằm
 *   rải đều làm lộ lỗi căn lịch theo cột
 * - nghỉ thêm một đợt DÀI ở ngày thứ 62-75 — để nhánh "chuỗi đứt" có dữ liệu,
 *   và để `longestStreak` lớn hơn `currentStreak` một cách nhìn thấy được
 * - đợt nghỉ đó nằm trong quãng XA (ngày 62-75 tính ngược), nên "30 ngày gần
 *   nhất" và "30 ngày xa nhất" ra hai con số KHÁC nhau. Bản đầu đặt nó ở ngày
 *   40-46: cả hai quãng cùng ra 25, và phép đo cắt nhầm đầu/cuối mảng vẫn
 *   khớp — spec xanh trong khi mã sai
 * - bảy ngày gần nhất khớp `STREAK_REPORT` để hai màn không mâu thuẫn nhau
 */
/**
 * 90 ngày gần nhất, CŨ NHẤT TRƯỚC — cùng thứ tự với `STREAK_REPORT.days`.
 *
 * Dùng chung `buildHistory()` với `longestStreak` ở trên. Trước đây file có
 * HAI hàm `isRestDay` trùng tên với quy tắc chép tay giống nhau — sửa một chỗ
 * mà quên chỗ kia thì kỷ lục và lịch nói khác nhau.
 */
export const STREAK_HISTORY: StreakDayItem[] = buildHistory();

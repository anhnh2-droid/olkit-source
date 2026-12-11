# BUG-041 — Lịch nhảy cóc tháng khi đang xem từ ngày 29/30/31

Trạng thái: **ĐÃ SỬA 2026-12-11**.
**Lỗi thư viện** (`@edmicro/olkit/datepicker`).

---

## 1. Hiện tượng

- `ol-date-range-picker inline` (hai lịch, `dualMonth` mặc định `true`): bấm
  31/08 làm đầu dải thì lịch bên phải nhảy từ **tháng 9 sang tháng 10**. Không
  còn thấy 06/09 để chốt cuối dải. Lỗi xảy ra cả khi không gắn `[value]`: chế
  độ inline tự ghi `value`, và `initRange` kéo tháng đang xem về đầu dải.
- Nút "tháng sau" / "tháng trước" bỏ qua tháng ngắn: "tiến" từ 31/01 ra
  **tháng 3**, "lùi" từ 31/03 cũng ra tháng 3 (không lùi được).
- Ở view tháng / năm: chọn tháng 2 khi đang xem từ 31/01 ra tháng 3; chọn năm
  2029 khi đang xem từ 29/02/2028 ra 01/03/2029.

Gặp ở `ol-datepicker`, `ol-date-range-picker` và `input[olDatepicker]` bất cứ
khi nào tháng đang xem được đặt từ một ngày 29/30/31 mà tháng đích ngắn hơn.

---

## 2. Đo

Chưa đo trên Chrome thật. Lỗi xác định bằng đọc mã (mục 3) và khoá bằng spec
(mục 5). Số dưới là kết quả spec trên mã trước và sau khi sửa:

|                                               | trước khi sửa   | sau khi sửa    |
| --------------------------------------------- | --------------- | -------------- |
| Inline range, bấm 31/08: tiêu đề hai lịch     | 8/2026, 10/2026 | 8/2026, 9/2026 |
| `initRange([31/08, null])` → tháng kế         | 10              | 9              |
| `initSingle(31/01)` + "tiến"                  | 3               | 2              |
| `initSingle(31/03)` + "lùi"                   | 3               | 2              |
| `initSingle(31/01)` + `selectMonth(1)`        | 3               | 2              |
| `initSingle(29/02/2028)` + `selectYear(2029)` | 3/2029          | 2/2029         |

---

## 3. Nguyên nhân

`OlDatepickerStateService.viewDate` (tháng đang xem) được lưu là **ngày đầy
đủ**: `initSingle`, `initRange`, `selectDay`, `selectToday` ghi thẳng ngày
được chọn vào. Mọi phép dời sau đó đều là `setMonth` / `setFullYear` trên bản
sao của nó — `viewDateNextMonth`, `navigatePrevious`, `navigateNext`,
`selectMonth`, `selectYear`. `Date` của JS tràn ngày thừa sang tháng sau:
31/08 + 1 tháng = "31/09" = 01/10; 29/02/2028 đặt năm 2029 = "29/02/2029" =
01/03/2029.

---

## 4. Cách sửa

`viewDate` chỉ cần tháng và năm, nên luôn ghim về **ngày 1**
(`startOfMonth`, hàm nội bộ trong `datepicker-state.service.ts`):

- Giá trị khởi tạo và mọi chỗ ghi (`initSingle`, `initRange`, `selectDay`,
  `selectToday`) ghi `startOfMonth(x)`.
- Mọi phép dời (`viewDateNextMonth`, `navigatePrevious`, `navigateNext`,
  `selectMonth`, `selectYear`) tính từ `startOfMonth(this.viewDate())` chứ
  không sao chép nguyên ngày — vì `viewDate` là signal công khai, nơi khác vẫn
  có thể ghi ngày 31 vào.

Không chỗ nào khác đọc ngày của `viewDate`: `generateMonthMatrix`,
`generateMonthsMatrix`, `generateYearsMatrix` và các tiêu đề chỉ đọc
`getMonth()` / `getFullYear()`.

Không thêm `startOfMonth` vào `utils/date-utils.ts` vì file đó được xuất ra
ngoài qua `index.ts` — thêm vào là mở rộng API công khai.

### Thay đổi nhìn thấy được

`state.viewDate()` giờ luôn là ngày 1 của tháng đang xem, không còn là ngày
được chọn. Ai đọc ngày của nó (qua `OlDatepickerStateService` được xuất công
khai) sẽ thấy khác; trong thư viện không chỗ nào làm vậy.

---

## 5. Kiểm tra

- `projects/olkit/datepicker/src/services/datepicker-state.service.spec.ts`,
  nhóm `không tràn tháng từ ngày 29/30/31` (7 ca): dải bắt đầu 31/08 → lịch
  thứ hai tháng 9 và có 06/09; `viewDate` bị ghi thẳng 31/08; "tiến" từ 31/01
  và "lùi" từ 31/03 ra tháng 2; `selectMonth(1)` từ 31/01; `selectYear` và
  "tiến" ở view tháng từ 29/02/2028; `selectDay(31/08)` rồi "tiến".
- Spec mới `projects/olkit/datepicker/src/date-range-picker-month-overflow.spec.ts`
  (1 ca): `ol-date-range-picker [inline]` không gắn `[value]`, bấm 31/08 ở lịch
  trái → tiêu đề hai lịch `Tháng 8/2026`, `Tháng 9/2026`; bấm 6 ở lịch phải →
  `rangeChange` ra `[31/08/2026, 06/09/2026]`.
- 6 ca cũ khẳng định `viewDate` trùng NGÀY được chọn / hôm nay được đổi sang
  ngày 1 của tháng đó (hợp đồng mới).
- Đối chứng trên mã trước khi sửa: 14/197 đỏ — 8 ca mới và 6 ca cũ đã đổi.
- Sau khi sửa: toàn bộ spec `datepicker/` (11 file, 197 ca) xanh.
- **Chưa đo trên Chrome thật** — chỉ kiểm bằng spec jsdom.

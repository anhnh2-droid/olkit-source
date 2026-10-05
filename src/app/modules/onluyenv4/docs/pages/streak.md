# Chuỗi ngày học — `/onluyenv4/streak`

Hai mặt dùng chung một service: **nút lửa ở header** (mọi trang) và **trang chi
tiết**.

## 1. Route

| URL                 | component               | vai (`canMatch`)                                                                       | trong khung? |
| ------------------- | ----------------------- | -------------------------------------------------------------------------------------- | ------------ |
| `/onluyenv4/streak` | `Streak` (`app-streak`) | student — **không có mục menu**, mở từ "xem chi tiết" trong bảng thả xuống của nút lửa | có           |

Không có trong `nav-menus.ts` là chủ ý: menu trái là các khu nghiệp vụ, đây là
màn chi tiết của một chỉ số trên header.

## 2. Thư mục và file

```
features/streak/streak.routes.ts                       STREAK_ROUTES
features/streak/pages/streak/streak.ts|html|spec.ts    trang
layouts/main-layout/headerbar/streak-menu/streak-menu.ts|html|spec.ts bảng thả xuống ở header
core/services/streak.service.ts|spec.ts                  dữ liệu, dùng chung
core/data/layout-data.ts                               sinh STREAK_REPORT · STREAK_HISTORY
core/data/layout.json                                    luật sinh chuỗi ngày học
```

## 3. Dữ liệu mẫu — `core/data/layout.json` › `streak`

Dùng chung với khung — xem bảng ở [layouts.md](layouts.md) mục 3. Lịch 90 ngày
**sinh** từ luật (7 ngày gần nhất · đợt nghỉ dài · ngày nghỉ trong tuần) theo
ngày hôm nay, không ghim ngày.

Signal của `StreakService` (đồng bộ, có ngay): `streakCount`, `days` (7 ô đã
dịch nhãn — chính là 7 ngày cuối của lịch sử), `history` (90 ngày),
`totalDone`, `longestStreak` (tính từ lịch sử), `doneLast30` (cắt từ **cuối** mảng).

## 4. Bố cục

**Nút lửa ở header**: `mynaui:fire` + số ngày → `ol-dropdown` →
`app-streak-menu` (bảy ô, câu nhắc, liên kết sang trang).

**Trang** (`@container`):

| phần             | nội dung                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| Ba số liệu       | Ngày liên tiếp · Kỷ lục · Ngày học tháng qua (`/30`) — `ol-card`, 3 cột từ `@[560px]`             |
| Tuần này         | 7 ô tròn `<ul>`, ô hôm nay nhãn "Nay"                                                             |
| 90 ngày gần nhất | lịch theo tháng (thường 4 thẻ vì 90 ngày trải bốn tháng), 3 cột từ `@[720px]`, có ô đệm đầu tháng |

## 5. Quyết định đã chốt

- Service ở `core/` · `shared/`, bảng thả xuống ở `layouts/main-layout/` — vì header thuộc khung.
- Trang **không** dùng lại `app-streak-menu` (panel 288px xếp dọc ≠ lịch tháng).
- Bảy ô header = bảy ngày cuối của lịch 90 ngày — hai màn không mâu thuẫn.
- Nhãn thứ tính ở client, bảng bắt đầu `'CN'` (`getDay()` trả 0 cho Chủ nhật).
- Ngày "hôm nay" dùng `toLocaleDateString('sv-SE')`, **không** `toISOString()`.
- Gom tháng bằng cắt chuỗi `YYYY-MM`; dựng ngày bằng `T00:00:00` (tránh UTC).
- `longestStreak` TÍNH từ lịch sử, không ghim — ngày nghỉ Chủ nhật đổi theo
  hôm nay là thứ mấy.
- Tiêu đề "90 ngày gần nhất", không "Ba tháng".
- Dữ liệu đồng bộ — không còn khung xương (gỡ 2026-10-01).
- Icon cúp dùng `solar:medal-ribbon-star-bold` — bộ mynaui **không có** icon cúp.
- Ô đã học `bg-brand` thay `#155dfc` — `structure.md` mục 12.
- Câu nhắc: chuỗi > 0 "Học ngay để giữ chuỗi", = 0 "Học hôm nay để bắt đầu chuỗi".

## 6. Còn nợ

- Tiêu đề header ở trang này hiện "Trang chủ" (route không có trong menu) — `layouts.md` mục 6.
- Trang không có liên kết quay lại (mở từ header nên có header để đi tiếp).

## 7. Test

| file                                                            | gác gì                                                                                                                   |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `features/streak/pages/streak/streak.spec.ts`                   | 90 ô lịch, cột đầu tháng đúng thứ, đúng một ô hôm nay, 7 ô tuần này, ba thẻ số liệu                                      |
| `core/services/streak.service.spec.ts`                          | nhãn thứ, bảy ô = 7 ngày cuối lịch sử, `doneLast30` cắt từ cuối, kỷ lục tính lại khớp, luật sinh tất định, nghỉ Chủ nhật |
| `layouts/main-layout/headerbar/streak-menu/streak-menu.spec.ts` | bảy ô, câu nhắc theo số ngày                                                                                             |

## 8. Luật khi sửa trang này

- Chuỗi ngày học không thêm vào `nav-menus.ts`; lối vào duy nhất là nút lửa ở header.
- Dữ liệu chuỗi ngày học chỉ đi qua `StreakService` ở `core/` · `shared/`; không tạo service riêng trong `features/streak/pages/streak/`.
- Luật sinh lịch nằm trong `core/data/layout.json`; không ghim ngày cụ thể.
- Ngày dạng `YYYY-MM-DD` so bằng `toLocaleDateString('sv-SE')`; cấm `toISOString()` để lấy ngày.
- Tách tháng/ngày bằng cắt chuỗi; dựng `Date` từ chuỗi ngày thì thêm `T00:00:00`.
- Bảng nhãn thứ bắt đầu bằng `'CN'`.
- Trang và bảng thả xuống là hai component riêng; không gộp bằng cờ `compact`.

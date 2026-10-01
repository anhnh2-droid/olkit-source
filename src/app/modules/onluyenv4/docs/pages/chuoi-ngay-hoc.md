# Chuỗi ngày học — `/onluyenv4/chuoi-ngay-hoc`

Gồm hai mặt dùng chung một service: **nút lửa ở header** (mọi trang) và
**trang chi tiết**.

## 1. Route

| URL                         | component                                 | quyền có mục menu                                                             | trong khung? |
| --------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------- | ------------ |
| `/onluyenv4/chuoi-ngay-hoc` | `StreakPageComponent` (`app-streak-page`) | **không có** — mở từ liên kết "xem chi tiết" trong bảng thả xuống của nút lửa | có           |

Không có trong `nav-menus.ts` là chủ ý (chú thích trong `onluyenv4.routes.ts`):
menu trái là các khu nghiệp vụ, đây là màn chi tiết của một chỉ số trên header.

## 2. Thư mục và file

```
features/streak/pages/streak/streak-page.component.ts|html|spec.ts   trang
layout/streak-menu/streak-menu.component.ts|html|spec.ts             bảng thả xuống ở header
core/services/streak.service.ts|spec.ts                              dữ liệu, dùng chung
data/dashboard/streak.data.ts                                        STREAK_REPORT · STREAK_HISTORY
```

## 3. Dữ liệu

| hàm `StreakService` | ai gọi                                        | dữ liệu                                                   | endpoint                              |
| ------------------- | --------------------------------------------- | --------------------------------------------------------- | ------------------------------------- |
| `load()`            | khung app (constructor) + trang               | `STREAK_REPORT`: `currentStreak`, `longestStreak`, 7 ngày | **đề nghị**, `api-contract.md` mục 4b |
| `reload()`          | chưa ai — dùng sau khi học xong một hoạt động | như trên                                                  | như trên                              |
| `loadHistory()`     | chỉ trang này                                 | `STREAK_HISTORY`: 90 ngày, cũ nhất trước                  | **đề nghị**, mục 4b                   |

Signal đọc ra: `streakCount`, `days` (7 ô đã dịch nhãn), `history`,
`totalDone`, `longestStreak` (từ API), `doneLast30` (cắt từ **cuối** mảng).

`load()` và `loadHistory()` đều chỉ chạm mạng **một lần** mỗi phiên.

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

- Service ở `core/`, bảng thả xuống ở `layout/` — vì header thuộc khung.
- Trang **không** dùng lại `app-streak-menu`: panel 288px xếp dọc, trang cần
  lịch tháng; ép một component là đẻ cờ `compact` với hai nhánh không liên quan.
- Lịch sử 90 ngày tách khỏi 7 ô — header nạp ở mọi màn, 90 ngày chỉ trang này cần.
- Nhãn thứ tính ở client, bảng bắt đầu `'CN'` (`getDay()` trả 0 cho Chủ nhật).
- Ngày "hôm nay" dùng `toLocaleDateString('sv-SE')`, **không** `toISOString()`
  (cắt theo UTC, lệch ngày ở Việt Nam).
- Gom tháng bằng cắt chuỗi `YYYY-MM`, không qua `new Date(...).getMonth()` (UTC
  trả tháng trước cho mùng 1). Dựng ngày mùng 1 bằng `T00:00:00`.
- `longestStreak` lấy từ API, không tự tính — lịch sử đã nạp không phủ hết quá khứ.
- Tiêu đề "90 ngày gần nhất", không "Ba tháng" — 90 ngày trải bốn tháng.
- Khung xương lịch: `skeletonCells` = 7 nhãn + **4 hàng** — đánh đổi đã đo (lệch
  tối đa 101px ở mọi bề ngang; 5 hàng lệch 239–327px ở màn hẹp).
- Icon cúp dùng `solar:medal-ribbon-star-bold` — bộ mynaui **không có** icon cúp.
- Ô đã học `bg-brand` thay `#155dfc` — xem `cau-truc.md` mục 12.
- Câu nhắc hai trường hợp: chuỗi > 0 "Học ngay để giữ chuỗi", = 0 "Học hôm nay
  để bắt đầu chuỗi".

## 6. Còn nợ

- Backend chưa có endpoint (mục 4b) — cả hai hàm đọc `data/dashboard/streak.data.ts`.
- Chưa ai gọi `reload()`.
- Tiêu đề header ở trang này hiện "Trang chủ" (route không có trong menu) — xem
  `khung-app.md` mục 6.
- Chú thích trong `streak-page.component.html` nói khung xương "sáu hàng", còn
  `.ts` chọn **bốn** — mã chạy theo `.ts`; chú thích HTML lạc hậu.
- Test `'có liên kết quay lại, không phải ngõ cụt'` thực ra chỉ đếm `ol-card`;
  trang **không** có liên kết quay lại. Tên test sai.

## 7. Test

| file                                                         | gác gì                                                                                         |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `features/streak/pages/streak/streak-page.component.spec.ts` | khung xương trước dữ liệu, 90 ô lịch, cột đầu tháng đúng thứ, đúng một ô hôm nay, 7 ô tuần này |
| `core/services/streak.service.spec.ts`                       | nạp một lần, nhãn thứ, `doneLast30` cắt từ cuối, ngày theo giờ địa phương                      |
| `layout/streak-menu/streak-menu.component.spec.ts`           | bảy ô, câu nhắc theo số ngày                                                                   |

## 8. Luật khi sửa trang này

- Chuỗi ngày học không thêm vào `nav-menus.ts`; lối vào duy nhất là nút lửa ở header.
- Dữ liệu chuỗi ngày học chỉ đi qua `StreakService` ở `core/`; không tạo service riêng trong `features/streak/`.
- Không gọi `loadHistory()` ở header hay trang khác — 90 ngày chỉ trang chuỗi ngày học cần.
- Ngày dạng `YYYY-MM-DD` so bằng `toLocaleDateString('sv-SE')`; cấm `toISOString()` để lấy ngày.
- Tách tháng/ngày bằng cắt chuỗi; dựng `Date` từ chuỗi ngày thì thêm `T00:00:00`.
- Bảng nhãn thứ bắt đầu bằng `'CN'`.
- `longestStreak` lấy từ API, không tính từ lịch sử đã nạp.
- Trang và bảng thả xuống là hai component riêng; không gộp bằng cờ `compact`.

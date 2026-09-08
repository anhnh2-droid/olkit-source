# BÁO CÁO CÔNG VIỆC & BÀI HỌC KINH NGHIỆM PHÁT TRIỂN OLKIT
**Ngày ghi nhận**: 07/09/2026  
**Dự án**: Ôn Luyện Design System (`@edmicro/olkit`) & Tài liệu hướng dẫn OlKit

---

## 🎯 PHẦN 1: TỔNG KẾT CÁC CÔNG VIỆC ĐÃ HOÀN THÀNH

### 1. Chuẩn hoá cấu hình tích hợp thư viện OlKit
- Đính chính và xác minh tài liệu cài đặt chỉ rõ cách cấu hình styles trong `angular.json`:
  ```json
  "styles": [
    "node_modules/@edmicro/olkit/olkit.css",
    "src/styles.scss"
  ]
  ```
- Cập nhật đồng bộ trên trang Dashboard tài liệu và trang NPM.

### 2. Triển khai hoàn thiện Nhóm Biểu Mẫu (Forms & Inputs) theo Figma Design Tokens
- Phân tách thành **8 tuyến đường (routes) độc lập** và xây dựng 8 trang tài liệu showcase chi tiết:
  1. `/forms` — Biểu mẫu & Khối nhập liệu tổ hợp (Figma #3279:34618).
  2. `/floating-label` — Ô nhập nhãn nổi Outlined / Filled / Standard (Figma #1149:50453).
  3. `/checkbox-radio` — Checkbox, Radio button & Card selector (Figma #1149:54696).
  4. `/toggle` — Công tắc Switch đa dạng kích thước & màu sắc (Figma #1149:54431).
  5. `/range-slider` — Thanh trượt đơn / đôi (Single & Dual Range) kèm Tooltip (Figma #1149:54339).
  6. `/datepicker` — Lịch chọn ngày & Dải ngày Date Range (Figma #1149:51144).
  7. `/timepicker` — Bộ chọn giờ 24h/12h kèm mốc giờ nhanh (Figma #1149:52187).
  8. `/autocomplete` — Ô nhập gợi ý tìm kiếm & gắn thẻ đa chọn (Figma #1149:53107).

### 3. Sửa lỗi giao diện & Trải nghiệm người dùng
- **Khắc phục lỗi Animation Delay**: Loại bỏ các transition thừa thãi gây ra hiện tượng nút bấm bị trễ 1-2 giây hoặc nhấp nháy khi thay đổi trạng thái / render.
- **Sửa lỗi căn chỉnh Icon trong `ol-timepicker`**: Căn chỉnh chính xác padding và vị trí icon đồng hồ (`ps-10`, `ps-8.5`, `inset-s-3`, `inset-s-2.5`) cho cả 3 kích thước `sm (32px)`, `md (40px)`, `lg (48px)`, loại bỏ lỗi icon dính mép trái.
- **Sửa lỗi co hẹp nội dung demo**: Cân đối container hiển thị để demo không bị bó hẹp giao diện.

### 4. Xử lý sạch toàn bộ lỗi TypeScript & cảnh báo Tailwind CSS v4 trong tab Problems
- **TypeScript Error**: Sửa lỗi TS5053 trong `projects/olkit/tsconfig.lib.json` bằng cách bổ sung `"sourceMap": true` đi kèm `"inlineSources": true`.
- **Tailwind CSS Warnings**: Chuẩn hoá hơn 50+ warnings sang canonical classes chuẩn Tailwind CSS v4 trên toàn bộ dự án.

---

## ⚠️ PHẦN 2: BÀI HỌC KINH NGHIỆM & QUY CHUẨN BẮT BUỘC (Tránh lặp lại lỗi)

### 1. Quy chuẩn Tailwind CSS v4 (Canonical Classes vs Hardcode/v3 Classes)

Tailwind CSS v4 Language Server tự động quét và cảnh báo `suggestCanonicalClasses` hoặc `cssConflict`. Khi viết code mới, **BẮT BUỘC** tuân thủ các quy tắc sau:

| Loại Class | ❌ KHÔNG DÙNG (Cũ / Hardcode) | ✅ BẮT BUỘC DÙNG (Tailwind v4) | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Direction / Inset** | `start-0`, `start-4`, `start-x` | `inset-s-0`, `inset-s-4`, `inset-s-x` | Logical property cho `left`/`start` |
| **Direction / Inset** | `end-0`, `end-2`, `end-x` | `inset-e-0`, `inset-e-2`, `inset-e-x` | Logical property cho `right`/`end` |
| **Font Size 10px** | `text-[10px]` | `text-2xs` | Class chuẩn cho font 10px |
| **Focus Outlines** | `focus:outline-none`, `peer-focus:outline-none` | `focus:outline-hidden`, `peer-focus:outline-hidden` | v4 đổi `outline-none` thành `outline-hidden` |
| **Gradients** | `bg-gradient-to-br`, `bg-gradient-to-r` | `bg-linear-to-br`, `bg-linear-to-r` | v4 chuẩn hoá thành `bg-linear-*` |
| **Text Wrap** | `break-words` | `wrap-break-word` | Chuẩn hoá CSS `overflow-wrap` |
| **Kích thước pixel chia hết cho 4** | `min-w-[850px]`, `min-w-[700px]` | `min-w-212.5`, `min-w-175` | 850/4 = 212.5, 700/4 = 175 |
| **Kích thước pixel chia hết cho 4** | `min-w-[280px]`, `min-w-[120px]` | `min-w-70`, `min-w-30` | 280/4 = 70, 120/4 = 30 |
| **Kích thước pixel chia hết cho 4** | `min-h-[220px]`, `min-h-[72px]` | `min-h-55`, `min-h-18` | 220/4 = 55, 72/4 = 18 |
| **Kích thước pixel chia hết cho 4** | `min-h-[44px]`, `min-h-[42px]` | `min-h-11`, `min-h-10.5` | 44/4 = 11, 42/4 = 10.5 |
| **Kích thước pixel chia hết cho 4** | `w-[52px]`, `h-[52px]` | `w-13`, `h-13` | 52/4 = 13 |
| **Kích thước pixel chia hết cho 4** | `w-[44px]`, `h-[44px]` | `w-11`, `h-11` | 44/4 = 11 |
| **Kích thước pixel chia hết cho 4** | `w-[18px]`, `h-[18px]` | `w-4.5`, `h-4.5` | 18/4 = 4.5 |
| **Z-index** | `z-[9999]`, `z-[999]` | `z-9999`, `z-999` | v4 hỗ trợ số nguyên trực tiếp |
| **Transform Origin** | `origin-[0]` | `origin-left` | Dùng tên vị trí chuẩn |

> 💡 **Quy tắc tính kích thước nhanh**: Bất kỳ kích thước pixel `N` px nào: lấy `N / 4` để ra số class tương ứng (ví dụ `42px` ➔ `42 / 4 = 10.5` ➔ `min-h-10.5`).

---

### 2. Tránh Xung Đột Class CSS (`cssConflict`)
- **Lỗi**: Cùng một phần tử áp dụng 2 class cùng loại thuộc tính dẫn đến cảnh báo và kết quả hiển thị không lường trước được.
- **Ví dụ**: `class="... font-medium font-semibold ..."`
- **Khắc phục**: Chỉ giữ lại 1 class duy nhất thể hiện đúng ý đồ thiết kế (`font-semibold`).

---

### 3. Quy chuẩn Animation & Transition trong Component Library
- **Nguyên tắc**: Trong một thư viện UI Component dùng chung (Design System), **KHÔNG** đặt `transition: all` hoặc thời gian transition quá lớn (300ms - 500ms) trên các thuộc tính cấu trúc (width, height, font-size, layout shift).
- **Hậu quả**: Gây hiện tượng nút bấm bị trễ 1-2s, nhấp nháy màu, giật layout khi component render hoặc chuyển đổi router.
- **Quy chuẩn**:
  - Chỉ transition các thuộc tính màu sắc cần thiết: `transition-colors duration-150` hoặc `transition-opacity duration-150`.
  - Đối với nút bấm (`ol-button`): Tránh transition làm chậm cảm giác click (tactile feedback).

---

### 4. Quy chuẩn Angular Routing & Sidebar Navigation
- Khi xây dựng danh sách menu Sidebar có nhiều mục con cùng tiền tố route hoặc các route tương đồng:
  - **Bắt buộc** thêm `[routerLinkActiveOptions]="{ exact: true }"` vào thẻ `<a>`.
  - Tránh dùng chung 1 đường dẫn `path: '/forms'` cho nhiều mục khác nhau trên menu để tránh việc Angular tự động bôi đậm tất cả các mục cùng lúc.

---

### 5. Quy chuẩn căn chỉnh Form Elements có Icon (Prefix/Suffix)
- Khi input có icon đặt `absolute` bên trong:
  - Phải có class `pointer-events-none` trên icon wrapper để không chặn thao tác click vào ô input.
  - Padding của input (`ps-*` / `pe-*`) phải đồng bộ theo kích thước của icon và kích cỡ input:
    - **Size sm (32px)**: icon `16px` (`size="xs"`), vị trí `inset-s-2.5`, input `ps-8.5`.
    - **Size md (40px)**: icon `20px` (`size="sm"`), vị trí `inset-s-3.5`, input `ps-10`.
    - **Size lg (48px)**: icon `20px` (`size="sm"`), vị trí `inset-s-4`, input `ps-11`.

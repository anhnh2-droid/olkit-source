# Báo cáo rà soát docs app + thư viện olkit

Ngày: 2026-09-14 · Nhánh `feature/vinhnm/sidebar` · Docs app cổng **4219**
Nguồn nhiệm vụ: [RA-SOAT-TOAN-BO-DOCS.md](RA-SOAT-TOAN-BO-DOCS.md)

---

## 1. Kết quả test thật

|                            | trước đợt rà soát   | sau                     |
| -------------------------- | ------------------- | ----------------------- |
| `npx ng test olkit`        | 1073 xanh / 81 file | **1090 xanh / 84 file** |
| `npx ng test olkit-source` | 72 xanh / 7 file    | **75 xanh / 7 file**    |

`CLAUDE.md` từng ghi "test target tìm 0 test" — **đã lạc hậu**, sửa rồi.

## 2. Guard: 5 → 8, tất cả ĐẠT

`check:tokens` · `check:tokens:docs` · `check:api` · `check:api:days` ·
`check:icons` · `check:radius:docs` · **`check:binding`** (mới) ·
**`check:thu-tu`** (mới)

Mỗi guard mang đối chứng dương + âm trong chính script, và đều được kiểm "gác
thật": gây lỗi cố ý → exit 1, khôi phục → exit 0.

## 3. Trạng thái trang docs

61 trang · **44 có playground** (trước: 15) · 26 có ma trận variant ·
mọi trang có playground đều đặt `<h1>` trước playground.

## 4. Mục đã làm

| mục       | kết quả                                                                                                                                                          |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1         | 26 trang đảo thứ tự · playground 15 → **44** · link Figma: chỉ `clipboard` có node thật, `collapse`/`footer` ghi "Figma chưa vẽ"                                 |
| 3.1 / 3.2 | bù **30 control** + nối **33 binding** · bắt **4 control chết**                                                                                                  |
| 4         | xác nhận nút Tablet/Mobile không đổi breakpoint → cảnh báo tại chỗ (phương án B); phương án A ghi thành [BUG-003](BUG-003-khung-preview-khong-doi-breakpoint.md) |
| 5         | `ol-icon-shape`: `sm`/`lg` bo góc **0px** → 12px (đọc đủ 84 variant Figma)                                                                                       |
| 6         | `ol-card`: `rounded="xl"` (mặc định) **0px** → 12px; `flat`/`outline` nối dây                                                                                    |
| 7         | **code ĐÚNG, tài liệu SAI** — Figma: `rounded-xl` = `rounded-2xl` = 24px, thang khớp 12/12 token                                                                 |
| 8         | 510 thẻ thô → phân loại: 521 khung docs, 370 con component, 11 layout. Lỗi thật là `ol-button` không nhận size nhóm                                              |
| 11        | guard `check:binding` — quét 66.726 thẻ, 0 lỗi                                                                                                                   |
| 12        | kiểm tay 22 input: **19 dương tính giả**, 2 lỗi thật (`ol-badge.type='icon'`, `ol-chat-bubble.status`)                                                           |
| 13        | `ol-file-input` sai **3 API**, khối ví dụ chưa từng render                                                                                                       |
| 15        | tràn ngang 226px — thủ phạm là `.sr-only`, sửa 1 luật trong `isolation.css`                                                                                      |
| 16        | **215 lượt** `bg-white` → token; `/alerts` 5 khối trắng → 0                                                                                                      |
| 17        | xoá 2 file `DEMO.html`; 43 lượt màu bậc số → token cùng hex                                                                                                      |
| 18        | 4/6 khẳng định đã lạc hậu; thêm luật `isolation.css` cho 3 component                                                                                             |
| BUG-001   | `/typography` cắt 5 dòng mẫu chữ → **11/11 hiện đủ**                                                                                                             |
| BUG-002   | popup icon **443 → 12.500** icon, bốn bộ                                                                                                                         |

## 5. Mục 9 — đo toàn bộ

Script giữ lại: [`scripts/do-toan-bo-docs.js`](../../scripts/do-toan-bo-docs.js).

**1440px, chế độ sáng — 61 trang:**

| chỉ số     | kết quả                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- |
| tràn ngang | **0**                                                                                                                     |
| icon ma    | **0** (ví dụ /buttons 278/278, /icons 226/226, /dropdown 221/221)                                                         |
| ảnh hỏng   | **0**                                                                                                                     |
| cắt chữ    | 1/trang — **mục sidebar, đã có `title`**; `/stepper` thêm 1 là `ol-stepper` cắt mô tả bước (hành vi hợp lý của component) |

**Chế độ tối — 32 trang:** 0 khối trắng · 0 tràn · đối chứng
`bg-neutral-primary` = `#030712`.

**390px — 30 trang:** tràn **0**; menu mobile mở được, rộng 288px, 60 mục, nằm
trọn màn hình. Đối chứng dương: chèn div 900px → phép đo bắt được (510).

**768px — 10 trang:** tràn **0**, đối chứng bắt được (632).

## 6. Việc CHƯA làm, và lý do

| việc                                                | lý do                                                                                                                                 |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Mục 2 — gộp sidebar thành 2 phần phẳng              | **Anh đã yêu cầu ngược lại**: giữ phân cấp NỀN TẢNG / CƠ BẢN / BIỂU MẪU… Không tự làm.                                                |
| Mục 9 — 366 ảnh chụp `fullPage`                     | Dự án **chưa cài Playwright**; thêm dependency phải hỏi trước. Phần **số liệu** của mục 9 đã đo đủ bằng Chrome DevTools (mục 5 trên). |
| Mục 4 phương án A — iframe                          | Đổi kiến trúc khung preview trên cả 61 trang → tách thành BUG-003.                                                                    |
| Mục 3.2 — test Playwright tự động cho 44 playground | Như trên: cần Playwright. Đã kiểm thủ công bằng đo DOM, kết quả ở mục 4.                                                              |
| 22 trang không có playground                        | 11 trang nền tảng không có component riêng; 11 component dưới 2 trục hoặc 0 input (`kbd`, `speed-dial` khung, `footer`).              |
| 89 `<svg>` nội tuyến trong thư viện                 | Anh đã chốt **bỏ qua** ở vòng trước.                                                                                                  |

## 7. Nợ còn lại có ghi nhận

- **[BUG-003](BUG-003-khung-preview-khong-doi-breakpoint.md)** — khung preview
  cần iframe để breakpoint chạy đúng.
- `brand-<số>` còn **37 lượt** trong thư viện: 8 `ring-brand-950` (sống, là vế
  tối), 6 có opacity, 12 gradient (`@theme` không emit token cho `from/to/via`),
  11 không có token trùng hex.
- Màu bậc số còn **183 lượt**: `chart` 82 (Figma có 10 component set nhưng **0
  biến màu**), `button` 27 (`purple` — Figma không có, giữ có chủ đích và đang
  dùng ở `/progress`).
- `BottomNav*` chưa export từ `public-api.ts`.

## 8. Bài học đo đạc của đợt này

Mười ba phép đo sai, **mọi phép sai đều do đối chứng bắt được**, không do mắt:

1. `ring` báo "chết" — thiếu class độ dày `ring-2`.
2. Đo trên phần tử **tái dùng** → `ring-brand-950` bị xếp nhầm là chết.
3. Script hoàn lại thay lượt đầu tiên trên dòng → **hoán vị sáng/tối** ở 5 file.
4. `shadow-none` của Tailwind là **năm lớp `rgba(0,0,0,0)`**, không phải chuỗi
   `"none"` → `outline` bị xếp nhầm "còn bóng".
5. Tràn ngang: thủ phạm không phải bảng, cũng không phải toast `fixed` — mà là
   `.sr-only` `absolute` thoát khỏi khung cuộn.
6. Đếm nút thiếu tên bỏ sót `label[for]`, `aria-labelledby`, `<svg><title>`.
7. `<ol-button\b` bắt nhầm `<ol-button-group`.
8. Đếm heading tính cả thẻ trong nhánh `@if` **loại trừ nhau** và chữ trong
   JSDoc → "34 nhảy bậc" thực ra là **0**.
9. Quét `bg-white` ăn cả `bg-white/20` (opacity) và ca trắng cố ý.
10. So `innerHTML` không thấy thay đổi ở **thuộc tính** DOM (`[src]`, `name`).
11. "Selector dựng nhiều nhất" gán nhầm `ol-icon` cho 14 trang.
12. Một lớp Tailwind sinh CSS chỉ vì tên nó nằm **trong chú thích hoặc README**.
13. Bấm nhầm nút "Toggle Dark Mode" vì bộ lọc `button[title]` bắt cả nút ngoài
    popup.

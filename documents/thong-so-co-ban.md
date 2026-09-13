# ÔN LUYỆN DESIGN SYSTEM - THÔNG SỐ CƠ BẢN (FIGMA SPECS)

Tài liệu ghi nhớ và tổng hợp toàn bộ hệ thống biến số, tokens, quy chuẩn giao diện từ Figma **Ôn Luyện Design System** để làm chuẩn phát triển cho thư viện `@olkit` và ứng dụng.

---

## 1. MỤC LỤC & CẤU TRÚC HỆ THỐNG (THEO CHUẨN FIGMA)

Hệ thống Design System được chia làm 4 nhóm chính đúng theo cấu trúc Pages trong Figma:

1. **NỀN TẢNG (Foundation)**:
   - 🎨 **Màu sắc (Colors)**: Hệ thống màu sắc Primitive & Semantic Tokens (Text, Background, Border).
   - 📖 **Kiểu chữ (Typography)**: Font family, Font size, Line height, Font weight, Typographic Scale.
   - 📐 **Khoảng cách (Spacing)**: Hệ thống Spacing scale (4px grid).
   - 🔲 **Bo góc & Đổ bóng (Border Radius & Shadow/Elevation)**: Scale bo góc từ 0px đến Full, Hệ thống Elevation/Shadows.
   - 📐 **Lưới bố cục (Grid Layout)**: Breakpoints (xs, sm, md, lg, xl, 2xl), Container sizes, Column grids.
   - ♣ **Biểu tượng (Icons)**: Quy chuẩn kích thước icon (16px, 20px, 24px, 32px), stroke 1.5/2px, icon sets.
   - 🧑🏻 **Ảnh đại diện (Avatar - Figma 3197:21106)**: Các kích thước avatar (xs: 18px, sm: 24px, base: 32px, lg: 44px, xl: 56px, 2xl: 64px), status dot, remove button, avatar group & group labels.
   - 📑 **Hoạ tiết (Patterns)**: Quy chuẩn pattern nền, card background graphic.
   - 🚣 **Minh hoạ (Illustration)**: Bộ minh hoạ trạng thái (Empty state, Success, 404, Under construction).
   - 〽 **Logo**: Quy chuẩn Logo Ôn Luyện, kích thước, khoảng cách an toàn, biến thể màu sắc (Color, Dark, Monochromatic).

2. **CƠ BẢN (Basic Components)**:
   - ↳ **Nút (Buttons)**
   - ↳ **Nhóm nút (Button group)**
   - ↳ **Nhãn (Badges)**
   - ↳ **Phím tắt (KBD)**
   - ↳ **Thẻ (Cards)**

3. **BIỂU MẪU (Forms)**:
   - ↳ **Biểu mẫu (Forms)**
   - ↳ **Datepicker (Bộ chọn ngày)**

4. **THÀNH PHẦN KHÁC (Other Components)**:
   - Accordion, Alert, Dropdown, Modal, Navbar, Pagination, Progress, Rating, Skeleton, Spinner, Tabs, Toast, Tooltip.

---

## 2. HỆ THỐNG MÀU SẮC (COLORS)

### 2.1. Primitive Color Scales

| Bảng màu | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 (Base) | 800 | 900 | 950 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Brand (Blue)** | `#F5F8FF` | `#E3EAFF` | `#D2DCFA` | `#A3BAFF` | `#8C9ED4` | `#6D7FB3` | `#5168AC` | **`#2B4182`** | `#203165` | `#152147` | `#0D142B` |
| **Gray** | `#F9FAFB` | `#F3F4F6` | `#E5E7EB` | `#D1D5DC` | `#99A1AF` | `#6A7282` | `#4A5565` | `#364153` | `#1E2939` | `#101828` | `#030712` |
| **Slate** | `#F8FAFC` | `#F1F5F9` | `#E2E8F0` | `#CAD5E2` | `#90A1B9` | `#62748E` | `#45556C` | `#314158` | `#1D293D` | `#0F172B` | `#020618` |
| **Red** | `#FEF2F2` | `#FFE2E2` | `#FFC9C9` | `#FFA2A2` | `#FF6467` | `#FB2C36` | `#E7000B` | `#C10007` | `#9F0712` | `#82181A` | `#460809` |
| **Orange** | `#FFF8F1` | `#FEECDC` | `#FCD9BD` | `#FDBA8C` | `#FF8A4C` | `#FF5A1F` | `#DE3B07` | `#B42318` | `#8E1F0B` | `#771D1D` | `#431407` |
| **Green** | `#F0FDF4` | `#DCFCE7` | `#BBF7D0` | `#86EFAC` | `#4ADE80` | `#22C55E` | `#16A34A` | `#15803D` | `#166534` | `#14532D` | `#052E16` |
| **Yellow** | `#FEFCE8` | `#FEF9C3` | `#FEF08A` | `#FDE047` | `#FACC15` | `#EAB308` | `#CA8A04` | `#A16207` | `#854D0E` | `#713F12` | `#422006` |
| **Purple** | `#FAF5FF` | `#F3E8FF` | `#E9D5FF` | `#D8B4FE` | `#C084FC` | `#A855F7` | `#9333EA` | `#7E22CE` | `#6B21A8` | `#581C87` | `#3B0764` |

### 2.2. Semantic Tokens (Text, Background, Border)

#### A. Text Tokens
- `--text-heading`: Light `#101828` (Gray-900) | Dark `#F8FAFC` (Slate-50)
- `--text-body`: Light `#4A5565` (Gray-600) | Dark `#94A3B8` (Slate-400)
- `--text-body-subtle`: Light `#6A7282` (Gray-500) | Dark `#64748B` (Slate-500)
- `--text-disabled`: Light `#99A1AF` (Gray-400) | Dark `#475569` (Slate-600)
- `--text-brand`: Light `#2B4182` (Brand-700) | Dark `#8C9ED4` (Brand-400)
- `--text-brand-strong`: Light `#152147` (Brand-900) | Dark `#D2DCFA` (Brand-200)
- `--text-brand-subtle`: Light `#D2DCFA` (Brand-200) | Dark `#152147` (Brand-900)
- `--text-success`: Light `#15803D` | Dark `#4ADE80`
- `--text-danger`: Light `#C10007` | Dark `#FF6467`
- `--text-warning`: Light `#DE3B07` | Dark `#FF8A4C`

#### B. Background Tokens
- `--bg-primary`: Light `#FFFFFF` | Dark `#0F172A`
- `--bg-primary-soft`: Light `#F9FAFB` | Dark `#0B0F19`
- `--bg-secondary`: Light `#F3F4F6` | Dark `#1E293B`
- `--bg-secondary-medium`: Light `#E5E7EB` | Dark `#334155`
- `--bg-brand`: Light `#2B4182` | Dark `#5168AC`
- `--bg-brand-soft`: Light `#F5F8FF` | Dark `#172554`
- `--bg-brand-medium`: Light `#D2DCFA` | Dark `#1E3A8A`
- `--bg-brand-strong`: Light `#152147` | Dark `#8C9ED4`
- `--bg-success-soft`: Light `#F0FDF4` | Dark `#052E16`
- `--bg-danger-soft`: Light `#FEF2F2` | Dark `#450A0A`
- `--bg-warning-soft`: Light `#FFF8F1` | Dark `#431407`

#### C. Border Tokens
- `--border-default`: Light `#E5E7EB` (Gray-200) | Dark `#334155` (Slate-700)
- `--border-default-medium`: Light `#D1D5DC` (Gray-300) | Dark `#475569` (Slate-600)
- `--border-default-strong`: Light `#99A1AF` (Gray-400) | Dark `#64748B` (Slate-500)
- `--border-brand`: Light `#2B4182` | Dark `#5168AC`
- `--border-brand-subtle`: Light `#D2DCFA` | Dark `#1E3A8A`
- `--border-success`: Light `#86EFAC` | Dark `#166534`
- `--border-danger`: Light `#FFA2A2` | Dark `#991B1B`
- `--border-warning`: Light `#FDBA8C` | Dark `#9A3412`

---

## 3. KIỂU CHỮ (TYPOGRAPHY)

Font chính thức: **Inter**, fallback: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.

| Token Class | Font Size | Line Height | Font Weight | Figma Name | Sử dụng |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `text-2xs` | 10px (0.625rem) | 14px (1.4) | 400, 500, 600, 700 | `text-2xs/*` | Badge nhỏ, label phụ, timestamp |
| `text-xs` | 12px (0.75rem) | 16px (1.33) | 400, 500, 600, 700 | `text-xs/*` | Helper text, caption, chip |
| `text-sm` | 14px (0.875rem) | 20px (1.428) | 400, 500, 600, 700, 800 | `text-sm/*` | Form controls, button sm, body chuẩn |
| `text-base` | 16px (1rem) | 24px (1.5) | 400, 500, 600, 700 | `text-base/*` | Body text tiêu chuẩn, button md |
| `text-lg` | 18px (1.125rem) | 28px (1.555) | 500, 600, 700 | `text-lg/*` | Subheading, card title, button lg |
| `text-xl` | 20px (1.25rem) | 28px (1.4) | 600, 700 | `text-xl/*` | Modal title, Section header nhỏ |
| `text-2xl` | 24px (1.5rem) | 32px (1.333) | 400, 500, 600, 700 | `text-2xl/*` | Section title, Page sub-header |
| `text-3xl` | 30px (1.875rem) | 36px (1.2) | 600, 700 | `text-3xl/*` | Page heading |
| `text-4xl` | 36px (2.25rem) | 40px (1.111) | 600, 700, 800 | `text-4xl/*` | Hero title, Banner heading |
| `text-5xl` | 48px (3rem) | 48px (1.0) | 600, 700, 800 | `text-5xl/*` | Display title |
| `text-6xl` | 60px (3.75rem) | 60px (1.0) | 700, 800 | `text-6xl/*` | Display large |

---

## 4. KHOẢNG CÁCH (SPACING SCALE)

Dựa trên hệ thống lưới **4px Base Grid**:

| Spacing Token | Pixel | Rem | Mô tả |
| :--- | :--- | :--- | :--- |
| `space-0.5` | 2px | 0.125rem | Micro gap, divider offset |
| `space-1` | 4px | 0.25rem | Tight element padding (badge, chip) |
| `space-1.5` | 6px | 0.375rem | Button icon gap |
| `space-2` | 8px | 0.5rem | Small padding, input compact padding |
| `space-2.5` | 10px | 0.625rem | Input default vertical padding |
| `space-3` | 12px | 0.75rem | Moderate padding, card inner compact |
| `space-4` | 16px | 1rem | Standard container padding, form row gap |
| `space-5` | 20px | 1.25rem | Card padding |
| `space-6` | 24px | 1.5rem | Section inner spacing |
| `space-8` | 32px | 2rem | Section separation |
| `space-10` | 40px | 2.5rem | Large content gap |
| `space-12` | 48px | 3rem | Page section gap |
| `space-16` | 64px | 4rem | Hero banner spacing |

---

## 5. BO GÓC & ĐỔ BÓNG (BORDER RADIUS & SHADOW)

### 5.1. Bo góc (Radius Scale)
- `--radius-none`: `0px`
- `--radius-xxs`: `2px` (Tag siêu nhỏ)
- `--radius-xs`: `4px` (Badge, Chip, KBD)
- `--radius-sm`: `6px` (Button nhỏ, dropdown menu item)
- `--radius`: `8px` (Default UI elements, Input, Tooltip)
- `--radius-base` / `--radius-md`: `12px` (Standard Cards, Modal, Dialog)
- `--radius-lg`: `16px` (Large cards, feature block)
- `--radius-xl`: `24px` (Hero containers)
- `--radius-2xl`: `24px` (Surface wrapper)

> `xl` và `2xl` **cùng 24px là đúng Figma**, không phải lỗi sao chép: trong
> collection `Themes`, cả `border/border-radius/rounded-xl` lẫn `rounded-2xl`
> đều alias tới cùng một primitive `rounded-3xl` = 24. Tài liệu này từng ghi
> `xl: 20px` — sai, đã đối chiếu Figma ngày 2026-09-13 và sửa. Thang trong
> `tokens.css` khớp Figma **12/12 token**, không có giá trị nào lệch.
- `--radius-3xl`: `32px` (Pill containers)
- `--radius-full`: `9999px` (Pill buttons, Avatars, Badges tròn)

### 5.2. Đổ bóng (Elevation / Shadows)
- `--shadow-2xs`: `0 1px 2px 0 rgba(0, 0, 0, 0.05)`
- `--shadow-xs`: `0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)`
- `--shadow-sm`: `0 2px 4px -1px rgba(0, 0, 0, 0.06), 0 2px 4px -1px rgba(0, 0, 0, 0.04)`
- `--shadow-md`: `0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)`
- `--shadow-lg`: `0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)`
- `--shadow-xl`: `0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)`
- `--shadow-2xl`: `0 25px 50px -12px rgba(0, 0, 0, 0.25)`

---

## 6. LƯỚI BỐ CỤC (GRID & LAYOUT BREAKPOINTS)

| Breakpoint | Kích thước tối thiểu | Cấu hình Cột | Margin Ngoài | Gutter (Khoảng cách cột) |
| :--- | :--- | :--- | :--- | :--- |
| **xs** (Mobile) | `0px - 639px` | 4 columns | 16px | 12px - 16px |
| **sm** (Mobile Large) | `640px` | 8 columns | 24px | 16px |
| **md** (Tablet) | `768px` | 12 columns | 32px | 20px |
| **lg** (Desktop nhỏ) | `1024px` | 12 columns | 32px | 24px |
| **xl** (Desktop tiêu chuẩn) | `1280px` | 12 columns | Max width 1200px | 24px |
| **2xl** (Màn hình lớn) | `1536px` | 12 columns | Max width 1440px | 32px |

---

## 7. BIỂU TƯỢNG (ICONS) & COMPONENT `<ol-icon>`

- **Figma Token Nodes**: `#3210:20947` (Toàn bộ kho icon Ôn Luyện) & `#4124:3689` (Biểu tượng loại tệp).
- **Thư viện Icon Component**: Đã đóng gói thành module `@edmicro/olkit` (`projects/olkit/src/lib/icon/icon.component.ts`).
- **Cấu trúc dữ liệu Vector SVG**: SVG nằm trong `projects/olkit/src/lib/icon/collections/<bộ>/` và tra qua `registries/<bộ>.registry.ts` — bốn bộ (`olkit` · `solar` · `mynaui` · `lucide`), tổng **13.179 khoá**, mỗi bộ là một chunk nạp trễ riêng. Xem `documents/base/icons.md`.
  > Bản trước của mục này ghi "lưu trữ tập trung tại `icons.data.ts` với `OL_ICONS`" — cả file lẫn hằng đó **đã bị xoá**. Nhóm icon Ôn Luyện liệt kê dưới đây vẫn đúng, nay nằm trong bộ `olkit`:
  - **1. Biểu tượng loại tệp Ôn Luyện (File Types)**: `file-docx`, `file-pdf`, `file-xlsx`, `file-pptx`, `file-audio`, `file-video`, `file-photo`, `file-zip`, `file-3d`.
  - **2. Biểu tượng thương hiệu & Trí tuệ nhân tạo (Brand & AI)**: `onluyen-ai` (Magic Gradient), `onluyen-logo`.
  - **3. Nền tảng (Foundation)**: `palette`, `book-open`, `ruler`, `box-shadow`, `grid-ruler`, `sparkles`, `grid`, `brush`, `shield`.
  - **4. Điều hướng (Arrows & Navigation)**: `arrow-up`, `arrow-down`, `arrow-left`, `arrow-right`, `chevron-up`, `chevron-down`, `chevron-left`, `chevron-right`, `chevrons-up-down`, `chevron-double-right`, `chevron-double-left`, `arrow-path`, `arrow-up-right`, `external-link`, `maximize`, `minimize`.
  - **5. Giao diện & Thao tác (Interface & Actions)**: `check`, `check-circle`, `check-circle-bold`, `x-mark`, `x-circle`, `x-circle-bold`, `plus`, `plus-circle`, `minus`, `search`, `filter`, `bars-3`, `ellipsis-horizontal`, `ellipsis-vertical`, `gear`, `trash`, `trash-bold`, `pencil`, `copy`, `download`, `upload`, `eye`, `eye-slash`, `lock-closed`, `lock-open`, `heart`, `heart-bold`, `star`, `bookmark`, `share`.
  - **6. Giao tiếp & Tin nhắn (Communication)**: `chat-bubble-bottom-center-text`, `envelope`, `paper-airplane`, `bell`, `bell-bold`, `phone`.
  - **7. Người dùng & Phân quyền (Users & People)**: `user`, `user-bold`, `user-circle`, `user-group`, `user-plus`.
  - **8. Tài liệu & Thư mục (Files & Folders)**: `file`, `document-text`, `folder`, `folder-open`, `clipboard`.
  - **9. Giáo dục & Thi cử (Education & Learning)**: `academic-cap`, `trophy`, `chart-bar`, `light-bulb`.
  - **10. Thời gian & Lịch (Time & Calendar)**: `clock`, `clock-bold`, `calendar`.
  - **11. Vận tải & Line Duotone (Transport)**: `speedometer-low`, `speedometer-middle`, `speedometer-max`, `gas-station`.
  - **12. Trạng thái & Cảnh báo (Status & Alerts)**: `information-circle`, `information-circle-bold`, `exclamation-circle`, `exclamation-triangle`, `sun`, `moon`.
- **Cách dùng `<ol-icon>`**:
  ```html
  <ol-icon name="search" size="md" color="brand" />
  <ol-icon name="file-pdf" [size]="32" />
  <ol-icon name="bell" variant="bold" color="warning" />
  ```
- **Quy cách stroke**: `1.5px` (standard) hoặc `2px` (semibold/bold).
- **Bộ kích thước chuẩn**:
  - `xs`: 12x12px (badge status)
  - `sm`: 16x16px (in-button, menu item)
  - `md`: 20x20px (form inputs, default action buttons)
  - `lg`: 24x24px (header actions, large items)
  - `xl`: 32x32px (card feature icon)
  - `2xl`: 40x40px (hero display icon)
- **Màu sắc Icon**: Thừa kế từ `currentColor` hoặc semantic color token (`brand`, `primary`, `secondary`, `success`, `danger`, `warning`).

---

## 8. ẢNH ĐẠI DIỆN (AVATAR - FIGMA 3197:21106)

- **Sizes (6 kích cỡ)**:
  - `xs`: 18x18px (font text-2xs 10px, status dot 6px, remove button 12px)
  - `sm`: 24x24px (font text-xs 12px, status dot 10px, remove button 14px)
  - `base` / `md`: 32x32px (font text-sm 14px, status dot 8px, remove button 16px)
  - `lg`: 44x44px (font text-lg 18px, status dot 12px, remove button 20px)
  - `xl`: 56x56px (font text-xl 20px, status dot 16px, remove button 20px)
  - `2xl`: 64x64px (font text-2xl 24px, status dot 16px, remove button 20px)
- **Shapes**: `circle` (`rounded-full`) hoặc `rounded` (`rounded-lg`/`rounded-md`).
- **Status Indicator**: Vị trí bottom-right (Online: `#007A55`, Offline: `#C70036`, Alternative: `#D1D5DB`, Busy: Red, Away: Amber).
- **Removable**: Nút close 'X' ở góc top-right cho phép gỡ người dùng khỏi danh sách chọn.
- **Avatar Group**: Xếp chồng với viền border cách ly (`ring-2 ring-white dark:ring-neutral-900`) và huy hiệu đếm `counter="+10"`.
- **Avatar Group Label**: Đặt cạnh tên (`name`) và dòng thông tin phụ (`helper`) như email, chức vụ, lớp học.


---

## 9. HOẠ TIẾT (PATTERNS) & MINH HOẠ (ILLUSTRATIONS) & LOGO

- **Patterns**: Hoạ tiết hình học lưới chấm (Dot grid), đường kẻ sóng (Waves), dải gradient mờ (Aurora blur) cho card cao cấp và banner.
- **Illustrations**: Sử dụng bảng màu chuẩn Brand Blue (`#2B4182`, `#5168AC`, `#D2DCFA`) kết hợp màu phụ trợ để giữ tính đồng nhất nhận diện.
- **Logo Ôn Luyện**:
  - Tỉ lệ chuẩn, vùng an toàn tối thiểu `16px`.
  - Phiên bản màu: Primary Brand Logo trên nền trắng/sáng, White Logo trên nền tối, Monochrome trên văn bản đen trắng.

---

## 10. TRẠNG THÁI TIẾN ĐỘ THỰC HIỆN (CHECKLIST)

- [x] Đã trích xuất và phân tích toàn bộ tokens từ Figma Ôn Luyện Design System.
- [x] Lưu trữ đầy đủ thông số cơ bản vào `documents/thong-so-co-ban.md`.
- [x] Tái cấu trúc menu Sidebar thành 2 nhóm chuẩn: **NỀN TẢNG** và **CƠ BẢN** giống giao diện thiết kế Figma.
- [x] Tích hợp tính năng Accordion Sidebar: Thu gọn/mở rộng nhóm, hiển thị số lượng item và tự động expand nhóm đang có route active.
- [x] Xây dựng trọn bộ Icon Component `<ol-icon>` và Data Vector SVG tập trung (`OL_ICONS`) xuất khẩu ra toàn thư viện.
- [x] Đồng bộ và chuẩn hóa hệ thống biến CSS: `src/styles/tokens.css`, `src/styles/primitives.css`, `src/styles/layout.css`, `src/styles/theme.css`.
- [x] Xây dựng đầy đủ các trang hiển thị trực quan thông số Nền tảng (Màu sắc, Kiểu chữ, Khoảng cách, Bo góc & Đổ bóng, Lưới bố cục, Biểu tượng, Ảnh đại diện, Hoạ tiết, Minh hoạ, Logo).
- [x] Rà soát và đồng bộ các component tại `projects/olkit/src/lib` (Button, Avatar, Badge, Forms, Datepicker, Icon, v.v.).

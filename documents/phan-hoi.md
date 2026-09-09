# ÔN LUYỆN DESIGN SYSTEM - TÀI LIỆU & KẾ HOẠCH TRIỂN KHAI NHÓM PHẢN HỒI (FEEDBACK)

Tài liệu này tổng hợp toàn bộ quy chuẩn thiết kế, thông số kỹ thuật (Figma Specs), kiến trúc Angular Component, API Interfaces, cấu trúc dữ liệu và ví dụ code mẫu đầy đủ cho tất cả **11 thành phần** thuộc nhóm **Phản hồi (Feedback & Overlay / Interactive Status)** trong [Ôn Luyện Design System](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System).

---

## 📑 MỤC LỤC TỔNG QUAN

1. [Kiến Trúc & Quy Chuẩn Chung Nhóm Phản Hồi](#1-kiến-trúc--quy-chuẩn-chung-nhóm-phản-hồi)
2. [1. Cảnh Báo (Alerts) - Figma #3284:18927](#2-1-cảnh-báo-alerts---figma-328418927)
3. [2. Thông Báo Nổi (Toasts) - Figma #3337:16705](#3-2-thông-báo-nổi-toasts---figma-333716705)
4. [3. Dải Thông Báo (Banner) - Figma #248:16106](#4-3-dải-thông-báo-banner---figma-24816106)
5. [4. Hộp Thoại (Modals / Dialogs) - Figma #3284:23179](#5-4-hộp-thoại-modals--dialogs---figma-328423179)
6. [5. Ngăn Kéo (Drawer / Offcanvas) - Figma #13261:80923](#6-5-ngăn-kéo-drawer--offcanvas---figma-1326180923)
7. [6. Bảng Nổi (Popovers) - Figma #3303:16685](#7-6-bảng-nổi-popovers---figma-330316685)
8. [7. Gợi Ý (Tooltips) - Figma #3283:24170](#8-7-gợi-ý-tooltips---figma-328324170)
9. [8. Vòng Quay Tải (Spinners) - Figma #3284:24046](#9-8-vòng-quay-tải-spinners---figma-328424046)
10. [9. Khung Chờ (Skeleton) - Figma #13251:80911](#10-9-khung-chờ-skeleton---figma-1325180911)
11. [10. Danh Sách Xếp Gọn (Accordion) - Figma #3282:18777](#11-10-danh-sách-xếp-gọn-accordion---figma-328218777)
12. [11. Nút Hành Động Nhanh (Speed Dial) - Figma #14231:74723](#12-11-nút-hành-động-nhanh-speed-dial---figma-1423174723)
13. [Kế Hoạch Triển Khai Chi Tiết (Implementation Roadmap)](#13-kế-hoạch-triển-khai-chi-tiết-implementation-roadmap)
14. [Hướng Dẫn Tích Hợp & Nguyên Tắc Khả Dụng (A11y & Best Practices)](#14-hướng-dẫn-tích-hợp--nguyên-tắc-khả-dụng-a11y--best-practices)

---

## 1. KIẾN TRÚC & QUY CHUẨN CHUNG NHÓM PHẢN HỒI

### 1.1. Mục Tiêu & Phạm Vi Thiết Kế
Nhóm thành phần **Phản hồi (Feedback)** cung cấp các giải pháp giao tiếp trạng thái tương tác tức thì, cảnh báo mức độ ưu tiên, hiển thị tiến trình xử lý ngầm, hộp thoại xác nhận quan trọng và các lớp phủ động (Overlays) trên toàn bộ hệ sinh thái ứng dụng Ôn Luyện (Học sinh, Giáo viên, Quản trị viên, Nhà trường).

Tất cả các component trong nhóm tuân thủ nghiêm ngặt các tiêu chuẩn kỹ thuật:
- **Kiến trúc Standalone Component & Angular Signals**: Sử dụng `input()`, `output()`, `model()`, `computed()` và `ChangeDetectionStrategy.OnPush` tối ưu hóa hiệu năng render.
- **Không sử dụng inline CSS tĩnh & Không hardcode px**: 100% sử dụng token màu hệ thống và class tiện ích Tailwind CSS v4 định nghĩa sẵn của bộ kit (`text-sm`, `p-4`, `rounded-xl`, `gap-3`...).
- **Cơ chế Overlay & Dynamic Service**: Với các thành phần như `Toast`, `Modal`, `Drawer`, `Popover`, `Tooltip`, hỗ trợ cả 2 cách thức sử dụng:
  1. **Khai báo Template (Declarative)**: Nhúng trực tiếp selector component trong template HTML.
  2. **Gọi Service Động (Programmatic Injection)**: Khởi tạo thông qua Angular Injectable Service (`OlToastService`, `OlModalService`, `OlDrawerService`) mà không cần render sẵn thẻ trong DOM.
- **Hỗ trợ Dark Mode tự động**: Tương thích hoàn hảo với chế độ sáng/tối (`dark:bg-slate-900`, `dark:border-slate-800`, `dark:text-slate-100`).
- **Khả năng tiếp cận WAI-ARIA**: Cung cấp đầy đủ các thuộc tính trợ năng chuẩn quốc tế (`role="alert"`, `role="status"`, `role="dialog"`, `role="tooltip"`, `role="region"`, `aria-modal="true"`, `aria-live="polite|assertive"`, `aria-expanded`).
- **Quản lý tiêu điểm bàn phím (Focus Trap & Keyboard Trap)**: Tự động khóa tiêu điểm trong Modal/Drawer khi mở, hỗ trợ đóng nhanh bằng phím `Escape`.

---

### 1.2. Bảng Token Màu Sắc & Định Dạng Nhóm Phản Hồi

| Trạng thái / Loại | Light Mode Background | Light Mode Text & Icon | Dark Mode Background | Dark Mode Text | Token Tailwind v4 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Thành công (Success)** | `#ECFDF5` (`emerald-50`) | `#007A55` / `#004F3B` | `rgba(6, 78, 59, 0.4)` | `#6EE7B7` | `bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300` |
| **Cảnh báo (Warning)** | `#FFF8F1` (`amber-50`) | `#FF5A1F` / `#8B3200` | `rgba(120, 53, 15, 0.4)` | `#FCD34D` | `bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300` |
| **Nguy hiểm / Lỗi (Danger / Error)** | `#FEF0F2` (`rose-50`) | `#C70036` / `#8B0836` | `rgba(136, 19, 55, 0.4)` | `#FDA4AF` | `bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300` |
| **Thông tin / Thương hiệu (Info / Brand)** | `#F5F8FF` (`brand-50`) | `#2B4182` / `#152147` | `rgba(30, 58, 138, 0.4)` | `#93C5FD` | `bg-brand-50 text-brand-800 dark:bg-brand-950/40 dark:text-brand-300` |
| **Trung tính / Hệ thống (Neutral / Dark)** | `#F9FAFB` (`gray-50`) | `#1E2939` / `#101828` | `#1E293B` (`slate-800`) | `#F1F5F9` | `bg-gray-50 text-gray-800 dark:bg-slate-800 dark:text-slate-100` |

---

## 2. 1. CẢNH BÁO (ALERTS) - Figma #3284:18927

> **Link Figma Specs:** [Figma #3284:18927 - Feedback Alert Components](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3284-18927)

### 2.1. Cấu Trúc Thành Phần
Component cảnh báo dùng để thông báo các sự kiện quan trọng trong luồng học tập, nộp bài, hết hạn tài khoản hoặc bảo trì hệ thống.

```mermaid
graph TD
    A[Alert Container: Rounded 12px, Padding 16px, Border 1px] --> B[Leading Icon: 20px SVG, Color Status]
    A --> C[Content Area: Title Semibold + Description Regular + Bullet List]
    A --> D[Action Area: Link Buttons / Action Buttons / CTA]
    A --> E[Trailing Dismiss Button: Close Icon 16px, Hover State]
```

### 2.2. Các Biến Thể Chuẩn Trong Figma Specs (#3284:18927)
1. **Subtle / Soft Alert (Mặc định)**: Nền nhạt pastel (`bg-emerald-50`, `bg-rose-50`, `bg-amber-50`, `bg-brand-50`), viền nhẹ (`border-emerald-200`), chữ đậm tương phản cao.
2. **Left-Border Accent Alert**: Viền bên trái dày `border-l-4` tạo điểm nhấn mạnh mẽ cho các thông báo khẩn cấp.
3. **Outlined / Minimal Alert**: Nền trong suốt hoặc trắng, viền mảnh màu trạng thái, phù hợp đặt trong card nội dung học tập.
4. **Solid / Filled Alert**: Nền màu đậm (`bg-brand-700`, `bg-rose-600`, `bg-emerald-600`), chữ trắng nổi bật tối đa.
5. **Dismissible Alert**: Có nút [X] góc phải cho phép người dùng tắt thông báo kèm hiệu ứng trượt mờ dần (`fade-out`).
6. **Card / Rich Content Alert**: Chứa tiêu đề lớn, mô tả dài, danh sách lưu ý dạng bullet point và cụm 2 nút hành động (Ví dụ: *"Nâng cấp tài khoản"* & *"Để sau"*).

### 2.3. Bảng Thuộc Tính & API (`OlAlertComponent`)

| Thuộc tính (Input) | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[type]` | `'info' \| 'success' \| 'warning' \| 'danger' \| 'neutral'` | `'info'` | Loại trạng thái cảnh báo |
| `[variant]` | `'subtle' \| 'solid' \| 'bordered' \| 'accent-left'` | `'subtle'` | Phong cách hiển thị viền và nền |
| `[title]` | `string` | `''` | Tiêu đề in đậm của cảnh báo |
| `[icon]` | `string \| boolean` | `true` | Tên icon hoặc bật/tắt icon mặc định theo type |
| `[dismissible]` | `boolean` | `false` | Bật nút đóng cảnh báo góc phải |
| `[rounded]` | `'none' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | `'lg'` | Bo góc viền |
| `(onDismiss)` | `output<void>()` | - | Sự kiện bắn ra khi người dùng ấn nút đóng |

### 2.4. Code Mẫu Triển Khai Angular

```typescript
import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertComponent, ButtonComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-alert-demo',
  standalone: true,
  imports: [CommonModule, AlertComponent, ButtonComponent, IconComponent],
  template: `
    <div class="flex flex-col gap-4">
      <!-- Cảnh báo thành công có nút đóng -->
      <ol-alert 
        type="success" 
        title="Nộp bài thành công!" 
        [dismissible]="true" 
        (onDismiss)="handleDismiss()">
        Kết quả bài thi Đánh giá năng lực của bạn đã được ghi nhận với điểm số 9.2/10.
      </ol-alert>

      <!-- Cảnh báo nguy hiểm dạng viền nhấn trái có nút hành động -->
      <ol-alert 
        type="danger" 
        variant="accent-left" 
        title="Tài khoản sắp hết hạn gói Pro">
        <p class="text-sm">Gói luyện thi VIP sẽ hết hạn sau 2 ngày nữa. Hãy gia hạn ngay để không bị gián đoạn lộ trình ôn luyện.</p>
        <div class="mt-3 flex gap-2">
          <ol-button size="sm" variant="danger">Gia hạn ngay</ol-button>
          <ol-button size="sm" variant="outline">Xem chi tiết gói</ol-button>
        </div>
      </ol-alert>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertDemoComponent {
  handleDismiss(): void {
    console.log('Alert dismissed');
  }
}
```

---

## 3. 2. THÔNG BÁO NỔI (TOASTS / SNACKBAR) - Figma #3337:16705

> **Link Figma Specs:** [Figma #3337:16705 - Feedback Toast Notifications](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3337-16705)

### 3.1. Cấu Trúc Thành Phần
Thông báo nổi là dạng tin nhắn phản hồi nhanh xuất hiện tạm thời trên màn hình để xác nhận hành động vừa thực hiện (lưu nháp, gửi câu hỏi, sao chép liên kết) mà không gián đoạn tương tác của người dùng.

```mermaid
graph TD
    A[Toast Container: Fixed Screen Position, Z-Index 50, Stack Queue] --> B[Single Toast Item: Shadow-lg, Rounded 12px, Max-w 420px]
    B --> C[Status Icon / User Avatar / Indicator]
    B --> D[Text Body: Title 14px Semibold + Message 13px Regular + Timestamp]
    B --> E[Action Button: 'Hoàn tác' / 'Xem ngay']
    B --> F[Dismiss [X] Button]
    B --> G[Progress Timer Bar: Auto countdown animation]
```

### 3.2. Các Biến Thể Chuẩn Trong Figma Specs (#3337:16705)
1. **Simple Status Toast**: Biểu tượng trạng thái + Thông điệp ngắn (Thành công, Lỗi, Cảnh báo, Thông tin).
2. **Interactive Action Toast**: Chứa nút bấm *"Hoàn tác"* (Undo) hoặc *"Xem chi tiết"* (View).
3. **User Message / Avatar Toast**: Hiển thị ảnh đại diện giáo viên phản hồi bài tập, tên người gửi và nội dung tin nhắn.
4. **Auto-Dismiss Progress Toast**: Thanh đo thời gian chạy từ 100% về 0% theo thời lượng `duration` (mặc định 4000ms).
5. **Toast Stacking & Positioning**: Hỗ trợ 6 vị trí: `top-right`, `top-left`, `top-center`, `bottom-right`, `bottom-left`, `bottom-center`.

### 3.3. Dịch Vụ `OlToastService` & API Khởi Tạo Động

```typescript
export interface ToastConfig {
  id?: string;
  type?: 'success' | 'danger' | 'warning' | 'info' | 'neutral';
  title?: string;
  message: string;
  duration?: number; // Milliseconds, 0 = không tự đóng
  position?: 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center';
  actionLabel?: string;
  onAction?: () => void;
  showProgress?: boolean;
  avatar?: string;
}
```

### 3.4. Code Mẫu Triển Khai Angular Service

```typescript
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { ToastService, ButtonComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-toast-demo',
  standalone: true,
  imports: [ButtonComponent],
  template: `
    <div class="flex flex-wrap gap-3">
      <ol-button variant="success" (onClick)="showSuccessToast()">Toast Thành công</ol-button>
      <ol-button variant="danger" (onClick)="showErrorToast()">Toast Báo lỗi</ol-button>
      <ol-button variant="outline" (onClick)="showUndoToast()">Toast Có hoàn tác</ol-button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastDemoComponent {
  private readonly toast = inject(ToastService);

  showSuccessToast(): void {
    this.toast.success('Đã lưu bài làm vào hệ thống!', {
      title: 'Thành công',
      duration: 3500,
      showProgress: true,
    });
  }

  showErrorToast(): void {
    this.toast.error('Mất kết nối mạng. Vui lòng kiểm tra lại đường truyền!', {
      title: 'Lỗi nộp bài',
      duration: 5000,
    });
  }

  showUndoToast(): void {
    this.toast.info('Đã xóa câu hỏi khỏi đề thi.', {
      title: 'Đã xóa',
      actionLabel: 'Hoàn tác',
      onAction: () => console.log('Đã khôi phục câu hỏi!'),
    });
  }
}
```

---

## 4. 3. DẢI THÔNG BÁO (BANNER) - Figma #248:16106

> **Link Figma Specs:** [Figma #248:16106 - Feedback Banner Components](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=248-16106)

### 4.1. Cấu Trúc Thành Phần
Banner là dải thông báo trải dài toàn bộ chiều rộng màn hình (Full-width), thường đặt ở đỉnh trang (Top Header) hoặc đáy màn hình (Bottom Floating) để truyền tải thông điệp quan trọng của hệ thống, khuyến mãi, chính sách cookie hoặc cập nhật phiên bản ứng dụng.

```mermaid
graph TD
    A[Banner Wrapper: Full-width, Border-b, Sticky / Fixed / Inline] --> B[Inner Container: Max-w-7xl, Centered, Flex-row, Gap-4]
    B --> C[Leading Badge / Icon: 'Mới' / 'Hot' / Loa thông báo]
    B --> D[Text Content: Link điều hướng + Highlight text]
    B --> E[CTA Button: 'Đăng ký ngay' / 'Đồng ý' / 'Tìm hiểu thêm']
    B --> F[Dismiss Close Button]
```

### 4.2. Các Biến Thể Chuẩn Trong Figma Specs (#248:16106)
1. **Top Announcement Banner (Thanh sự kiện đỉnh)**: Nền Brand hoặc Gradient (`bg-gradient-to-r from-brand-700 to-indigo-600 text-white`), hiển thị kỳ thi thử Quốc Gia sắp diễn ra.
2. **System Maintenance Banner (Bảo trì hệ thống)**: Nền vàng cảnh báo (`bg-amber-500 text-slate-900`), thông báo lịch nâng cấp máy chủ.
3. **Cookie / Privacy Consent Banner (Chấp thuận chính sách)**: Nền tối nổi ở đáy màn hình kèm nút *"Đồng ý tất cả"* và *"Tùy chỉnh"*.
4. **Floating Marketing Banner**: Nổi góc đáy màn hình với bo góc lớn và bóng đổ `shadow-2xl`.
5. **Dismiss Persistence**: Lưu trạng thái đã tắt vào `localStorage` theo key để không hiển thị lại cho cùng một phiên người dùng.

### 4.3. Bảng Thuộc Tính & API (`OlBannerComponent`)

| Thuộc tính (Input) | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[position]` | `'top-fixed' \| 'top-sticky' \| 'inline' \| 'bottom-floating'` | `'top-sticky'` | Vị trí đặt banner trên giao diện |
| `[variant]` | `'brand' \| 'gradient' \| 'warning' \| 'dark' \| 'subtle'` | `'brand'` | Phong cách màu sắc chủ đạo |
| `[storageKey]` | `string` | `''` | Khóa lưu trạng thái tắt vào localStorage |
| `[dismissible]` | `boolean` | `true` | Cho phép người dùng tắt banner |
| `(onDismiss)` | `output<void>()` | - | Sự kiện kích hoạt khi đóng banner |

---

## 5. 4. HỘP THOẠI (MODALS / DIALOGS) - Figma #3284:23179

> **Link Figma Specs:** [Figma #3284:23179 - Feedback Modal Components](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3284-23179)

### 5.1. Cấu Trúc Thành Phần
Hộp thoại che phủ màn hình với lớp phông nền tối (Backdrop Overlay), yêu cầu người dùng tập trung xử lý một tác vụ cụ thể trước khi tiếp tục (Xác nhận nộp bài thi, Đăng nhập, Tạo lớp học, Xem trước tài liệu).

```mermaid
graph TD
    A[Modal Overlay: Fixed Inset-0, Bg-slate-900/60, Backdrop-blur-sm, Z-Index 50] --> B[Modal Container: Flex, Items-center, Justify-center, P-4]
    B --> C[Modal Card: Bg-white dark:bg-slate-900, Rounded-2xl, Shadow-2xl, Border]
    C --> D[Modal Header: Title 18px Bold + Subtitle + Close [X] Button]
    C --> E[Modal Body: Content Projection / Form Inputs / Scrollable Area]
    C --> F[Modal Footer: Primary Action Button + Secondary Cancel Button]
```

### 5.2. Các Biến Thể Chuẩn Trong Figma Specs (#3284:23179)
1. **Confirmation Dialog (Hộp thoại xác nhận nguy hiểm / quan trọng)**:
   - Icon tròn nổi bật ở trên (`bg-rose-100 text-rose-600` với biểu tượng thùng rác hoặc cảnh báo).
   - Tiêu đề: *"Bạn có chắc chắn muốn nộp bài thi?"*.
   - Mô tả: *"Sau khi nộp, bạn sẽ không thể thay đổi đáp án đã chọn."*.
   - Nút: *"Xác nhận nộp bài"* (Đỏ/Xanh) và *"Tiếp tục làm bài"* (Xám viền).
2. **Form / Task Modal (Hộp thoại biểu mẫu)**: Kích thước vừa (`md`/`lg`), chứa form nhập liệu thêm học sinh, phân quyền giáo viên hoặc đổi mật khẩu.
3. **Media / Document Preview Modal (Hộp thoại xem trước tài liệu/video)**: Kích thước lớn (`xl`/`full`), có thanh cuộn độc lập cho nội dung dài.
4. **Kích thước tiêu chuẩn**:
   - `sm`: `max-w-sm` (384px) - Xác nhận đơn giản.
   - `md`: `max-w-md` (448px) - Thông báo chuẩn.
   - `lg`: `max-w-lg` (512px) - Form nhập liệu ngắn.
   - `xl`: `max-w-2xl` (672px) - Quản lý dữ liệu.
   - `full`: `max-w-5xl` (1024px) - Báo cáo & Đề thi hoàn chỉnh.

### 5.3. Bảng Thuộc Tính & API (`OlModalComponent`)

| Thuộc tính (Input / Model) | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[(isOpen)]` | `model<boolean>(false)` | `false` | Trạng thái hiển thị 2-way binding |
| `[size]` | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | `'md'` | Chiều rộng tối đa của hộp thoại |
| `[title]` | `string` | `''` | Tiêu đề hộp thoại |
| `[closeOnBackdrop]` | `boolean` | `true` | Đóng khi bấm vào vùng nền đen mờ |
| `[closeOnEscape]` | `boolean` | `true` | Đóng khi bấm phím Escape trên bàn phím |
| `[centered]` | `boolean` | `true` | Căn giữa khung nhìn theo trục dọc |
| `(onClose)` | `output<void>()` | - | Sự kiện bắn ra khi đóng hộp thoại |

### 5.4. Code Mẫu Triển Khai Angular

```typescript
import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent, ButtonComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-modal-demo',
  standalone: true,
  imports: [CommonModule, ModalComponent, ButtonComponent, IconComponent],
  template: `
    <ol-button variant="danger" (onClick)="showConfirmModal.set(true)">
      Kết thúc bài thi
    </ol-button>

    <!-- Modal Xác nhận nộp bài -->
    <ol-modal 
      [(isOpen)]="showConfirmModal" 
      size="sm" 
      [closeOnBackdrop]="true">
      <div class="p-6 text-center">
        <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
          <ol-icon name="alert-triangle" size="28" />
        </div>
        <h3 class="mb-2 text-lg font-bold text-gray-900 dark:text-white">Nộp bài thi ngay?</h3>
        <p class="mb-6 text-sm text-gray-600 dark:text-slate-400">
          Bạn còn <strong class="text-brand-600">5 câu hỏi</strong> chưa điền đáp án. Bạn có chắc chắn muốn nộp sớm không?
        </p>
        <div class="flex justify-center gap-3">
          <ol-button variant="outline" (onClick)="showConfirmModal.set(false)">Tiếp tục làm bài</ol-button>
          <ol-button variant="primary" (onClick)="submitExam()">Xác nhận nộp</ol-button>
        </div>
      </div>
    </ol-modal>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalDemoComponent {
  readonly showConfirmModal = signal<boolean>(false);

  submitExam(): void {
    this.showConfirmModal.set(false);
    console.log('Đã nộp bài thi!');
  }
}
```

---

## 6. 5. NGĂN KÉO (DRAWER / OFFCANVAS) - Figma #13261:80923

> **Link Figma Specs:** [Figma #13261:80923 - Feedback Drawer Components](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=13261-80923)

### 6.1. Cấu Trúc Thành Phần
Ngăn kéo trượt từ các mép màn hình (Trái, Phải, Trên, Dưới) đè lên nội dung chính, lý tưởng cho các bộ lọc nâng cao (Filter Sidebar), chi tiết bài giảng, menu điều hướng di động hoặc giỏ hàng/thanh toán.

```mermaid
graph TD
    A[Drawer Overlay: Fixed Inset-0, Bg-slate-900/50, Transition Fade] --> B[Drawer Panel: Fixed Edge Position, Transition Transform Duration 300ms]
    B --> C[Drawer Header: Title + Subtitle + Close [X] Button]
    B --> D[Drawer Body: Scrollable Vertical Container]
    B --> E[Drawer Footer: Sticky Actions: 'Áp dụng bộ lọc' / 'Đặt lại']
```

### 6.2. Các Biến Thể Chuẩn Trong Figma Specs (#13261:80923)
1. **Right Drawer (Ngăn kéo mép phải - Mặc định)**: Bảng lọc kết quả tìm kiếm câu hỏi, bảng chi tiết kết quả học tập của từng học sinh (`width: 400px` - `600px`).
2. **Left Drawer (Ngăn kéo mép trái)**: Menu điều hướng mobile, danh sách chương mục bài học.
3. **Bottom Drawer (Action Sheet đáy di động)**: Bảng chọn thao tác nhanh trên mobile, danh sách chia sẻ hoặc chọn môn học thi.
4. **Backdrop & Non-Backdrop Mode**: Hỗ trợ chế độ có nền mờ khóa màn hình hoặc chế độ thanh bên trượt cho phép tương tác song song với nội dung phía sau.

### 6.3. Bảng Thuộc Tính & API (`OlDrawerComponent`)

| Thuộc tính (Input / Model) | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[(isOpen)]` | `model<boolean>(false)` | `false` | Trạng thái đóng/mở 2-way binding |
| `[placement]` | `'left' \| 'right' \| 'top' \| 'bottom'` | `'right'` | Vị trí mép trượt xuất hiện |
| `[size]` | `'sm' \| 'md' \| 'lg' \| 'full'` | `'md'` | Độ rộng / chiều cao của ngăn kéo |
| `[title]` | `string` | `''` | Tiêu đề đầu trang ngăn kéo |
| `[backdrop]` | `boolean` | `true` | Bật lớp phông nền tối mờ |

---

## 7. 6. BẢNG NỔI (POPOVERS) - Figma #3303:16685

> **Link Figma Specs:** [Figma #3303:16685 - Feedback Popover Components](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3303-16685)

### 7.1. Cấu Trúc Thành Phần
Bảng nổi hiển thị nội dung phong phú có tính tương tác cao (Interactive Rich Content) định vị gắn liền với phần tử kích hoạt (Trigger Element), hỗ trợ mũi tên chỉ hướng (Arrow Pointer).

```mermaid
graph TD
    A[Trigger Element: Button / Icon / Avatar] -->|Click / Hover| B[Popover Floating Card: Absolute / Fixed, Z-Index 40]
    B --> C[Popover Arrow: Positioned automatically at anchor point]
    B --> D[Popover Header: User Avatar + Name + Role Badge]
    B --> E[Popover Body: Quick Bio, Statistics, Quick Action Links]
    B --> F[Popover Footer: Follow / Message Buttons]
```

### 7.2. Các Biến Thể Chuẩn Trong Figma Specs (#3303:16685)
1. **User Profile Card Popover**: Khi rê chuột hoặc click vào Avatar học sinh/giáo viên, hiển thị tóm tắt thông tin: Trường học, Hạng thành tích, Số bài đã làm, Nút nhắn tin.
2. **Filter Popover**: Chứa cụm checkbox chọn môn học (Toán, Lý, Hóa) hoặc cấp lớp học gắn ngay dưới nút bấm Bộ lọc.
3. **Confirmation Popover (Popconfirm)**: Thay vì mở modal to, hiển thị hộp hỏi *"Xóa câu này?"* kèm 2 nút [Hủy] [Xác nhận] ngay cạnh nút thùng rác.
4. **Rich Form Popover**: Ô đổi nhanh nhãn bài học hoặc chọn màu đánh dấu câu hỏi khó.

### 7.3. Bảng Thuộc Tính & API (`OlPopoverDirective` / `OlPopoverComponent`)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[olPopover]` | `TemplateRef<any> \| string` | `null` | Template hoặc nội dung cần hiển thị trong bảng nổi |
| `[placement]` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'top-start' \| 'bottom-end'` | `'bottom'` | Vị trí định vị neo theo trigger |
| `[trigger]` | `'click' \| 'hover' \| 'focus'` | `'click'` | Sự kiện kích hoạt mở popover |
| `[showArrow]` | `boolean` | `true` | Hiển thị mũi tên tam giác trỏ vào nút |
| `[offset]` | `number` | `8` | Khoảng cách pixel giữa trigger và panel nổi |

---

## 8. 7. GỢI Ý (TOOLTIPS) - Figma #3283:24170

> **Link Figma Specs:** [Figma #3283:24170 - Feedback Tooltip Components](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3283-24170)

### 8.1. Cấu Trúc Thành Phần
Gợi ý là các nhãn văn bản súc tích nổi lên khi người dùng di chuột qua (Hover) hoặc tập trung bàn phím (Focus) vào một biểu tượng hoặc nút bấm để giải thích ý nghĩa tính năng.

### 8.2. Các Biến Thể Chuẩn Trong Figma Specs (#3283:24170)
1. **Dark Theme Tooltip (Mặc định)**: Nền tối sâu (`bg-slate-900 text-white`), bo góc nhỏ `rounded-md`, mũi tên sắc nét `arrow-dark`.
2. **Light Theme Tooltip**: Nền trắng (`bg-white text-slate-900 border border-gray-200 shadow-md`).
3. **Brand Theme Tooltip**: Nền xanh Ôn Luyện (`bg-brand-700 text-white`).
4. **Rich Tooltip (With Shortcut & Title)**: Chứa mô tả ngắn kèm tổ hợp phím tắt minh họa (Ví dụ: *"Lưu câu hỏi (Ctrl + S)"*).
5. **4 Hướng Định Vị**: `top`, `bottom`, `left`, `right`.

### 8.3. Bảng Thuộc Tính & API (`OlTooltipDirective`)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[olTooltip]` | `string` | `''` | Nội dung câu giải thích |
| `[tooltipPosition]` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | Hướng hiển thị gợi ý |
| `[tooltipTheme]` | `'dark' \| 'light' \| 'brand'` | `'dark'` | Tông màu nền của gợi ý |
| `[tooltipDelay]` | `number` | `150` | Độ trễ mili-giây trước khi hiện để tránh giật lag |

---

## 9. 8. VÒNG QUAY TẢI (SPINNERS) - Figma #3284:24046

> **Link Figma Specs:** [Figma #3284:24046 - Feedback Spinner Components](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3284-24046)

### 9.1. Cấu Trúc Thành Phần
Vòng quay tải dùng để thông báo trạng thái hệ thống đang chờ phản hồi từ máy chủ (Gửi bài thi, Đang chấm điểm AI, Tải danh sách đề thi).

### 9.2. Các Biến Thể Chuẩn Trong Figma Specs (#3284:24046)
1. **Standard Circular Spinner**: Vòng tròn xoay viền khuyết mượt mà (`border-t-brand-600 animate-spin`).
2. **Pulse / Wave Dots Spinner**: 3 hoặc 4 chấm tròn nhấp nhô lượn sóng (`animate-bounce / pulse delay`).
3. **Brand Logo Pulse Spinner**: Biểu tượng logo Ôn Luyện nhấp nháy chuyển động mờ ảo khi tải toàn trang.
4. **Button Inline Spinner**: Spinner kích thước nhỏ `xs`/`sm` đặt lồng bên trong nút bấm khi đang ở trạng thái `loading="true"`.
5. **Kích thước chuẩn**:
   - `xs`: `12px` (`w-3 h-3`) - Nhúng trong badge / input nhỏ.
   - `sm`: `16px` (`w-4 h-4`) - Nhúng trong nút chuẩn.
   - `md`: `24px` (`w-6 h-6`) - Tải từng khối thẻ.
   - `lg`: `36px` (`w-9 h-9`) - Tải bảng dữ liệu.
   - `xl`: `48px` (`w-12 h-12`) - Tải toàn trang (Full Page Loader).

### 9.3. Bảng Thuộc Tính & API (`OlSpinnerComponent`)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[size]` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Kích thước vòng quay |
| `[color]` | `'brand' \| 'white' \| 'success' \| 'warning' \| 'danger' \| 'gray'` | `'brand'` | Màu sắc nét viền |
| `[variant]` | `'circle' \| 'dots' \| 'pulse'` | `'circle'` | Kiểu dáng chuyển động |

---

## 10. 9. KHUNG CHỜ (SKELETON) - Figma #13251:80911

> **Link Figma Specs:** [Figma #13251:80911 - Feedback Skeleton Components](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=13251-80911)

### 10.1. Cấu Trúc Thành Phần
Khung chờ giữ nguyên bố cục cấu trúc giao diện tương lai bằng các hình khối chuyển động mờ nhạt (`animate-pulse`), mang lại cảm giác phản hồi nhanh hơn nhiều so với việc để trống màn hình.

### 10.2. Các Khối Hình Chuẩn Trong Figma Specs (#13251:80911)
1. **Skeleton Text Line**: Các thanh ngang bo tròn với chiều cao tương ứng `text-xs`, `text-sm`, `text-base`, `text-xl` và độ rộng ngẫu nhiên `w-3/4`, `w-1/2`, `w-full`.
2. **Skeleton Circle (Avatar)**: Hình tròn mô phỏng ảnh đại diện học sinh (`w-10 h-10 rounded-full`).
3. **Skeleton Card (Thẻ bài giảng)**: Khối hình chữ nhật ảnh bìa + 2 dòng tiêu đề + nút bấm bên dưới.
4. **Skeleton Table Rows**: Các dòng bảng giả lập giữ đúng số cột thực tế để chống giật bố cục (CLS - Cumulative Layout Shift).

### 10.3. Bảng Thuộc Tính & API (`OlSkeletonComponent`)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[type]` | `'text' \| 'avatar' \| 'card' \| 'button' \| 'image' \| 'custom'` | `'text'` | Dạng khung chờ mẫu |
| `[width]` | `string` | `'100%'` | Chiều rộng tùy chỉnh |
| `[height]` | `string` | `'1rem'` | Chiều cao tùy chỉnh |
| `[rounded]` | `'none' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | `'md'` | Mức độ bo viền khung |
| `[animation]` | `'pulse' \| 'wave' \| 'none'` | `'pulse'` | Hiệu ứng nhịp điệu ánh sáng |

---

## 11. 10. DANH SÁCH XẾP GỌN (ACCORDION) - Figma #3282:18777

> **Link Figma Specs:** [Figma #3282:18777 - Feedback Accordion Components](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3282-18777)

### 11.1. Cấu Trúc Thành Phần
Accordion cho phép ẩn/hiện các phần nội dung theo danh sách dọc để tiết kiệm không gian màn hình, tối ưu cho mục Hỏi đáp thường gặp (FAQ), danh sách các chương học & bài tập con, hoặc cấu hình cài đặt nhiều mục.

```mermaid
graph TD
    A[Accordion Container: Border / Flush / Separated Cards] --> B[Accordion Item 1: Open State]
    A --> C[Accordion Item 2: Collapsed State]
    B --> D[Item Header: Title Semibold + Badge + Chevron Icon Rotate 180deg]
    B --> E[Item Content: Animated Expand Slide Down, Padding 16px]
```

### 11.2. Các Biến Thể Chuẩn Trong Figma Specs (#3282:18777)
1. **Flush Accordion**: Không viền ngoài, chỉ có đường kẻ phân cách mảnh giữa các mục, phù hợp đặt trong trang FAQ tài liệu.
2. **Bordered Accordion**: Bao quanh toàn bộ danh sách bằng viền bo tròn `rounded-xl border border-gray-200`.
3. **Separated Cards Accordion**: Mỗi mục là một thẻ Card độc lập có khoảng cách `gap-3` và bóng mờ nhẹ `shadow-sm`.
4. **Single vs Multiple Expand**:
   - `multiple="false"`: Khi mở mục mới, mục cũ tự động đóng lại (Accordion cổ điển).
   - `multiple="true"`: Cho phép mở nhiều mục cùng lúc để đối chiếu kiến thức.

### 11.3. Bảng Thuộc Tính & API (`OlAccordionComponent` & `OlAccordionItemComponent`)

| Thành phần | Thuộc tính (Input / Model) | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `OlAccordion` | `[multiple]` | `boolean` | `false` | Cho phép mở nhiều mục đồng thời |
| `OlAccordion` | `[variant]` | `'bordered' \| 'flush' \| 'separated'` | `'bordered'` | Kiểu viền và bố cục |
| `OlAccordionItem` | `[(isOpen)]` | `model<boolean>(false)` | `false` | Trạng thái mở của từng mục |
| `OlAccordionItem` | `[title]` | `string` | `''` | Tiêu đề thanh tiêu đề |
| `OlAccordionItem` | `[disabled]` | `boolean` | `false` | Vô hiệu hóa đóng mở mục |

---

## 12. 11. NÚT HÀNH ĐỘNG NHANH (SPEED DIAL / FAB) - Figma #14231:74723

> **Link Figma Specs:** [Figma #14231:74723 - Feedback Speed Dial Components](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=14231-74723)

### 12.1. Cấu Trúc Thành Phần
Nút hành động nổi (Floating Action Button - FAB) kèm menu bung tỏa nhanh (Speed Dial) đặt ở các góc màn hình, gom nhóm từ 3 đến 6 phím tắt thao tác nhanh (Hỗ trợ trực tuyến, Báo lỗi câu hỏi, Ghi chú nhanh, Thêm bài tập mới).

```mermaid
graph TD
    A[Floating Speed Dial Container: Fixed Bottom-Right Z-Index 40] --> B[Main FAB Trigger: 56px Circle, Brand Color, Shadow-xl, Plus Icon Rotate 45deg]
    B -->|Click / Hover| C[Actions Stack: Animated Transition Stagger 50ms]
    C --> D[Action 1: Circle Button 44px + Text Label Tooltip Left]
    C --> E[Action 2: Circle Button 44px + Text Label Tooltip Left]
    C --> F[Action 3: Circle Button 44px + Text Label Tooltip Left]
```

### 12.2. Các Biến Thể Chuẩn Trong Figma Specs (#14231:74723)
1. **Vertical Upward Dial (Mặc định)**: Nút chính ở góc dưới phải, khi kích hoạt các nút con bung dần lên phía trên kèm nhãn chữ chú thích bên trái.
2. **Horizontal Dial (Bung ngang)**: Bung các nút con sang trái hoặc sang phải trên các thanh công cụ làm bài thi.
3. **Trigger Mode**:
   - `trigger="click"`: Bấm để mở/đóng.
   - `trigger="hover"`: Rê chuột để bung tỏa mượt mà.
4. **Biến đổi Icon**: Khi mở, icon dấu cộng `+` tự động xoay `rotate-45` biến thành dấu nhân `x` để đóng.

### 12.3. Bảng Thuộc Tính & API (`OlSpeedDialComponent` & `OlSpeedDialItemComponent`)

| Thành phần | Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `OlSpeedDial` | `[direction]` | `'up' \| 'down' \| 'left' \| 'right'` | `'up'` | Hướng bung các phím tắt con |
| `OlSpeedDial` | `[trigger]` | `'click' \| 'hover'` | `'click'` | Phương thức kích hoạt |
| `OlSpeedDial` | `[position]` | `'bottom-right' \| 'bottom-left' \| 'top-right' \| 'top-left'` | `'bottom-right'` | Vị trí neo góc màn hình |
| `OlSpeedDialItem` | `[icon]` | `string` | `''` | Tên icon của hành động |
| `OlSpeedDialItem` | `[label]` | `string` | `''` | Nhãn chữ giải thích hành động |
| `OlSpeedDialItem` | `(onClick)` | `output<void>()` | - | Sự kiện khi nhấn vào hành động |

---

## 13. KẾ HOẠCH TRIỂN KHAI CHI TIẾT (IMPLEMENTATION ROADMAP)

### Bảng Phân Công 11 Thành Phần Nhóm Phản Hồi

| STT | Thành phần | Figma Specs | Vị trí thư viện (`projects/olkit/src/lib/`) | Vị trí Docs (`src/app/modules/docs/`) | Độ ưu tiên |
| :-: | :--- | :--- | :--- | :--- | :-: |
| 1 | **Alerts** (Cảnh báo) | #3284:18927 | `alert/` (`ol-alert`) | `alerts-doc/` | ⭐⭐⭐ P1 |
| 2 | **Toasts** (Thông báo nổi) | #3337:16705 | `toast/` (`ol-toast`, `OlToastService`) | `toast-doc/` | ⭐⭐⭐ P1 |
| 3 | **Banner** (Dải thông báo) | #248:16106 | `banner/` (`ol-banner`) | `banner-doc/` | ⭐⭐ P2 |
| 4 | **Modals** (Hộp thoại) | #3284:23179 | `modal/` (`ol-modal`, `OlModalService`) | `modal-doc/` | ⭐⭐⭐ P1 |
| 5 | **Drawer** (Ngăn kéo) | #13261:80923 | `drawer/` (`ol-drawer`, `OlDrawerService`) | `drawer-doc/` | ⭐⭐ P2 |
| 6 | **Popovers** (Bảng nổi) | #3303:16685 | `popover/` (`ol-popover`, `[olPopover]`) | `popover-doc/` | ⭐⭐ P2 |
| 7 | **Tooltips** (Gợi ý) | #3283:24170 | `tooltip/` (`[olTooltip]`) | `tooltip-doc/` | ⭐⭐⭐ P1 |
| 8 | **Spinners** (Vòng quay tải) | #3284:24046 | `spinner/` (`ol-spinner`) | `spinner-doc/` | ⭐⭐⭐ P1 |
| 9 | **Skeleton** (Khung chờ) | #13251:80911 | `skeleton/` (`ol-skeleton`) | `skeleton-doc/` | ⭐⭐⭐ P1 |
| 10 | **Accordion** (Danh sách xếp gọn) | #3282:18777 | `accordion/` (`ol-accordion`, `ol-accordion-item`) | `accordion-doc/` | ⭐⭐⭐ P1 |
| 11 | **Speed Dial** (Nút hành động nhanh) | #14231:74723 | `speed-dial/` (`ol-speed-dial`, `ol-speed-dial-item`) | `speed-dial-doc/` | ⭐⭐ P2 |

---

### Các Giai Đoạn Thực Hiện Chuẩn Hóa

#### Giai Đoạn 1: Rà Soát & Hoàn Thiện Core Library (`projects/olkit/src/lib/`)
- [ ] Kiểm tra 100% component đã sử dụng Standalone + Signal-based inputs (`input()`, `output()`, `model()`).
- [ ] Loại bỏ triệt để các thuộc tính `style=""` inline và các class hardcode pixel tùy tiện (`h-[28px]`, `w-[120px]`).
- [ ] Đảm bảo đầy đủ cơ chế Injection Service độc lập cho `ToastService`, `ModalService`, `DrawerService`.
- [ ] Hoàn thiện Dark mode tokens cho 11 component tương thích biến Tailwind v4.

#### Giai Đoạn 2: Tổ Chức Menu Điều Hướng Showcase (`src/app/modules/layout/`)
- [ ] Cập nhật `layout.ts` thêm nhóm menu `feedbackList` (PHẢN HỒI) với đầy đủ 11 liên kết và icon chỉ mục chuẩn.
- [ ] Đăng ký khai báo routes trong `src/app/app.routes.ts` cho các trang tài liệu còn thiếu (`/banner`, `/drawer`, `/popover`, `/speed-dial`).
- [ ] Tích hợp tính năng tự động mở rộng nhóm menu Phản hồi (`feedbackExpanded`) khi người dùng truy cập route liên quan.

#### Giai Đoạn 3: Xây Dựng Trang Tài Liệu Showcase Tương Tác
- [ ] Xây dựng giao diện Showcase chi tiết cho từng thành phần (Live Interactive Playground, Bảng tra cứu Props/Events, Mã nguồn Angular Copy-paste).
- [ ] Bổ sung các ví dụ thực tế trong ngữ cảnh nền tảng giáo dục Ôn Luyện (Nộp bài thi, Báo cáo tiến độ, Chấm điểm AI, Hộp hỏi đáp).

#### Giai Đoạn 4: Kiểm Thử Đa Trình Duyệt & Khả Năng Tiếp Cận (A11y Verification)
- [ ] Kiểm tra điều hướng phím: Tab index, phím Escape đóng Modal/Drawer/Popover/Tooltip.
- [ ] Kiểm tra tương thích Dark Mode trên cả 11 thành phần.
- [ ] Đảm bảo không có lỗi render hay cảnh báo console trong suốt quá trình thao tác.

---

## 14. HƯỚNG DẪN TÍCH HỢP & NGUYÊN TẮC KHẢ DỤNG (A11Y & BEST PRACTICES)

### 14.1. Tiêu Chuẩn Trợ Năng (WAI-ARIA Accessibility)
1. **Alerts & Toasts**:
   - Sử dụng `role="alert"` và `aria-live="assertive"` cho các thông báo lỗi nghiêm trọng để trình đọc màn hình đọc ngay lập tức.
   - Sử dụng `role="status"` và `aria-live="polite"` cho các toast thông báo thành công hoặc cập nhật ngầm.
2. **Modals & Dialogs**:
   - Khai báo `role="dialog"` hoặc `role="alertdialog"` kèm `aria-modal="true"`.
   - Gán `aria-labelledby` trỏ đến ID tiêu đề hộp thoại và `aria-describedby` trỏ đến phần mô tả chi tiết.
   - Khóa vòng lặp tiêu điểm bàn phím (Focus Trap) để người dùng không vô tình Tab ra ngoài nền phía sau khi modal đang mở.
3. **Accordion & Drawers**:
   - Sử dụng `aria-expanded="true|false"` và `aria-controls="content-id"` trên nút tiêu đề để thông báo trạng thái thu gọn/mở rộng.
4. **Tooltips**:
   - Khai báo `role="tooltip"` và gán `aria-describedby="tooltip-id"` trên phần tử kích hoạt để người khiếm thị nhận biết được lời giải thích.

### 14.2. Nguyên Tắc Trải Nghiệm Người Dùng (UX Best Practices)
- **Không lạm dụng Toast / Modal**: Tránh hiện nhiều toast cùng một lúc che khuất nội dung học tập. Sử dụng thời lượng hợp lý (`3000ms - 5000ms`) để người dùng kịp đọc.
- **Xác nhận kép cho hành động phá hủy**: Luôn hiển thị Modal Xác Nhận khi người dùng thực hiện các thao tác không thể phục hồi (Xóa đề thi, Kết thúc bài kiểm tra có tính điểm).
- **Phản hồi Skeleton thay vì màn hình trắng**: Luôn cung cấp Skeleton Loader khi tải dữ liệu trên 300ms để tối ưu hóa cảm giác về độ mượt của ứng dụng.

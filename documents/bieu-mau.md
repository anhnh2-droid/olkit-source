# ÔN LUYỆN DESIGN SYSTEM - TÀI LIỆU & KẾ HOẠCH TRIỂN KHAI NHÓM BIỂU MẪU (FORMS)

Tài liệu này tổng hợp toàn bộ quy chuẩn thiết kế, thông số kỹ thuật (Figma Specs), kiến trúc Angular Component, API Interfaces và ví dụ code mẫu đầy đủ cho tất cả **8 thành phần** thuộc nhóm **Biểu mẫu (Forms)** trong [Ôn Luyện Design System](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System).

---

## 📑 MỤC LỤC TỔNG QUAN

1. [Kiến Trúc & Quy Chuẩn Chung Của Nhóm Biểu Mẫu](#1-kiến-trúc--quy-chuẩn-chung-của-nhóm-biểu-mẫu)
2. [1. Biểu Mẫu Tiêu Chuẩn & Khối Nhập Liệu (Forms & Input Groups)](#2-1-biểu-mẫu-tiêu-chuẩn--khối-nhập-liệu-forms--input-groups---figma-327934618)
3. [2. Ô Nhập Nhãn Nổi (Floating Label Input)](#3-2-ô-nhập-nhãn-nổi-floating-label-input---figma-114950453)
4. [3. Ô Đánh Dấu & Lựa Chọn (Checkbox & Radio)](#4-3-ô-đánh-dấu--lựa-chọn-checkbox--radio---figma-114954696)
5. [4. Công Tắc (Toggle / Switch)](#5-4-công-tắc-toggle--switch---figma-114954431)
6. [5. Thanh Trượt (Range Slider)](#6-5-thanh-trượt-range-slider---figma-114954339)
7. [6. Bộ Chọn Ngày (Datepicker)](#7-6-bộ-chọn-ngày-datepicker---figma-114951144)
8. [7. Bộ Chọn Giờ (Timepicker)](#8-7-bộ-chọn-giờ-timepicker---figma-114952187)
9. [8. Ô Nhập Gợi Ý (Autocomplete)](#9-8-ô-nhập-gợi-ý-autocomplete---figma-114953107)
10. [Kế Hoạch Triển Khai Chi Tiết (Implementation Roadmap)](#10-kế-hoạch-triển-khai-chi-tiết-implementation-roadmap)

---

## 1. KIẾN TRÚC & QUY CHUẨN CHUNG CỦA NHÓM BIỂU MẪU

### 1.1. Chuẩn Hóa Tương Thích Angular Forms (ControlValueAccessor)
Tất cả các component form controls trong `@olkit` đều cài đặt giao diện `ControlValueAccessor` để hoạt động trơn tru 100% với cả **Reactive Forms** (`formControlName`, `[formControl]`) và **Template-driven Forms** (`[(ngModel)]`).

```typescript
import { forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export const OL_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => OlInputComponent),
  multi: true
};
```

### 1.2. Hệ Thống Token Màu Sắc Áp Dụng Cho Form
- **Nền mặc định**: Light `#F9FAFB` (Gray-50) | Dark `#0F172A`
- **Viền mặc định**: `#E5E7EB` (Gray-200) | Bo góc `12px` (`rounded-xl`)
- **Trạng thái Hover**: Viền `#D1D5DC` (Gray-300)
- **Trạng thái Focus**: Viền `#2B4182` (Brand-700) + Vòng sáng `box-shadow: 0 0 0 2px rgba(190, 219, 255, 1)` (`focus-brand`)
- **Trạng thái Success**: Nền `#ECFDF5`, Viền `#A4F4CF`, Chữ `#004F3B`, Icon `#007A55`
- **Trạng thái Error**: Nền `#FEF0F2`, Viền `#FFCCD3`, Chữ `#8B0836`, Icon `#C70036`
- **Trạng thái Disabled**: Nền `#F3F4F6`, Viền `#E5E7EB`, Chữ `#99A1AF`, `cursor: not-allowed`

### 1.3. Kích Thước Tiêu Chuẩn (Size Scale)
| Kích thước | Chiều cao (Height) | Padding ngang | Font size / Line height | Icon Size |
| :--- | :--- | :--- | :--- | :--- |
| **sm** (Nhỏ) | `32px` | `8px` | `12px` / `16px` (`text-xs`) | `14px` |
| **md** (Chuẩn) | `40px` | `12px` (hoặc `10px 12px`) | `14px` / `20px` (`text-sm`) | `16px` |
| **lg** (Lớn) | `48px` | `16px` (hoặc `12px 16px`) | `16px` / `24px` (`text-base`) | `20px` |

---

## 2. 1. BIỂU MẪU TIÊU CHUẨN & KHỐI NHẬP LIỆU (FORMS & INPUT GROUPS) - Figma #3279:34618

### 2.1. Cấu Trúc Form Field Chuẩn
Một Form Field tiêu chuẩn gồm 3 phần chính:
1. **Label Block**: Tiêu đề (`Label text`, `text-sm font-medium #101828`), Dấu bắt buộc (`*` màu `#C70036`), Icon trợ giúp/Tooltip (`Show label icon`).
2. **Control Box**: Khung input chứa Prefix/Suffix Icon, Text Add-on hoặc Button Add-on.
3. **Helper / Validation Block**: Text hướng dẫn bên trái (`Helper Text`, `text-xs #4A5565`), Hành động phụ bên phải (`Right helper text` như "Làm mới", "Quên mật khẩu").

```mermaid
graph TD
    A[Form Field Container] --> B[Label Block: Text + Asterisk * + Info Icon]
    A --> C[Input Group Control Box: Prefix Addon + Input + Suffix Addon/Button]
    A --> D[Helper Block: Left Error/Helper Text + Right Action Text]
```

### 2.2. Các Biến Thể Khối Nhập Liệu (Input Groups) Trong Figma
1. **Input Cơ Bản**: Chứa text, placeholder, clear button.
2. **Input Kèm Icon**: Icon bên trái (search, mail, user...), Icon bên phải (eye show/hide, calendar, clock, clear...).
3. **Input Kèm Tiền Tố / Hậu Tố Dạng Chữ (Text Add-on)**:
   - Prefix: `https://`, `$`, `+84`
   - Suffix: `.com`, `VND`, `kg`, `@onluyen.vn`
4. **Input Ghép Nút Bấm (Button Add-on)**:
   - Nút Dropdown bên trái (ví dụ: cờ Quốc gia "Việt Nam", danh mục "Tất cả môn") ghép liền khối với input (`border-radius: 12px 0 0 12px` + `0 12px 12px 0`).
   - Nút Hành động bên phải (ví dụ: "Tìm kiếm", "Xoá", "Gửi mã", "Bán").
5. **Bộ Tăng Giảm Số Lượng (Quantity Stepper Input)**:
   - Nút giảm `[-]` (bên trái) + Ô hiển thị số `[ 3 ]` (ở giữa) + Nút tăng `[+]` (bên phải), kèm helper text "Tối đa 999".
6. **Input 2 Dòng Xếp Chồng (Stacked Two-Row Input)**:
   - Dòng 1: Giá trị chính (ví dụ: `3`).
   - Dòng 2: Nhãn mô tả (ví dụ: `Phòng ngủ`).
7. **Khối Nhập Khoảng Giá Trị (Range / From-To Input Group)**:
   - Ghép 2 input: `[ Từ: $500 ]` — `[ Đến: $1500 ]` liền mạch.

### 2.3. Mã Mẫu Demo (Angular Template & Code)

```html
<!-- 1. Input cơ bản có nhãn, dấu sao bắt buộc & helper text -->
<ol-form-field label="Họ và tên" [required]="true" helperText="Nhập đầy đủ họ và tên theo giấy khai sinh">
  <ol-input placeholder="Nguyễn Văn A" [(ngModel)]="fullName"></ol-input>
</ol-form-field>

<!-- 2. Input kèm icon trái và nút xóa -->
<ol-form-field label="Email liên hệ" [required]="true">
  <ol-input type="email" placeholder="hocsinh@onluyen.vn" [(ngModel)]="email">
    <ol-icon name="mail" slot="prefix"></ol-icon>
  </ol-input>
</ol-form-field>

<!-- 3. Input ghép Text Addon (Tiền tố / Hậu tố) -->
<ol-form-field label="Đường dẫn trang cá nhân">
  <ol-input-group>
    <span class="ol-addon-prefix">https://</span>
    <ol-input placeholder="onluyen.vn/profile/username"></ol-input>
    <span class="ol-addon-suffix">.html</span>
  </ol-input-group>
</ol-form-field>

<!-- 4. Input ghép Dropdown bên trái + Nút tìm kiếm bên phải -->
<ol-form-field label="Tìm kiếm tài liệu">
  <ol-input-group>
    <ol-button variant="outline" class="rounded-r-none border-r-0">
      <ol-icon name="book" class="mr-1.5"></ol-icon> Tất cả môn
      <ol-icon name="chevron-down" class="ml-1.5"></ol-icon>
    </ol-button>
    <ol-input placeholder="Tìm đề thi, học liệu..." class="rounded-none"></ol-input>
    <ol-button variant="primary" class="rounded-l-none">
      <ol-icon name="search" class="mr-1.5"></ol-icon> Tìm kiếm
    </ol-button>
  </ol-input-group>
</ol-form-field>

<!-- 5. Bộ Tăng Giảm Số Lượng (Stepper / Number Input) -->
<ol-form-field label="Số lượng phòng" helperText="Tối đa 999">
  <ol-number-stepper [(ngModel)]="quantity" [min]="1" [max]="999"></ol-number-stepper>
</ol-form-field>

<!-- 6. Trạng thái lỗi (Error State) & Thành công (Success State) -->
<ol-form-field label="Mật khẩu" status="error" errorText="Mật khẩu yếu. Cần tối thiểu 8 ký tự bao gồm chữ và số">
  <ol-input type="password" status="error" value="123456">
    <ol-icon name="lock" slot="prefix"></ol-icon>
  </ol-input>
</ol-form-field>
```

---

## 3. 2. Ô NHẬP NHÃN NỔI (FLOATING LABEL INPUT) - Figma #1149:50453

### 3.1. Thiết Kế & Hoạt Động (Floating Transition)
- **Trạng thái Resting (Chưa focus, chưa có dữ liệu)**: Label nằm ở giữa ô input như placeholder (`font-size: 14px`, màu `#6B7280`).
- **Trạng thái Active/Focused hoặc Filled (Đã nhập text)**: Label co nhỏ (`font-size: 12px`, `font-weight: 500`), trượt lên mép trên cùng (`transform: translateY(-50%) scale(0.85)`), đổi màu sang `#2B4182` (khi focus).

```mermaid
stateDiagram-v2
    [*] --> Resting: Input rỗng & blur
    Resting --> Active: Focus vào input
    Active --> Filled: Nhập dữ liệu & blur
    Filled --> Active: Focus lại
    Filled --> Resting: Xóa hết chữ & blur
```

### 3.2. Ba Kiểu Giao Diện (Variants)
1. **Outlined (Viền bao quanh)**: Label nổi cắt ngang viền phía trên, nền label trong suốt hoặc đè viền (`border: 1px solid #E5E7EB`, `border-radius: 12px`).
2. **Filled (Nền xám)**: Toàn bộ ô có nền `#F9FAFB`, viền dưới đậm hơn, label trượt lên phần góc trên bên trong khung.
3. **Standard / Underline (Chỉ có gạch chân)**: Không có viền 4 cạnh, chỉ có 1 đường gạch chân `1px solid #E5E7EB`. Khi focus đổi thành `2px solid #2B4182`.

### 3.3. Bảng Thuộc Tính & Code Mẫu

```html
<!-- Floating Label Outlined (Mặc định) -->
<ol-floating-input 
  label="Họ và tên" 
  variant="outlined" 
  [(ngModel)]="name" 
  placeholder=" "
></ol-floating-input>

<!-- Floating Label Filled có Icon -->
<ol-floating-input 
  label="Địa chỉ Email" 
  variant="filled" 
  type="email" 
  [(ngModel)]="email"
>
  <ol-icon name="mail" slot="prefix"></ol-icon>
</ol-floating-input>

<!-- Floating Label với trạng thái Validate Thành công / Lỗi -->
<ol-floating-input 
  label="Số điện thoại" 
  variant="outlined" 
  status="error" 
  helperText="Số điện thoại không hợp lệ"
  [(ngModel)]="phone"
></ol-floating-input>
```

---

## 4. 3. Ô ĐÁNH DẤU & LỰA CHỌN (CHECKBOX & RADIO) - Figma #1149:54696

### 4.1. Ô Đánh Dấu (Checkbox)
- **Kích thước**: `16x16px` (bo góc `4px`) hoặc `20x20px` (bo góc `6px`).
- **Trạng thái**:
  - *Unchecked*: Nền `#FFFFFF`, Viền `1px solid #E5E7EB`.
  - *Checked*: Nền `#2B4182`, Viền `#2B4182`, Icon V (Check) trắng ở giữa.
  - *Indeterminate*: Nền `#2B4182`, Icon dấu gạch ngang `—` trắng ở giữa (dùng cho chọn tất cả / chọn 1 phần).
  - *Disabled*: Nền `#F3F4F6`, Viền `#E5E7EB`, Icon mờ `#99A1AF`.
  - *Focus*: `box-shadow: 0 0 0 2px rgba(190, 219, 255, 1)`.

### 4.2. Nút Lựa Chọn (Radio Button)
- **Kích thước**: Hình tròn đường kính `16px` hoặc `20px` (`border-radius: 9999px`).
- **Trạng thái**:
  - *Unselected*: Nền `#FFFFFF`, Viền `1px solid #E5E7EB`.
  - *Selected*: Viền `2px solid #2B4182`, chấm tròn ở giữa màu `#2B4182` (đường kính `8px`).
  - *Disabled*: Nền `#F3F4F6`, Viền `#E5E7EB`.

### 4.3. Các Biến Thể Nâng Cao Trong Figma
1. **Checkbox / Radio Kèm Mô Tả (With Subtext/Description)**: Tiêu đề in đậm (`text-sm font-medium #101828`) + Dòng mô tả phụ (`text-xs #4A5565`).
2. **Thẻ Chọn Checkbox / Radio (Card Selector)**: Toàn bộ hàng hoặc card là một nút chọn. Khi chọn, card đổi viền `#2B4182`, nền `#F5F8FF`, kèm Avatar, Badge hoặc giá tiền.
3. **Checkbox Chọn Tất Cả Trong Bảng (Table Select All)**.

### 4.4. Code Mẫu Chi Tiết

```html
<!-- 1. Checkbox đơn giản & Checkbox kèm mô tả -->
<ol-checkbox [(ngModel)]="agreeTerms">
  Tôi đồng ý với <a href="/terms" class="text-brand-700 underline">Điều khoản dịch vụ</a>
</ol-checkbox>

<ol-checkbox [(ngModel)]="notificationEmail" description="Nhận thông báo điểm thi và bài tập mới qua email hàng tuần">
  Nhận thông báo học tập
</ol-checkbox>

<!-- 2. Checkbox dạng Card Chọn Gói Học / Dịch vụ -->
<div class="grid grid-cols-2 gap-4">
  <ol-card-checkbox [(ngModel)]="planPro" value="pro">
    <div class="flex items-center gap-3">
      <ol-avatar src="assets/avatars/user-1.png" size="md"></ol-avatar>
      <div>
        <h4 class="text-sm font-semibold text-gray-900">Gói Ôn Luyện Pro</h4>
        <p class="text-xs text-gray-500">Toàn bộ 10.000+ đề thi trắc nghiệm</p>
      </div>
      <ol-badge variant="brand" class="ml-auto">Khuyên dùng</ol-badge>
    </div>
  </ol-card-checkbox>
</div>

<!-- 3. Radio Group (Nhóm lựa chọn duy nhất) -->
<ol-radio-group [(ngModel)]="selectedRole">
  <ol-radio value="student" description="Dành cho học sinh làm bài và luyện đề">Học sinh</ol-radio>
  <ol-radio value="teacher" description="Dành cho giáo viên giao bài và chấm điểm">Giáo viên</ol-radio>
  <ol-radio value="parent" description="Dành cho phụ huynh theo dõi tiến độ">Phụ huynh</ol-radio>
</ol-radio-group>
```

---

## 5. 4. CÔNG TẮC (TOGGLE / SWITCH) - Figma #1149:54431

### 5.1. Thông Số Thiết Kế
- **Size sm**: Khung trượt (Track) `36x20px`, Cúc bấm (Knob) `16x16px` tròn trắng (`#FFFFFF`), bóng đổ `shadow-xs`.
- **Size md**: Khung trượt `44x24px`, Cúc bấm `20x20px`.
- **Màu sắc**:
  - *Tắt (Off)*: Khung xám `#E5E7EB`, cúc nằm bên trái (`left: 2px`).
  - *Bật (On)*: Khung màu thương hiệu `#2B4182` (hoặc màu cam `#FF8A4C`, xanh lá `#16A34A`), cúc trượt sang phải (`right: 2px`).
  - *Focus*: `box-shadow: 0 0 0 2px rgba(190, 219, 255, 1)`.
  - *Disabled*: Độ mờ `opacity: 0.5`, `cursor: not-allowed`.

### 5.2. Các Dạng Hiển Thị (Layouts)
1. **Toggle Đơn Lẻ Kèm Nhãn**.
2. **Toggle Hàng Cài Đặt (Settings List Item)**: Tiêu đề và giải thích nằm bên trái, toggle nằm sát mép phải.
3. **Toggle Kèm Icon**: Icon hiển thị bên trong nút trượt hoặc cạnh nhãn.

### 5.3. Code Mẫu Chi Tiết

```html
<!-- Toggle cơ bản -->
<ol-toggle [(ngModel)]="isDarkMode" label="Chế độ nền tối"></ol-toggle>

<!-- Toggle kích thước nhỏ & màu Cam -->
<ol-toggle [(ngModel)]="autoSave" size="sm" color="orange" label="Tự động lưu bài"></ol-toggle>

<!-- Hàng cài đặt (Setting row) -->
<div class="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
  <div>
    <h4 class="text-sm font-medium text-gray-900">Xác thực 2 yếu tố (2FA)</h4>
    <p class="text-xs text-gray-500">Bảo vệ tài khoản bằng mã gửi về số điện thoại khi đăng nhập</p>
  </div>
  <ol-toggle [(ngModel)]="enable2FA"></ol-toggle>
</div>
```

---

## 6. 5. THANH TRƯỢT (RANGE SLIDER) - Figma #1149:54339

### 6.1. Cấu Trúc Thành Phần
1. **Track (Thanh ray nền)**: Chiều cao `6px` hoặc `8px`, bo góc tròn `9999px`, nền `#E5E7EB`.
2. **Progress Fill (Dải màu đang chọn)**: Nền `#2B4182` kết nối từ mốc bắt đầu đến vị trí thumb.
3. **Thumb (Nút kéo)**: Đường kính `20x20px`, hình tròn trắng `#FFFFFF`, viền `1px solid #E5E7EB`, bóng `shadow-md`, hiệu ứng hover phóng to `scale(1.1)`.
4. **Value Tooltip (Bong bóng hiển thị giá trị)**: Khung màu đen `#1E2939`, chữ trắng `text-xs font-medium`, mũi tên tam giác trỏ vào Thumb, di chuyển linh hoạt theo vị trí kéo.
5. **Labels / Ticks**: Mốc giá trị nhỏ nhất `Min value` (0%) và lớn nhất `Max value` (100%) hoặc các bước chia nhỏ (step marks).

### 6.2. Các Dạng Slider
- **Single Slider**: 1 nút kéo chọn 1 giá trị (ví dụ: Âm lượng `0 - 100%`, Độ sáng).
- **Dual / Range Slider**: 2 nút kéo chọn khoảng `[Min, Max]` (ví dụ: Khoảng giá `$100 - $500`, Khoảng điểm thi `5.0 - 9.0`).
- **Slider Kèm Icon Đầu / Cuối**: Icon loa nhỏ (`volume-down`) bên trái và loa to (`volume-up`) bên phải.

### 6.3. Code Mẫu Chi Tiết

```html
<!-- Single Slider kèm Tooltip hiển thị % -->
<ol-slider 
  [(ngModel)]="volume" 
  [min]="0" 
  [max]="100" 
  [step]="1" 
  [showTooltip]="true"
  unit="%"
>
  <ol-icon name="volume-down" slot="prefix"></ol-icon>
  <ol-icon name="volume-up" slot="suffix"></ol-icon>
</ol-slider>

<!-- Dual Range Slider lọc khoảng giá tiền -->
<ol-range-slider 
  [(ngModel)]="priceRange" 
  [min]="0" 
  [max]="10000000" 
  [step]="100000"
  [showMinMaxLabels]="true"
  format="currency"
></ol-range-slider>
```

---

## 7. 6. BỘ CHỌN NGÀY (DATEPICKER) - Figma #1149:51144

### 7.1. Cấu Trúc Khung Lịch (Calendar Overlay Dropdown)
- **Header**:
  - Nút chuyển tháng trước `<` và tháng sau `>` (kích thước `32x32px`, bo góc `12px`).
  - Tiêu đề tháng hiện tại (ví dụ: `Tháng 6/2025`, `text-sm font-semibold #101828`).
  - Dropdown chọn nhanh tháng / năm.
- **Bảng Ngày (Days Grid 7x6)**:
  - Tiêu đề thứ trong tuần: `T2`, `T3`, `T4`, `T5`, `T6`, `T7`, `CN` (`text-xs font-semibold #4A5565`).
  - Ngày ngoài tháng: Màu chữ nhạt `#99A1AF`.
  - Ngày bình thường: `#101828`, hover nền `#F3F4F6`.
  - Ngày hôm nay: Viền tròn xung quanh.
  - Ngày được chọn (Selected): Nền đặc `#2B4182`, chữ trắng `#FFFFFF`, bo góc tròn `12px` hoặc `9999px`.
  - Khoảng ngày được chọn (Range Selection): Dải nền màu xanh nhạt `#E3EAFF` nối giữa ngày bắt đầu và ngày kết thúc.
- **Quick Preset Buttons (Tuỳ chọn nhanh)**:
  - Cột bên cạnh hoặc danh sách nút: `Hôm nay`, `Hôm qua`, `7 ngày qua`, `30 ngày qua`, `Tháng này`, `Tháng trước`.
- **Footer**: Nút `Hủy` (Ghost) và `Áp dụng` (Primary).

### 7.2. Các Dạng Datepicker
1. **Single Datepicker**: Chọn 1 ngày duy nhất (Ngày sinh, Ngày nộp bài).
2. **Date Range Picker**: Chọn khoảng `Từ ngày` -> `Đến ngày`.
3. **Double Calendar View**: Hiển thị 2 tháng cạnh nhau cho chọn dải ngày tiện lợi.

### 7.3. Code Mẫu Chi Tiết

```html
<!-- Chọn 1 ngày -->
<ol-form-field label="Ngày sinh">
  <ol-datepicker 
    [(ngModel)]="birthDate" 
    placeholder="dd/mm/yyyy" 
    format="DD/MM/YYYY"
  ></ol-datepicker>
</ol-form-field>

<!-- Chọn khoảng ngày có Double Calendar & Nút chọn nhanh -->
<ol-form-field label="Thời gian thống kê học tập">
  <ol-date-range-picker 
    [(ngModel)]="studyPeriod" 
    [showPresets]="true" 
    [doubleView]="true"
    placeholder="Từ ngày - Đến ngày"
  ></ol-date-range-picker>
</ol-form-field>
```

---

## 8. 7. BỘ CHỌN GIỜ (TIMEPICKER) - Figma #1149:52187

### 8.1. Thông Số & Chế Độ Chọn Giờ
- **Định dạng hỗ trợ**: 24 giờ (`20:45`, `HH:mm`) hoặc 12 giờ AM/PM (`08:30 PM`, `hh:mm A`).
- **Giao diện Popover**:
  1. **Dạng 3 Cột Cuộn (Scroll Columns)**: Cột Giờ (`00` - `23`) | Cột Phút (`00` - `59`) | Cột AM/PM. Mục được chọn có nền `#2B4182` hoặc `#F3F4F6`.
  2. **Dạng Lưới Khung Giờ Cố Định (Quick Time Slots)**: Lưới 3 cột các mốc 30 phút (`08:00`, `08:30`, `09:00`, `09:30`...).
  3. **Dạng Nút Tăng Giảm (Stepper Time Input)**: Nút mũi tên lên/xuống cho từng ô số Giờ và Phút.

### 8.2. Code Mẫu Chi Tiết

```html
<!-- Timepicker 24h cơ bản -->
<ol-form-field label="Giờ bắt đầu làm bài">
  <ol-timepicker 
    [(ngModel)]="startTime" 
    format="24h" 
    placeholder="08:00"
  ></ol-timepicker>
</ol-form-field>

<!-- Timepicker khoảng giờ (Từ giờ - Đến giờ) -->
<ol-form-field label="Khung giờ trực tuyến">
  <ol-time-range-picker 
    [(ngModel)]="onlineHours" 
    placeholder="Từ giờ - Đến giờ"
  ></ol-time-range-picker>
</ol-form-field>
```

---

## 9. 8. Ô NHẬP GỢI Ý (AUTOCOMPLETE) - Figma #1149:53107

### 9.1. Thiết Kế Dropdown Gợi Ý (Suggestion Menu)
- **Ô Search**: Có icon kính lúp bên trái, nút xóa `x` bên phải, icon loading quay khi đang tìm kiếm.
- **Menu Kết Quả**:
  - Tự động bôi đậm ký tự trùng khớp (Highlight match: `<strong>...</strong>`).
  - **Item Nâng Cao (Rich Suggestion Item)**: Avatar ảnh đại diện (`32px` tròn) + Tên chính (`text-sm font-semibold #101828`) + Email/Mô tả phụ (`text-xs #4A5565`) + Badge phân loại.
  - **Phân Nhóm Gợi Ý (Categorized / Grouped)**: Ví dụ nhóm "Giáo viên", nhóm "Học sinh", nhóm "Đề thi".
  - **Dạng Đa Chọn (Multi-select Tags / Chips)**: Các mục đã chọn hiển thị thành các Tag nhỏ bên trong ô input kèm nút `x` để xóa nhanh.
  - **Trạng thái Trống (Empty State)**: "Không tìm thấy kết quả phù hợp cho từ khóa...".
  - **Hành động Tạo Mới**: Nút "+ Thêm mới '<từ khóa>'" ở cuối danh sách.

### 9.2. Code Mẫu Chi Tiết

```html
<!-- 1. Autocomplete đơn giản (Single Select) -->
<ol-form-field label="Chọn tỉnh / thành phố">
  <ol-autocomplete 
    [options]="provinces" 
    [(ngModel)]="selectedProvince" 
    placeholder="Nhập tên tỉnh/thành..."
  ></ol-autocomplete>
</ol-form-field>

<!-- 2. Autocomplete Đa Chọn (Multi-select với Tag & Avatar Người Dùng) -->
<ol-form-field label="Thành viên tham gia nhóm học">
  <ol-autocomplete 
    [options]="userList" 
    [(ngModel)]="selectedMembers" 
    [multiple]="true"
    [searchDebounce]="300"
    placeholder="Tìm kiếm theo tên hoặc email..."
  >
    <!-- Template tùy biến từng mục gợi ý -->
    <ng-template #optionTemplate let-user>
      <div class="flex items-center gap-3 p-2 hover:bg-gray-50 cursor-pointer">
        <ol-avatar [src]="user.avatar" size="sm"></ol-avatar>
        <div>
          <div class="text-sm font-medium text-gray-900" [olHighlight]="user.name"></div>
          <div class="text-xs text-gray-500">{{ user.email }}</div>
        </div>
        <ol-badge variant="gray" size="xs" class="ml-auto">{{ user.role }}</ol-badge>
      </div>
    </ng-template>
  </ol-autocomplete>
</ol-form-field>
```

---

## 10. KẾ HOẠCH TRIỂN KHAI CHI TIẾT (IMPLEMENTATION ROADMAP)

| Bước | Thành phần | Trạng thái | Nhiệm vụ kỹ thuật |
| :--- | :--- | :--- | :--- |
| **Giai đoạn 1** | **FormField, Input, Textarea, InputGroup** | Sẵn sàng | Tạo module form cơ bản, hỗ trợ prefix/suffix icon, text addon, button addon, number stepper, tích hợp Reactive Forms CVA. |
| **Giai đoạn 2** | **FloatingLabelInput, Checkbox, Radio, Toggle** | Sẵn sàng | Hoàn thiện animation nổi nhãn css, custom checkbox/radio svg, card selection state, switch animation trượt mượt mà. |
| **Giai đoạn 3** | **Slider & RangeSlider** | Sẵn sàng | Tính toán tọa độ kéo chuột/touch, tooltip bám đuôi thumb, dải màu active bar, đồng bộ 2 đầu mốc giá trị. |
| **Giai đoạn 4** | **Datepicker & Timepicker** | Sẵn sàng | Xây dựng thuật toán ma trận ngày/tháng, xử lý range selection date, double calendar view, cột cuộn giờ phút mượt mà. |
| **Giai đoạn 5** | **Autocomplete** | Sẵn sàng | Xử lý filter debounce, keyboard navigation (phím mũi tên lên/xuống/enter/esc), multi-tag chips inside input, virtual scroll nếu list dài. |
| **Giai đoạn 6** | **Tài Liệu Hướng Dẫn & Showcase Demo** | Sẵn sàng | Cập nhật trang demo Showcase tại `projects/olkit/src/showcase/forms`, viết unit test cho các validation states. |

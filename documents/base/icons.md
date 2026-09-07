# KIẾN TRÚC & HƯỚNG DẪN HỆ THỐNG BIỂU TƯỢNG (ICON SYSTEM) - OLKIT

Tài liệu này ghi nhớ toàn bộ thiết kế kiến trúc, cách thức hoạt động và quy chuẩn sử dụng hệ thống Icon trong **Ôn Luyện Design System (OlKit)**.

---

## 1. VẤN ĐỀ & MỤC TIÊU KIẾN TRÚC

### 1.1. Vấn đề của mô hình lưu trữ tập trung (Monolithic `icons.data.ts`)
* Khi số lượng biểu tượng trong Figma lên tới **hàng nghìn icon**, nếu lưu toàn bộ vector paths vào một file TypeScript (`icons.data.ts`), file này sẽ phình to hàng chục MBs.
* Gây nặng bundle JavaScript ban đầu của ứng dụng kể cả khi trang web chỉ dùng 2-3 icon.
* Bất tiện cho Developer (DX) nếu phải `import { olIconSearch, olIconUser } from '...'` lắt nhắt từng icon trong file `.ts`.

### 1.2. Mục tiêu của kiến trúc Dynamic SVG Loader & In-Memory Cache
1. **Developer Experience (DX) tối thượng**: Trong template HTML, chỉ cần viết trực tiếp tên icon (ví dụ: `<ol-icon name="search" />`), **hoàn toàn không cần import từng hằng số icon trong TypeScript**.
2. **Bundle JS nhẹ tuyệt đối**: File JS bundle của thư viện không chứa mã vector của hàng nghìn icon, bundle size giữ ở mức tối thiểu.
3. **Hiệu năng cao với In-Memory Cache (RAM)**: Mỗi file icon `.svg` chỉ tải qua mạng **đúng 1 lần duy nhất**. Sau đó được cache trực tiếp vào RAM trình duyệt để hiển thị tức thì (0ms) ở tất cả các lần sau.
4. **Bảo trì & Mở rộng dễ dàng**: Designer xuất icon mới từ Figma chỉ cần đặt file `.svg` vào thư mục `public/icons/` là lập tức sử dụng được ngay trên toàn hệ thống mà không phải sửa code core library.

---

## 2. CƠ CHẾ HOẠT ĐỘNG (HOW IT WORKS)

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer (Template HTML)
    participant Comp as <ol-icon name="search">
    participant Service as OlIconService
    participant Cache as In-Memory RAM Cache
    participant Server as Static Assets (public/icons/)

    Dev->>Comp: <ol-icon name="search" size="md" color="brand" />
    Comp->>Service: getIcon('search')
    Service->>Cache: Kiểm tra icon 'search' đã có trong RAM chưa?
    
    alt Đã có trong RAM Cache (Lần thứ 2 trở đi)
        Cache-->>Service: Trả về SVG SafeHtml ngay lập tức (0ms)
        Service-->>Comp: Render trực tiếp vào DOM
    else Chưa có trong RAM Cache (Lần đầu tiên)
        Service->>Server: fetch('icons/search.svg')
        Server-->>Service: Trả về nội dung XML/SVG
        Service->>Service: Làm sạch & DomSanitizer.bypassSecurityTrustHtml()
        Service->>Cache: Lưu vào RAM Cache Map
        Service-->>Comp: Render SVG vào DOM
    end
```

---

## 3. CẤU TRÚC THƯ MỤC ASSETS ICON

Toàn bộ icon được tổ chức dạng các file `.svg` độc lập trong thư mục `public/icons/` (được cấu hình deploy tĩnh trực tiếp):

```text
public/icons/
├── file-types/                   # Biểu tượng định dạng tệp Ôn Luyện (Figma #4124:3689)
│   ├── docx.svg
│   ├── pdf.svg
│   ├── xlsx.svg
│   ├── pptx.svg
│   ├── audio.svg
│   ├── video.svg
│   ├── photo.svg
│   ├── zip.svg
│   ├── 3d.svg
│   └── code.svg
├── onluyen-ai.svg                # Biểu tượng AI Ôn Luyện độc quyền
├── onluyen-logo.svg              # Logo Ôn Luyện
├── linear/                       # Bộ icon nét (Outline)
│   ├── search.svg
│   ├── user.svg
│   ├── bell.svg
│   ├── check.svg
│   ├── chevron-down.svg
│   └── ...
├── bold/                         # Bộ icon đặc (Solid)
│   ├── bell.svg
│   ├── heart.svg
│   ├── star.svg
│   └── ...
└── line-duotone/                 # Bộ icon 2 sắc độ (Duotone)
    ├── speedometer-max.svg
    ├── gas-station.svg
    └── ...
```

---

## 4. HƯỚNG DẪN SỬ DỤNG CHO DEVELOPER

### 4.1. Import Component
Chỉ cần import `IconComponent` một lần duy nhất trong component hoặc module standalone:
```typescript
import { Component } from '@angular/core';
import { IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-my-feature',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './my-feature.component.html',
})
export class MyFeatureComponent {}
```

### 4.2. Cú pháp sử dụng trong HTML Template

#### a. Gọi icon thông thường:
```html
<ol-icon name="search" size="md" color="brand" />
<ol-icon name="bell" size="lg" color="warning" />
<ol-icon name="check-circle" color="success" />
```

#### b. Gọi icon định dạng tệp Ôn Luyện:
```html
<ol-icon name="file-pdf" [size]="32" />
<ol-icon name="file-docx" [size]="32" />
<ol-icon name="file-xlsx" [size]="32" />
<ol-icon name="file-zip" [size]="32" />
```

#### c. Gọi icon theo biến thể Style (Bold, Duotone):
```html
<ol-icon name="heart" variant="bold" color="danger" />
<ol-icon name="bell" variant="bold" color="brand" />
<ol-icon name="speedometer-max" variant="line-duotone" />
```

#### d. Kích thước tùy biến (Custom Pixel Size):
```html
<ol-icon name="onluyen-ai" [size]="48" />
<ol-icon name="trophy" [size]="64" color="brand" />
```

---

## 5. BẢNG THÔNG SỐ ĐẶC TẢ COMPONENT `<ol-icon>`

| Thuộc tính (Input) | Kiểu dữ liệu | Mặc định | Ý nghĩa & Tùy chọn |
| :--- | :--- | :--- | :--- |
| `name` | `string` | *(Bắt buộc)* | Tên icon (ví dụ: `'search'`, `'file-pdf'`, `'user'`, `'bell'`). |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl' \| '3xl' \| number` | `'md'` (20px) | Kích thước chuẩn (`xs`: 14px, `sm`: 16px, `md`: 20px, `lg`: 24px, `xl`: 32px, `2xl`: 40px, `3xl`: 48px) hoặc số pixel bất kỳ (`[size]="28"`). |
| `color` | `IconColor` | `'current'` | Màu semantic: `'brand'`, `'primary'`, `'secondary'`, `'success'`, `'danger'`, `'warning'`, `'muted'`, `'white'`, `'current'`. |
| `variant` | `'linear' \| 'bold' \| 'line-duotone' \| 'file-type'` | `'linear'` | Phong cách hiển thị của icon. |
| `strokeWidth` | `string \| number` | `null` | Độ dày nét stroke tùy chỉnh (`1.5`, `2`, `2.5`). |

---

## 6. CƠ CHẾ KHI BUILD VÀ CÁC TÙY CHỌN TỐI ƯU DUNG LƯỢNG (BUNDLE SIZE OPTIONS)

### 6.1. Khi build thư viện `@edmicro/olkit` và ứng dụng cuối
1. **Tree-Shaking tự động của Angular / ES Modules**:
   - Thư viện `@edmicro/olkit` được đóng gói dưới dạng ES Module Standalone tiêu chuẩn.
   - Nếu dự án của bạn **KHÔNG IMPORT** `IconComponent` (hoặc `OL_ICONS`), trình biên dịch (Vite / Esbuild / Webpack / Rollup) **sẽ tự động loại bỏ hoàn toàn (Tree-shake 100%)** module Icon và dữ liệu SVG khỏi bundle ứng dụng đầu ra.
   - **Tác động dung lượng khi không dùng icon**: `0 KB` (Không ảnh hưởng đến bundle size).

2. **Khi có import `IconComponent`**:
   - Toàn bộ vector SVG trong `OL_ICONS` được nén lại trong quá trình build production (khi nén Gzip/Brotli trên server chỉ còn ~**50 - 70 KB** cho hơn 400+ icon toàn hệ thống).
   - Render 0ms tức thì, không phát sinh bất kỳ request mạng nào.

---

### 6.2. Các tùy chọn làm nhẹ (Lightweight Options) theo từng nhu cầu

#### Option 1: Không dùng Icon Library (Tree-shaking tự nhiên - 0 KB)
* Nếu dự án không có nhu cầu dùng icon từ OlKit, chỉ cần **không import `IconComponent`**.
* Các component khác như `ButtonComponent`, `ModalComponent`, `AlertComponent`, `ToastComponent`,... hoạt động hoàn toàn độc lập và không kéo theo icon.

#### Option 2: Dùng Inline SVG trực tiếp qua Slot / Projection (Tối ưu cực đại)
* Tất cả các component của OlKit đều hỗ trợ `ng-content` slot cho icon:
  ```html
  <!-- Dùng thẳng thẻ svg inline tự chọn mà không cần qua <ol-icon> -->
  <ol-button color="brand" size="md">
    <svg leftIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
    </svg>
    Hoàn thành
  </ol-button>
  ```
* Cách này giúp dự án chỉ chứa đúng 1 icon cần dùng, không cần qua Service hay registry.

#### Option 3: Dùng Static SVG Files từ CDN / thư mục Public (Tải On-demand)
* Đặt các file icon `.svg` vào thư mục tĩnh `public/icons/` hoặc CDN server.
* `OlIconService` chỉ nạp đúng file SVG cần thiết qua HTTP khi icon xuất hiện trên màn hình, sau đó tự lưu vào RAM Cache:
  ```html
  <!-- Chỉ tải file public/icons/custom-search.svg khi trang được mở -->
  <ol-icon name="custom-search" />
  ```
* Bundle JS của ứng dụng giữ ở mức 0 byte cho icon.

---

## 7. QUY TRÌNH THÊM ICON MỚI TỪ FIGMA

Khi Designer bổ sung thêm icon mới trên Figma:
1. Chọn icon trên Figma $\rightarrow$ Chuột phải $\rightarrow$ **Copy as SVG** (hoặc Export SVG).
2. Lưu file vào thư mục `public/icons/` (ví dụ: `public/icons/my-new-icon.svg`).
3. Trong HTML gõ ngay: `<ol-icon name="my-new-icon" />` $\rightarrow$ Trình duyệt tự động nạp và cache lại. Không cần build lại thư viện hay sửa file code TypeScript.

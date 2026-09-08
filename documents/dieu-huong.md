# ÔN LUYỆN DESIGN SYSTEM - TÀI LIỆU & KẾ HOẠCH TRIỂN KHAI NHÓM ĐIỀU HƯỚNG (NAVIGATION)

Tài liệu này tổng hợp toàn bộ quy chuẩn thiết kế, thông số kỹ thuật (Figma Specs), kiến trúc Angular Component, API Interfaces, cấu trúc dữ liệu và ví dụ code mẫu đầy đủ cho tất cả **8 thành phần** thuộc nhóm **Điều hướng (Navigation)** trong [Ôn Luyện Design System](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System).

---

## 📑 MỤC LỤC TỔNG QUAN

1. [Kiến Trúc & Quy Chuẩn Chung Nhóm Điều Hướng](#1-kiến-trúc--quy-chuẩn-chung-nhóm-điều-hướng)
2. [1. Thanh Điều Hướng Trên (Navbar)](#2-1-thanh-điều-hướng-trên-navbar---figma-327921067)
3. [2. Thanh Điều Hướng Bên (Sidebar)](#3-2-thanh-điều-hướng-bên-sidebar---figma-327934616)
4. [3. Thanh Điều Hướng Dưới (Bottom Nav)](#4-3-thanh-điều-hướng-dưới-bottom-nav---figma-20815901)
5. [4. Thẻ Điều Hướng Tab (Nav Tabs)](#5-4-thẻ-điều-hướng-tab-nav-tabs---figma-328324214)
6. [5. Đường Dẫn Điều Hướng (Breadcrumbs)](#6-5-đường-dẫn-điều-hướng-breadcrumbs---figma-328424206)
7. [6. Phân Trang (Pagination)](#7-6-phân-trang-pagination---figma-328422482)
8. [7. Các Bước Tiến Trình (Stepper)](#8-7-các-bước-tiến-trình-stepper---figma-11014549)
9. [8. Trình Đơn Thả Xuống (Dropdowns)](#9-8-trình-đơn-thả-xuống-dropdowns---figma-328218862)
10. [Kế Hoạch Triển Khai Chi Tiết (Implementation Roadmap)](#10-kế-hoạch-triển-khai-chi-tiết-implementation-roadmap)
11. [Hướng Dẫn Tích Hợp & Nguyên Tắc Khả Dụng (A11y & Best Practices)](#11-hướng-dẫn-tích-hợp--nguyên-tắc-khả-dụng-a11y--best-practices)

---

## 1. KIẾN TRÚC & QUY CHUẨN CHUNG NHÓM ĐIỀU HƯỚNG

### 1.1. Chuẩn Hóa Tương Thích Angular Router & Khả Năng Mở Rộng
Tất cả các component điều hướng trong `@olkit` được thiết kế để:
- Hỗ trợ trực tiếp Angular Router (`routerLink`, `routerLinkActive`, `routerLinkActiveOptions`).
- Tương thích cấu trúc SPA (Single Page Application) và SSR (Server Side Rendering).
- Đáp ứng chuẩn Accessibility (WAI-ARIA: `role="navigation"`, `role="tablist"`, `role="tab"`, `role="menu"`, `aria-current="page"`, `aria-expanded`).
- Tự động phản hồi theo màn hình (Responsive Design) từ Desktop `1280px+`, Tablet `768px - 1024px` đến Mobile `< 768px`.

### 1.2. Bảng Token Màu Sắc Áp Dụng Cho Điều Hướng

| Vị trí | Light Mode | Dark Mode | Ghi chú Figma Specs |
| :--- | :--- | :--- | :--- |
| **Nền Navbar/Sidebar chính** | `#FFFFFF` (`--bg-primary`) | `#0F172A` (`--bg-primary`) | Viền phân cách dưới/phải `#E5E7EB` |
| **Nền Item Hover** | `#F9FAFB` (`--bg-primary-soft`) | `#1E293B` (`--bg-secondary`) | Bo góc `8px` hoặc `12px` |
| **Nền Item Active (Pill/Card)** | `#F5F8FF` (`--bg-brand-soft`) hoặc `#2B4182` | `#172554` hoặc `#5168AC` | Đi kèm chữ màu Brand hoặc Trắng |
| **Màu chữ mặc định** | `#4A5565` (`--text-body`) | `#94A3B8` (`--text-body`) | `font-weight: 500`, `text-sm` (14px) |
| **Màu chữ Active / Hover** | `#2B4182` (`--text-brand`) hoặc `#101828` | `#D2DCFA` hoặc `#F8FAFC` | `font-weight: 600` |
| **Thanh chỉ báo (Active Indicator)**| `#2B4182` (`--border-brand`) | `#5168AC` (`--border-brand`) | Chiều cao `2px` hoặc `3px` gạch chân |
| **Badge đếm thông báo** | Nền `#FEF0F2`, Chữ `#8B0836`, Viền `#FFCCD3` | Nền `#450A0A`, Chữ `#FFA2A2` | Bo tròn hoàn toàn (`rounded-full`) |

---

## 2. 1. THANH ĐIỀU HƯỚNG TRÊN (NAVBAR) - Figma #3279:21067

### 2.1. Cấu Trúc Thành Phần
Navbar là thanh điều hướng cố định trên cùng (`position: sticky; top: 0; z-index: 40`), chịu trách nhiệm định vị thương hiệu, điều hướng trang chính, tìm kiếm toàn cục và quản lý phiên người dùng.

```mermaid
graph LR
    A[Navbar Container: 1280px Max-width, H: 64px] --> B[Left: Logo Ôn Luyện + Brand Nav Links]
    A --> C[Center: Search Input Global Ctrl+K]
    A --> D[Right: Notification Icon + Messages + Dark Mode + User Avatar Profile]
```

### 2.2. Các Biến Thể Trong Figma Specs
1. **Navbar Tiêu Chuẩn (Standard Desktop)**:
   - Chiều cao: `64px` (`h-16`).
   - Phía trái: Logo Ôn Luyện SVG (`142x37px`), Khối menu điều hướng chính ("Trang chủ", "Khóa học", "Luyện thi", "Nhà trường", "Tài liệu").
   - Phía phải: Khung tìm kiếm nhanh (Ctrl+K), Nút Thông báo (Badge đỏ `3`), Nút Tin nhắn, Avatar người dùng kèm dropdown menu.
2. **Navbar Kèm Menu Đa Cấp / Mega Menu (Dropdown Navigation)**:
   - Các mục menu chính có icon mũi tên `chevron-down`.
   - Hover hoặc click mở Mega Menu panel chia 2-3 cột danh mục học liệu với Icon + Tiêu đề + Dòng mô tả phụ.
3. **Navbar Mobile (Collapsed with Hamburger Drawer)**:
   - Chiều cao `56px` - `60px`.
   - Nút Hamburger icon `bars-3` bên trái hoặc phải.
   - Khi click trượt mở Drawer menu chứa toàn bộ danh sách điều hướng và hồ sơ cá nhân.
4. **Navbar Trong Suốt / Nổi Nền (Floating / Transparent Hero)**:
   - Nền `backdrop-blur-md bg-white/90` chống che khuất nội dung khi cuộn trang.

### 2.3. Bảng Thuộc Tính & API (OlNavbarComponent)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[brandLogo]` | `string` | `''` | Đường dẫn ảnh hoặc SVG Logo |
| `[brandName]` | `string` | `'Ôn Luyện'` | Tên thương hiệu hiển thị |
| `[sticky]` | `boolean` | `true` | Cố định thanh navbar khi cuộn trang |
| `[bordered]` | `boolean` | `true` | Hiển thị viền phân cách dưới (`border-b`) |
| `[fluid]` | `boolean` | `false` | Tràn màn hình 100% hay bọc trong container `1280px` |
| `[showSearch]` | `boolean` | `true` | Bật/tắt thanh tìm kiếm nhanh |
| `(onSearch)` | `EventEmitter<string>` | `-` | Sự kiện khi người dùng gõ tìm kiếm hoặc nhấn Enter |
| `(onToggleMobileMenu)` | `EventEmitter<boolean>` | `-` | Sự kiện đóng/mở menu mobile |

### 2.4. Code Mẫu Angular Chuẩn

#### File: `navbar-demo.component.ts`
```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { 
  OlNavbarComponent, 
  OlNavItemComponent, 
  OlNavDropdownComponent, 
  OlAvatarComponent, 
  OlBadgeComponent, 
  OlButtonComponent, 
  OlIconComponent 
} from '@olkit/components';

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  role: string;
}

@Component({
  selector: 'app-navbar-demo',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    OlNavbarComponent,
    OlNavItemComponent,
    OlNavDropdownComponent,
    OlAvatarComponent,
    OlBadgeComponent,
    OlButtonComponent,
    OlIconComponent
  ],
  templateUrl: './navbar-demo.component.html'
})
export class NavbarDemoComponent {
  currentUser: UserProfile = {
    name: 'Joseph McFall',
    email: 'joseph.mcfall@onluyen.vn',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80',
    role: 'Giáo viên Chuyên Toán'
  };

  unreadNotifications: number = 3;
  isMobileMenuOpen: boolean = false;

  handleSearch(query: string): void {
    console.log('Tìm kiếm toàn cục:', query);
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }
}
```

#### File: `navbar-demo.component.html`
```html
<!-- 1. Thanh điều hướng chính tiêu chuẩn -->
<ol-navbar [sticky]="true" [bordered]="true" (onSearch)="handleSearch($event)">
  <!-- Logo Slot -->
  <ng-container slot="brand">
    <a routerLink="/" class="flex items-center gap-3">
      <img src="assets/images/logo-onluyen.svg" alt="Ôn Luyện" class="h-9 w-auto" />
    </a>
  </ng-container>

  <!-- Navigation Links Slot -->
  <ng-container slot="navigation">
    <ol-nav-item routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
      <ol-icon name="home" class="mr-1.5"></ol-icon>
      Trang chủ
    </ol-nav-item>

    <ol-nav-dropdown label="Khóa học" icon="academic-cap">
      <a routerLink="/courses/thpt" class="ol-dropdown-link">
        <div class="font-medium text-gray-900">Luyện thi THPT Quốc Gia</div>
        <p class="text-xs text-gray-500">Đầy đủ 8 môn thi tốt nghiệp & ĐH</p>
      </a>
      <a routerLink="/courses/ielts" class="ol-dropdown-link">
        <div class="font-medium text-gray-900">Luyện thi IELTS - TOEIC</div>
        <p class="text-xs text-gray-500">Lộ trình tinh gọn từ 0 đến 7.5+</p>
      </a>
      <a routerLink="/courses/thcs" class="ol-dropdown-link">
        <div class="font-medium text-gray-900">Chương trình THCS & Vào 10</div>
        <p class="text-xs text-gray-500">Bám sát khung SGK mới</p>
      </a>
    </ol-nav-dropdown>

    <ol-nav-item routerLink="/exams" routerLinkActive="active">
      Ngân hàng đề
    </ol-nav-item>

    <ol-nav-item routerLink="/school" routerLinkActive="active">
      Nhà trường
      <ol-badge variant="brand" size="xs" class="ml-1.5">Mới</ol-badge>
    </ol-nav-item>
  </ng-container>

  <!-- Right Actions Slot -->
  <ng-container slot="actions">
    <!-- Nút thông báo -->
    <button type="button" class="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
      <ol-icon name="bell" size="20"></ol-icon>
      <span *ngIf="unreadNotifications > 0" class="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
        {{ unreadNotifications }}
      </span>
    </button>

    <!-- User Profile Dropdown -->
    <ol-nav-dropdown [alignRight]="true">
      <div slot="trigger" class="flex items-center gap-2 cursor-pointer p-1 rounded-lg hover:bg-gray-50">
        <ol-avatar [src]="currentUser.avatar" [alt]="currentUser.name" size="sm"></ol-avatar>
        <div class="hidden md:block text-left">
          <div class="text-xs font-semibold text-gray-900">{{ currentUser.name }}</div>
          <div class="text-[11px] text-gray-500">{{ currentUser.role }}</div>
        </div>
        <ol-icon name="chevron-down" size="14" class="text-gray-400"></ol-icon>
      </div>

      <div class="p-3 border-b border-gray-100">
        <div class="text-sm font-semibold text-gray-900">{{ currentUser.name }}</div>
        <div class="text-xs text-gray-500">{{ currentUser.email }}</div>
      </div>
      <a routerLink="/profile" class="ol-dropdown-link"><ol-icon name="user" class="mr-2"></ol-icon> Hồ sơ cá nhân</a>
      <a routerLink="/settings" class="ol-dropdown-link"><ol-icon name="cog" class="mr-2"></ol-icon> Cài đặt tài khoản</a>
      <a routerLink="/billing" class="ol-dropdown-link"><ol-icon name="credit-card" class="mr-2"></ol-icon> Gói cước & Thanh toán</a>
      <div class="border-t border-gray-100"></div>
      <button type="button" class="ol-dropdown-link text-red-600 hover:bg-red-50 w-full text-left">
        <ol-icon name="logout" class="mr-2"></ol-icon> Đăng xuất
      </button>
    </ol-nav-dropdown>
  </ng-container>
</ol-navbar>
```

---

## 3. 2. THANH ĐIỀU HƯỚNG BÊN (SIDEBAR) - Figma #3279:34616

### 3.1. Cấu Trúc Thiết Kế
Sidebar là thanh điều hướng dọc dành cho ứng dụng quản trị, học tập, luyện đề và dashboard (`width: 260px` khi mở rộng, `width: 72px` khi thu gọn mini).

```mermaid
graph TD
    A[Sidebar: 260px Expanded / 72px Collapsed] --> B[Header: Logo Ôn Luyện + Nút Collapse Thu Gọn]
    A --> C[Body: Danh mục phân nhóm + Menu Items + Submenus + Badges]
    A --> D[Footer: Dung lượng sử dụng / Gói cước + Card User Profile Mini]
```

### 3.2. Các Thành Phần Chi Tiết Trong Figma
1. **Nhóm Danh Mục (Category Group Header)**:
   - Font: `Inter Bold 12px` (`text-xs uppercase font-bold`), màu chữ `#99A1AF`, padding `16px 8px 6px`.
   - Ví dụ nhóm: "TỔNG QUAN", "QUẢN LÝ ĐÀO TẠO", "BÁO CÁO & THỐNG KÊ", "HỆ THỐNG".
2. **Mục Menu Tiêu Chuẩn (Sidebar Item)**:
   - Icon trái `20x20px`, khoảng cách `12px` với chữ.
   - Text nhãn `14px font-medium #4A5565`.
   - Badge số lượng bên phải (ví dụ: `14` bài cần chấm, `Mới`, `Pro`).
   - Khi Active: Nền `#F5F8FF`, Chữ `#2B4182 font-semibold`, Icon `#2B4182`, Thanh gạch mép trái `border-l-4 border-brand-700`.
3. **Mục Menu Có Menu Phụ (Nested Submenu / Accordion)**:
   - Icon mũi tên phải `chevron-right` tự động xoay 90 độ khi mở (`transition: transform 0.2s ease`).
   - Các mục con thụt lề `pl-9` (`36px`), font `13px`, dấu chấm tròn dẫn hướng `dot indicator`.
4. **Chế Độ Thu Gọn Mini (Icon-Only Mode)**:
   - Chiều rộng `72px`, ẩn chữ và nhóm tiêu đề, icon căn giữa hoàn hảo.
   - Hover từng icon hiển thị Tooltip nổi hoặc Flyout submenu bên cạnh.
5. **Khối Footer Mini Card (User / Storage Card)**:
   - Hiển thị thanh tiến trình dung lượng học liệu (`65% - 6.5GB / 10GB`).
   - Nút nâng cấp gói "Nâng cấp Pro" hoặc chuyển đổi trường học.

### 3.3. Bảng Thuộc Tính & API (OlSidebarComponent)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[collapsed]` | `boolean` | `false` | Trạng thái thu gọn (Mini sidebar) |
| `[width]` | `string` | `'260px'` | Chiều rộng khi mở rộng |
| `[collapsedWidth]` | `string` | `'72px'` | Chiều rộng khi thu nhỏ |
| `[collapsible]` | `boolean` | `true` | Cho phép người dùng thu gọn/mở rộng |
| `(collapsedChange)` | `EventEmitter<boolean>` | `-` | Bắn sự kiện khi thay đổi trạng thái thu gọn |

### 3.4. Code Mẫu Angular Chuẩn

#### File: `sidebar-demo.component.ts`
```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { 
  OlSidebarComponent, 
  OlSidebarGroupComponent, 
  OlSidebarItemComponent, 
  OlSidebarSubmenuComponent, 
  OlProgressBarComponent, 
  OlBadgeComponent, 
  OlIconComponent 
} from '@olkit/components';

@Component({
  selector: 'app-sidebar-demo',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    OlSidebarComponent,
    OlSidebarGroupComponent,
    OlSidebarItemComponent,
    OlSidebarSubmenuComponent,
    OlProgressBarComponent,
    OlBadgeComponent,
    OlIconComponent
  ],
  templateUrl: './sidebar-demo.component.html'
})
export class SidebarDemoComponent {
  isSidebarCollapsed = false;

  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }
}
```

#### File: `sidebar-demo.component.html`
```html
<ol-sidebar [collapsed]="isSidebarCollapsed" (collapsedChange)="isSidebarCollapsed = $event">
  <!-- Header: Logo & Toggle Button -->
  <div slot="header" class="flex items-center justify-between p-4 border-b border-gray-200">
    <div *ngIf="!isSidebarCollapsed" class="flex items-center gap-2">
      <img src="assets/images/logo-onluyen.svg" alt="Ôn Luyện" class="h-7 w-auto" />
    </div>
    <button 
      type="button" 
      (click)="toggleSidebar()" 
      class="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg mx-auto"
      [title]="isSidebarCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'"
    >
      <ol-icon [name]="isSidebarCollapsed ? 'chevron-double-right' : 'chevron-double-left'" size="18"></ol-icon>
    </button>
  </div>

  <!-- Body: Danh mục điều hướng -->
  <div class="py-3">
    <!-- Nhóm Tổng quan -->
    <ol-sidebar-group title="TỔNG QUAN">
      <ol-sidebar-item routerLink="/admin/dashboard" routerLinkActive="active" icon="view-grid">
        Bàn làm việc
      </ol-sidebar-item>
      <ol-sidebar-item routerLink="/admin/analytics" routerLinkActive="active" icon="chart-bar">
        Phân tích kết quả
      </ol-sidebar-item>
    </ol-sidebar-group>

    <!-- Nhóm Quản lý đào tạo -->
    <ol-sidebar-group title="QUẢN LÝ ĐÀO TẠO">
      <ol-sidebar-submenu label="Ngân hàng câu hỏi" icon="database">
        <ol-sidebar-item routerLink="/admin/questions/math">Môn Toán học</ol-sidebar-item>
        <ol-sidebar-item routerLink="/admin/questions/physics">Môn Vật lý</ol-sidebar-item>
        <ol-sidebar-item routerLink="/admin/questions/chemistry">Môn Hóa học</ol-sidebar-item>
        <ol-sidebar-item routerLink="/admin/questions/english">Môn Tiếng Anh</ol-sidebar-item>
      </ol-sidebar-submenu>

      <ol-sidebar-item routerLink="/admin/exams" routerLinkActive="active" icon="document-text">
        Đề thi & Kiểm tra
        <ol-badge variant="brand" size="xs" class="ml-auto">128</ol-badge>
      </ol-sidebar-item>

      <ol-sidebar-item routerLink="/admin/classes" routerLinkActive="active" icon="user-group">
        Lớp học trực tuyến
      </ol-sidebar-item>
    </ol-sidebar-group>

    <!-- Nhóm Cài đặt -->
    <ol-sidebar-group title="HỆ THỐNG">
      <ol-sidebar-item routerLink="/admin/settings" routerLinkActive="active" icon="cog">
        Cài đặt chung
      </ol-sidebar-item>
      <ol-sidebar-item routerLink="/admin/logs" routerLinkActive="active" icon="shield-check">
        Nhật ký hệ thống
      </ol-sidebar-item>
    </ol-sidebar-group>
  </div>

  <!-- Footer: Storage Card & Quick Info -->
  <div slot="footer" class="p-3 border-t border-gray-200">
    <div *ngIf="!isSidebarCollapsed" class="p-3 bg-gray-50 rounded-xl mb-2">
      <div class="flex justify-between text-xs font-semibold text-gray-700 mb-1">
        <span>Dung lượng lưu trữ</span>
        <span>65%</span>
      </div>
      <ol-progress-bar [value]="65" variant="brand" size="sm"></ol-progress-bar>
      <div class="text-[11px] text-gray-500 mt-1">Đã dùng 6.5 GB / 10 GB</div>
    </div>
  </div>
</ol-sidebar>
```

---

## 4. 3. THANH ĐIỀU HƯỚNG DƯỚI (BOTTOM NAV) - Figma #208:15901

### 4.1. Cấu Trúc Thiết Kế
Bottom Nav là thanh điều hướng cố định dưới đáy màn hình (`position: fixed; bottom: 0; left: 0; right: 0; z-index: 40`), chuyên dùng cho giao diện di động và thiết bị màn hình cảm ứng nhỏ (`height: 64px`, hỗ trợ safe-area-inset đáy iPhone).

```mermaid
graph LR
    A[Bottom Nav Bar: 100% Width, H: 64px + Safe Area] --> B[Item 1: Trang chủ]
    A --> C[Item 2: Khóa học]
    A --> D[Item 3 / FAB: Nút Luyện Đề Nổi Nổi Bật]
    A --> E[Item 4: Bảng xếp hạng]
    A --> F[Item 5: Tài khoản]
```

### 4.2. Các Biến Thể Trong Figma Specs
1. **Dạng 3 - 5 Mục Tiêu Chuẩn (Equal Width Tabs)**:
   - Các cột chia đều chiều rộng (`flex-1`).
   - Icon nằm phía trên `24x24px`, Text nhãn nằm phía dưới `11px - 12px font-medium`.
   - Trạng thái Active: Icon đổi sang màu `#2B4182`, chữ đậm hơn, có chấm tròn nhỏ hoặc vệt màu pill tinh tế.
2. **Dạng Nút Hành Động Nổi Trung Tâm (Floating Center FAB)**:
   - Nút ở chính giữa được làm to hơn (`width: 48px`, `height: 48px`, bo tròn hoàn toàn `rounded-full`), nền Gradient Brand `#2B4182` đến `#152147`, đổ bóng `shadow-lg`, nhô cao hơn thanh điều hướng `top: -12px`.
   - Sử dụng cho hành động tức thì quan trọng: "Luyện Đề Nhanh", "Tạo Bài Thi", "Quét Mã QR".
3. **Dạng Kèm Badge Thông Báo (Badge Counter / Alert Dot)**:
   - Góc trên bên phải của Icon có chấm đỏ thông báo hoặc số lượng tin nhắn chưa đọc.

### 4.3. Bảng Thuộc Tính & API (OlBottomNavComponent)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[bordered]` | `boolean` | `true` | Hiển thị viền phân cách phía trên |
| `[shadow]` | `boolean` | `true` | Hiển thị đổ bóng phía trên (`shadow-lg`) |
| `[safeArea]` | `boolean` | `true` | Bật padding đệm đáy cho thiết bị iPhone có dải Home indicator |

### 4.4. Code Mẫu Angular Chuẩn

```html
<!-- Bottom Navigation cho Mobile View -->
<ol-bottom-nav [bordered]="true" [shadow]="true" [safeArea]="true">
  <!-- Mục 1: Trang chủ -->
  <ol-bottom-nav-item routerLink="/home" routerLinkActive="active" icon="home" label="Trang chủ">
  </ol-bottom-nav-item>

  <!-- Mục 2: Học tập -->
  <ol-bottom-nav-item routerLink="/courses" routerLinkActive="active" icon="book-open" label="Khóa học">
  </ol-bottom-nav-item>

  <!-- Mục 3: Nút Luyện đề trung tâm (Nổi bật) -->
  <ol-bottom-nav-item routerLink="/quick-practice" [isCenterAction]="true" icon="bolt" label="Luyện ngay">
  </ol-bottom-nav-item>

  <!-- Mục 4: Bảng vàng thành tích -->
  <ol-bottom-nav-item routerLink="/leaderboard" routerLinkActive="active" icon="trophy" label="Xếp hạng">
  </ol-bottom-nav-item>

  <!-- Mục 5: Tài khoản có Badge -->
  <ol-bottom-nav-item routerLink="/account" routerLinkActive="active" icon="user" label="Cá nhân" [badge]="'3'">
  </ol-bottom-nav-item>
</ol-bottom-nav>
```

---

## 5. 4. THẺ ĐIỀU HƯỚNG TAB (NAV TABS) - Figma #3283:24214

### 5.1. Cấu Trúc & 4 Kiểu Giao Diện (Tab Variants)
Nav Tabs dùng để chuyển đổi linh hoạt giữa các khung nhìn nội dung liên quan trên cùng một trang.

1. **Underline Tabs (Gạch Chân - Kiểu Mặc Định)**:
   - Chiều cao tab: `40px` hoặc `48px`.
   - Trạng thái Active: Viền dưới `2px solid #2B4182`, chữ `#2B4182 font-semibold`.
   - Trạng thái Inactive: Chữ `#4A5565 font-medium`, hover nền `#F9FAFB`.
2. **Pills Tabs (Dạng Viên Thuốc)**:
   - Nền bo tròn `8px` hoặc `9999px`.
   - Active: Nền `#2B4182`, chữ trắng `#FFFFFF`.
   - Inactive: Nền trong suốt hoặc `#F3F4F6`, chữ `#4A5565`.
3. **Segmented / Boxed Tabs (Dạng Khối Hộp Đóng Khung)**:
   - Khung chứa tổng thể có nền xám `#F3F4F6`, bo góc `12px`, padding `4px`.
   - Tab Active nổi lên với nền trắng `#FFFFFF`, bo góc `8px`, đổ bóng nhẹ `shadow-xs`.
4. **Vertical Tabs (Thẻ Tab Dọc Bên Trái)**:
   - Bố trí theo cột dọc, phù hợp trang Cài đặt, Thông tin cá nhân, Chi tiết bài thi.

### 5.2. Bảng Thuộc Tính & API (OlTabsComponent & OlTabItemComponent)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[variant]` | `'underline' \| 'pills' \| 'boxed' \| 'vertical'` | `'underline'` | Kiểu hiển thị tab |
| `[size]` | `'sm' \| 'md' \| 'lg'` | `'md'` | Kích thước tab (`sm: 32px`, `md: 40px`, `lg: 48px`) |
| `[selectedIndex]` | `number` | `0` | Chỉ số tab đang được chọn (hỗ trợ 2-way binding) |
| `[fullWidth]` | `boolean` | `false` | Giãn đều các tab bằng 100% khung chứa |
| `(selectedIndexChange)`| `EventEmitter<number>` | `-` | Bắn sự kiện khi chuyển tab |

### 5.3. Code Mẫu Angular Chuẩn

```html
<!-- 1. Underline Tabs kèm Icon và Badge -->
<ol-tabs variant="underline" [(selectedIndex)]="activeTab">
  <ol-tab-item label="Tất cả đề thi" icon="collection" [badge]="'120'">
    <div class="py-4">Danh sách 120 đề thi tổng hợp tất cả các môn...</div>
  </ol-tab-item>

  <ol-tab-item label="Đã hoàn thành" icon="check-circle" [badge]="'45'">
    <div class="py-4">Lịch sử 45 bài thi bạn đã hoàn thành với điểm số chi tiết...</div>
  </ol-tab-item>

  <ol-tab-item label="Bài thi chưa làm" icon="clock" [badge]="'12'">
    <div class="py-4">12 đề thi giáo viên đã giao chưa được nộp...</div>
  </ol-tab-item>

  <ol-tab-item label="Đề thi lưu trữ" icon="bookmark" [disabled]="true">
    <div class="py-4">Nội dung đề thi đã lưu...</div>
  </ol-tab-item>
</ol-tabs>

<!-- 2. Boxed Segmented Tabs (Kiểu khối gộp) -->
<ol-tabs variant="boxed" size="sm" [(selectedIndex)]="filterPeriod">
  <ol-tab-item label="Hôm nay"></ol-tab-item>
  <ol-tab-item label="Tuần này"></ol-tab-item>
  <ol-tab-item label="Tháng này"></ol-tab-item>
  <ol-tab-item label="Năm học 2026-2027"></ol-tab-item>
</ol-tabs>

<!-- 3. Vertical Tabs (Tab dọc trang cài đặt) -->
<div class="grid grid-cols-12 gap-6">
  <div class="col-span-3">
    <ol-tabs variant="vertical" [(selectedIndex)]="settingsTab">
      <ol-tab-item label="Thông tin cá nhân" icon="user"></ol-tab-item>
      <ol-tab-item label="Mật khẩu & Bảo mật" icon="lock-closed"></ol-tab-item>
      <ol-tab-item label="Cấu hình thông báo" icon="bell"></ol-tab-item>
      <ol-tab-item label="Lịch sử giao dịch" icon="credit-card"></ol-tab-item>
    </ol-tabs>
  </div>
  <div class="col-span-9 bg-white p-6 rounded-2xl border border-gray-200">
    <div *ngIf="settingsTab === 0">Nội dung cấu hình thông tin cá nhân...</div>
    <div *ngIf="settingsTab === 1">Nội dung đổi mật khẩu và bảo mật 2 lớp...</div>
  </div>
</div>
```

---

## 6. 5. ĐƯỜNG DẪN ĐIỀU HƯỚNG (BREADCRUMBS) - Figma #3284:24206

### 6.1. Cấu Trúc & Đặc Tả Thiết Kế
Breadcrumbs giúp người dùng định vị vị trí hiện tại trong phân cấp cây trang web và quay ngược lại các cấp cha nhanh chóng.

- **Chiều cao tiêu chuẩn**: `36px` - `40px`.
- **Phần tử đầu tiên**: Icon Trang chủ `home` (`16x16px`) kèm hoặc không kèm chữ.
- **Ký tự phân cách (Separators)**: Mặc định là icon `chevron-right` (`>`), có thể tùy biến thành dấu gạch chéo `/`, mũi tên `→`, hoặc dấu chấm `•`.
- **Mục hiện tại (Current Active Item)**: Nằm ở cuối cùng, màu chữ `#101828 font-semibold`, không click được, có thuộc tính `aria-current="page"`.
- **Mục cấp trên (Parent Links)**: Màu chữ `#4A5565 font-medium`, hover đổi sang `#2B4182 underline`.
- **Dạng rút gọn (Collapsed / Truncated with Ellipsis)**: Khi cây thư mục sâu quá 4 cấp, tự động thu gọn các cấp giữa thành dấu `...` bấm vào bung dropdown danh sách cấp ẩn.
- **Biến thể Nền Khung (Contained Bar Breadcrumb)**: Toàn bộ thanh Breadcrumb được bọc trong thanh màu xám nhẹ `#F9FAFB` có viền `#E5E7EB` và bo góc `10px`.

### 6.2. Bảng Thuộc Tính & API (OlBreadcrumbComponent & OlBreadcrumbItemComponent)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[separator]` | `'chevron' \| 'slash' \| 'arrow' \| 'dot'` | `'chevron'` | Dấu phân cách giữa các cấp |
| `[contained]` | `boolean` | `false` | Bọc trong khung nền xám viền bo góc |
| `[maxItems]` | `number` | `0` | Số mục tối đa trước khi tự động rút gọn `...` |

### 6.3. Code Mẫu Angular Chuẩn

```html
<!-- 1. Breadcrumbs tiêu chuẩn -->
<ol-breadcrumb separator="chevron">
  <ol-breadcrumb-item routerLink="/" icon="home">Trang chủ</ol-breadcrumb-item>
  <ol-breadcrumb-item routerLink="/courses">Khóa học THPT</ol-breadcrumb-item>
  <ol-breadcrumb-item routerLink="/courses/math">Môn Toán học</ol-breadcrumb-item>
  <ol-breadcrumb-item [current]="true">Chuyên đề Hàm số & Đồ thị</ol-breadcrumb-item>
</ol-breadcrumb>

<!-- 2. Breadcrumbs dạng hộp nền Contained kèm dấu gạch chéo -->
<ol-breadcrumb separator="slash" [contained]="true">
  <ol-breadcrumb-item routerLink="/" icon="home"></ol-breadcrumb-item>
  <ol-breadcrumb-item routerLink="/school">Trường THPT Chuyên Hà Nội - Amsterdam</ol-breadcrumb-item>
  <ol-breadcrumb-item routerLink="/school/grade-12">Khối 12</ol-breadcrumb-item>
  <ol-breadcrumb-item routerLink="/school/grade-12/class-12a1">Lớp 12A1</ol-breadcrumb-item>
  <ol-breadcrumb-item [current]="true">Bảng điểm tổng hợp kỳ I</ol-breadcrumb-item>
</ol-breadcrumb>
```

---

## 7. 6. PHÂN TRANG (PAGINATION) - Figma #3284:22482

### 7.1. Cấu Trúc & Đặc Tả Thiết Kế
Pagination dùng để điều hướng danh sách dữ liệu lớn thành nhiều trang nhỏ gọn, giúp tối ưu hiệu năng và trải nghiệm duyệt bài.

```mermaid
graph LR
    A[Pagination Bar] --> B[Left: Thông tin hiển thị: 'Hiển thị 1-10 trong số 1000 kết quả']
    A --> C[Center: Nút Trang Trước + Các Nút Số 1 2 3 ... 100 + Nút Tiếp]
    A --> D[Right: Dropdown Chọn Số Bản Ghi/Trang + Ô Nhảy Nhanh Tới Trang]
```

### 7.2. Các Biến Thể Trong Figma Specs
1. **Phân Trang Liền Khối Gắn Viền (Grouped Attached Pagination)**:
   - Các nút số trang và nút Next/Prev dính liền nhau thành 1 khối (`border: 1px solid #E5E7EB`, `gap: -1px`).
   - Nút đầu bo góc trái `rounded-l-lg`, nút cuối bo góc phải `rounded-r-lg`.
   - Trang Active: Nền `#2B4182`, Chữ trắng `#FFFFFF font-semibold`, Viền `#2B4182`.
2. **Phân Trang Nút Rời (Separated Pill Pagination)**:
   - Mỗi số trang là một nút độc lập cách nhau `gap: 6px` - `8px`, bo góc `8px`.
3. **Phân Trang Đơn Giản (Simple Previous / Next Bar)**:
   - Chỉ có nút "Trang trước" và "Trang tiếp" nằm ở 2 đầu, ở giữa hiển thị "Trang 3 / 48".
4. **Bộ Điều Khiển Nâng Cao (Full Advanced Controls)**:
   - Chọn kích thước trang: Dropdown "10 bản ghi / trang", "20 / trang", "50 / trang".
   - Nhảy nhanh đến trang: Input số `[ 15 ]` + Nút "Đi".

### 7.3. Bảng Thuộc Tính & API (OlPaginationComponent)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[total]` | `number` | `0` | Tổng số bản ghi dữ liệu |
| `[pageSize]` | `number` | `10` | Số bản ghi trên mỗi trang (hỗ trợ 2-way) |
| `[pageIndex]` | `number` | `1` | Số thứ tự trang hiện tại (bắt đầu từ 1, hỗ trợ 2-way) |
| `[pageSizeOptions]` | `number[]` | `[10, 20, 50, 100]` | Danh sách tùy chọn số bản ghi mỗi trang |
| `[showInfo]` | `boolean` | `true` | Hiển thị dòng thông tin tổng số bản ghi |
| `[showSizeChanger]` | `boolean` | `true` | Hiển thị dropdown đổi số bản ghi/trang |
| `[showQuickJumper]` | `boolean` | `false` | Hiển thị ô nhập nhảy nhanh tới trang |
| `(pageChange)` | `EventEmitter<number>` | `-` | Bắn sự kiện khi người dùng đổi trang |

### 7.4. Code Mẫu Angular Chuẩn

```html
<!-- 1. Phân trang đầy đủ tính năng: Đổi PageSize + Nhảy nhanh + Info text -->
<ol-pagination 
  [total]="1250" 
  [(pageIndex)]="currentPage" 
  [(pageSize)]="pageSize" 
  [pageSizeOptions]="[10, 25, 50, 100]" 
  [showInfo]="true" 
  [showSizeChanger]="true" 
  [showQuickJumper]="true"
  (pageChange)="onPageChanged($event)"
></ol-pagination>

<!-- 2. Phân trang dạng nút rời (Separated Buttons) cho danh sách thẻ học sinh -->
<div class="flex justify-center mt-6">
  <ol-pagination 
    [total]="120" 
    [pageSize]="12" 
    [(pageIndex)]="currentPage" 
    variant="separated"
    [showInfo]="false"
  ></ol-pagination>
</div>
```

---

## 8. 7. CÁC BƯỚC TIẾN TRÌNH (STEPPER) - Figma #110:14549

### 8.1. Cấu Trúc & Đặc Tả Thiết Kế
Stepper dẫn dắt người dùng qua các bước của một quy trình gồm nhiều công đoạn tuần tự (như: "Tạo Đề Thi", "Đăng Ký Khóa Học", "Nộp Bài Thi Trực Tuyến").

```mermaid
graph LR
    A[Bước 1: Đã Hoàn Thành (Icon V Xanh / Brand)] ===> B[Bước 2: Đang Thực Hiện (Vòng Sáng Số 2)]
    B -.-> C[Bước 3: Chưa Thực Hiện (Số 3 Mờ)]
    C -.-> D[Bước 4: Xác Nhận & Nộp Bài (Số 4 Mờ)]
```

### 8.2. Các Trạng Thái Của Từng Bước (Step States)
1. **Completed (Đã Hoàn Thành)**:
   - Vòng tròn icon: Nền `#2B4182` (hoặc Xanh lá `#16A34A`), Icon tích chữ V trắng `check` (`16x16px`).
   - Đường nối sang bước kế: Kẻ liền nét màu `#2B4182` (`border-t-2 border-brand-700`).
   - Tiêu đề: Màu chữ `#101828 font-semibold`.
2. **Active / Current (Đang Thực Hiện)**:
   - Vòng tròn icon: Viền `2px solid #2B4182`, nền `#F5F8FF`, số thứ tự màu `#2B4182 font-bold`, đổ bóng vòng hào quang (`box-shadow: 0 0 0 4px #D2DCFA`).
   - Tiêu đề: Màu chữ `#2B4182 font-bold`, kèm Badge "Đang làm".
3. **Pending / Upcoming (Chưa Thực Hiện)**:
   - Vòng tròn icon: Nền `#F3F4F6`, Viền `#E5E7EB`, Số thứ tự màu `#99A1AF`.
   - Đường nối: Kẻ nét đứt hoặc nét xám nhạt `#E5E7EB`.
   - Tiêu đề: Màu chữ `#99A1AF font-normal`.
4. **Error / Warning (Bước Bị Lỗi Nhập Liệu)**:
   - Vòng tròn icon: Nền `#FEF0F2`, Viền `#FFCCD3`, Icon dấu chấm than `exclamation` màu `#C10007`.

### 8.3. Bảng Thuộc Tính & API (OlStepperComponent & OlStepItemComponent)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[currentStep]` | `number` | `0` | Chỉ số bước đang thực hiện (0-indexed, hỗ trợ 2-way) |
| `[orientation]` | `'horizontal' \| 'vertical'` | `'horizontal'` | Hướng tiến trình (ngang hoặc dọc) |
| `[linear]` | `boolean` | `true` | Bắt buộc hoàn thành tuần tự từng bước mới được đi tiếp |
| `(stepChange)` | `EventEmitter<number>` | `-` | Bắn sự kiện khi chuyển đổi bước |

### 8.4. Code Mẫu Angular Chuẩn

```html
<!-- Stepper Quy trình Tạo đề thi trực tuyến 4 bước -->
<ol-stepper [(currentStep)]="currentStepIndex" [linear]="true">
  <!-- Bước 1 -->
  <ol-step-item title="Thông tin chung" subtitle="Tên đề, môn học & khối lớp">
    <div class="py-6">
      <h3 class="text-base font-semibold text-gray-900 mb-4">1. Cấu hình thông tin đề thi</h3>
      <!-- Form inputs nội dung bước 1 -->
      <div class="flex justify-end gap-3 mt-6">
        <button type="button" class="ol-btn ol-btn-primary" (click)="currentStepIndex = 1">
          Tiếp tục: Chọn câu hỏi <ol-icon name="arrow-right" class="ml-2"></ol-icon>
        </button>
      </div>
    </div>
  </ol-step-item>

  <!-- Bước 2 -->
  <ol-step-item title="Ngân hàng câu hỏi" subtitle="Ma trận đề & chọn câu hỏi">
    <div class="py-6">
      <h3 class="text-base font-semibold text-gray-900 mb-4">2. Thiết lập ma trận câu hỏi</h3>
      <div class="flex justify-between mt-6">
        <button type="button" class="ol-btn ol-btn-outline" (click)="currentStepIndex = 0">Quay lại</button>
        <button type="button" class="ol-btn ol-btn-primary" (click)="currentStepIndex = 2">Tiếp tục: Cài đặt thi</button>
      </div>
    </div>
  </ol-step-item>

  <!-- Bước 3 -->
  <ol-step-item title="Cài đặt ca thi" subtitle="Thời gian làm bài & bảo mật">
    <div class="py-6">
      <h3 class="text-base font-semibold text-gray-900 mb-4">3. Thiết lập thời gian & chống gian lận</h3>
      <div class="flex justify-between mt-6">
        <button type="button" class="ol-btn ol-btn-outline" (click)="currentStepIndex = 1">Quay lại</button>
        <button type="button" class="ol-btn ol-btn-primary" (click)="currentStepIndex = 3">Tiếp tục: Xem lại & Xuất bản</button>
      </div>
    </div>
  </ol-step-item>

  <!-- Bước 4 -->
  <ol-step-item title="Hoàn tất" subtitle="Kiểm tra & Giao cho học sinh">
    <div class="py-6 text-center">
      <ol-icon name="check-circle" size="48" class="text-green-600 mx-auto mb-3"></ol-icon>
      <h3 class="text-lg font-bold text-gray-900">Đề thi đã sẵn sàng xuất bản!</h3>
      <p class="text-sm text-gray-600 mt-1">Hệ thống sẽ tạo mã QR và đường dẫn làm bài trực tuyến cho học sinh.</p>
    </div>
  </ol-step-item>
</ol-stepper>
```

---

## 9. 8. TRÌNH ĐƠN THẢ XUỐNG (DROPDOWNS) - Figma #3282:18862

### 9.1. Cấu Trúc & Đặc Tả Thiết Kế
Dropdown hiển thị danh sách các hành động hoặc liên kết tùy chọn khi người dùng bấm hoặc hover vào nút kích hoạt (Trigger element).

- **Khung Menu Panel**: Nền trắng `#FFFFFF` (Dark: `#1E293B`), Bo góc `12px` (`rounded-xl`), Viền `1px solid #E5E7EB`, Đổ bóng nổi `shadow-lg` (`box-shadow: 0px 10px 15px -3px rgba(0,0,0,0.1)`).
- **Phần tử Item Tiêu Chuẩn**:
  - Chiều cao `36px` - `40px`, padding `8px 12px`, bo góc `8px`.
  - Icon bên trái `16x16px` hoặc `20x20px`, màu `#4A5565`.
  - Tiêu đề: `text-sm font-medium #101828`.
  - Phím tắt (KBD Shortcut) hoặc Badge bên phải: `text-xs text-gray-400` (ví dụ: `Ctrl+P`, `⌘+K`, `Mới`).
  - Hover: Nền `#F9FAFB`, màu chữ `#2B4182`.
- **Item Nâng Cao (Rich User Profile Item)**:
  - Avatar `36x36px` + Tên người dùng `text-sm font-semibold` + Email `text-xs text-gray-500`.
- **Item Chứa Form Control (Checkbox / Radio / Switch Item)**:
  - Cho phép tích chọn lọc nhiều điều kiện trực tiếp bên trong Dropdown mà không làm đóng popup (`autoClose="outside"`).
- **Nhóm Phân Cách & Mục Nguy Hiểm (Danger / Destructive Item)**:
  - Đường kẻ phân cách `border-t border-gray-100 my-1`.
  - Mục nguy hiểm (Xóa dữ liệu, Đăng xuất): Chữ đỏ `#C10007`, Icon `#C10007`, Hover nền `#FEF0F2`.
- **Menu Đa Cấp (Cascading Nested Submenu)**:
  - Click hoặc hover mở tiếp menu cấp 2, cấp 3 tự động lật vị trí khi chạm mép màn hình.

### 9.2. Bảng Thuộc Tính & API (OlDropdownDirective & OlDropdownMenuComponent)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[trigger]` | `'click' \| 'hover'` | `'click'` | Phương thức kích hoạt mở dropdown |
| `[placement]` | `'bottom-start' \| 'bottom-end' \| 'top-start' \| 'top-end'` | `'bottom-start'` | Vị trí neo menu so với nút trigger |
| `[autoClose]` | `boolean \| 'inside' \| 'outside'` | `true` | Cơ chế tự động đóng khi click |
| `[disabled]` | `boolean` | `false` | Vô hiệu hóa không cho mở dropdown |

### 9.3. Code Mẫu Angular Chuẩn

```html
<!-- 1. Dropdown Hành Động Thao Tác (Action Dropdown) -->
<ol-dropdown placement="bottom-end">
  <button slot="trigger" type="button" class="ol-btn ol-btn-outline">
    Hành động
    <ol-icon name="chevron-down" class="ml-2"></ol-icon>
  </button>

  <ol-dropdown-menu class="w-56">
    <div class="px-3 py-2 text-xs font-bold text-gray-400 uppercase">TÙY CHỌN BÀI THI</div>
    <ol-dropdown-item icon="pencil">Chỉnh sửa nội dung</ol-dropdown-item>
    <ol-dropdown-item icon="duplicate">Tạo bản sao đề thi</ol-dropdown-item>
    <ol-dropdown-item icon="share">Chia sẻ liên kết làm bài</ol-dropdown-item>
    <ol-dropdown-item icon="printer" kbd="Ctrl+P">In đề thi PDF</ol-dropdown-item>

    <div class="border-t border-gray-100 my-1"></div>

    <ol-dropdown-item icon="trash" [danger]="true">
      Xóa đề thi vĩnh viễn
    </ol-dropdown-item>
  </ol-dropdown-menu>
</ol-dropdown>

<!-- 2. Dropdown Bộ Lọc Đa Chọn (Multi-select Filter Dropdown) -->
<ol-dropdown [autoClose]="'outside'" placement="bottom-start">
  <button slot="trigger" type="button" class="ol-btn ol-btn-secondary">
    <ol-icon name="filter" class="mr-2"></ol-icon>
    Lọc môn học (3 đã chọn)
    <ol-icon name="chevron-down" class="ml-2"></ol-icon>
  </button>

  <ol-dropdown-menu class="w-64 p-2">
    <div class="p-2">
      <input type="text" placeholder="Tìm kiếm môn học..." class="ol-input text-xs w-full mb-2" />
      <div class="space-y-2 max-h-48 overflow-y-auto">
        <ol-checkbox [(ngModel)]="filterMath">Toán học</ol-checkbox>
        <ol-checkbox [(ngModel)]="filterPhysics">Vật lý</ol-checkbox>
        <ol-checkbox [(ngModel)]="filterChemistry">Hóa học</ol-checkbox>
        <ol-checkbox [(ngModel)]="filterBiology">Sinh học</ol-checkbox>
        <ol-checkbox [(ngModel)]="filterEnglish">Tiếng Anh</ol-checkbox>
      </div>
      <div class="flex justify-between items-center pt-2 mt-2 border-t border-gray-100">
        <button type="button" class="text-xs text-gray-500 hover:text-gray-900">Đặt lại</button>
        <button type="button" class="ol-btn ol-btn-primary ol-btn-xs">Áp dụng</button>
      </div>
    </div>
  </ol-dropdown-menu>
</ol-dropdown>
```

---

## 10. KẾ HOẠCH TRIỂN KHAI CHI TIẾT (IMPLEMENTATION ROADMAP)

| Giai đoạn | Thành phần kỹ thuật | Mục tiêu & Nhiệm vụ chi tiết | Trạng thái |
| :--- | :--- | :--- | :--- |
| **Giai đoạn 1** | **Navbar & Dropdowns** | Xây dựng thanh Navbar Responsive, hệ thống neo vị trí Dropdown CDK Overlay / Floating UI, hỗ trợ phím tắt, menu đa cấp và hồ sơ cá nhân. | 🚀 Sẵn sàng |
| **Giai đoạn 2** | **Sidebar** | Xây dựng Sidebar điều hướng ứng dụng đa cấp, tính năng thu gọn Mini Icon-only mượt mà, lưu trạng thái thu gọn vào `localStorage`, tích hợp tiến trình lưu trữ. | 🚀 Sẵn sàng |
| **Giai đoạn 3** | **Nav Tabs & Breadcrumbs** | Xây dựng hệ thống Tab 4 biến thể (Underline, Pills, Boxed Segmented, Vertical) kèm hiệu ứng trượt chỉ báo; Cài đặt Breadcrumbs tự động bắt Router URL. | 🚀 Sẵn sàng |
| **Giai đoạn 4** | **Pagination & Stepper** | Cài đặt thuật toán phân trang rút gọn số trang thông minh (`1 2 ... 15 16 17 ... 99 100`), nhảy trang nhanh; Xây dựng Stepper tiến trình form nhiều bước tuần tự. | 🚀 Sẵn sàng |
| **Giai đoạn 5** | **Bottom Navigation** | Tối ưu trải nghiệm di động cho thanh điều hướng đáy, xử lý Safe Area Inset cho iOS, hiệu ứng nổi cho nút FAB trung tâm. | 🚀 Sẵn sàng |
| **Giai đoạn 6** | **Tài Liệu Hướng Dẫn & Showcase Demo** | Phát triển trang tài liệu tương tác Showcase tại `projects/olkit/src/showcase/navigation`, viết Unit Test cho toàn bộ sự kiện Router và phím điều hướng A11y. | 🚀 Sẵn sàng |

---

## 11. HƯỚNG DẪN TÍCH HỢP & NGUYÊN TẮC KHẢ DỤNG (A11Y & BEST PRACTICES)

### 11.1. Khả Năng Tiếp Cận (Accessibility Standards)
- **Điều hướng bằng bàn phím (Keyboard Navigation)**:
  - `Tab` / `Shift + Tab`: Di chuyển tuần tự giữa các liên kết điều hướng.
  - Phím mũi tên `Arrow Up` / `Arrow Down`: Duyệt các mục trong Dropdown và Sidebar Submenu.
  - Phím mũi tên `Arrow Left` / `Arrow Right`: Chuyển đổi giữa các Nav Tabs.
  - Phím `Enter` / `Space`: Kích hoạt liên kết hoặc đóng mở Dropdown.
  - Phím `Escape`: Đóng ngay Dropdown hoặc Drawer menu đang mở và trả focus về nút kích hoạt.
- **WAI-ARIA Attributes**:
  - Navbar/Sidebar: `role="navigation"`, `aria-label="Thanh điều hướng chính"`.
  - Tabs: `role="tablist"`, `role="tab"`, `aria-selected="true/false"`, `role="tabpanel"`.
  - Dropdown: `aria-haspopup="true"`, `aria-expanded="true/false"`.
  - Breadcrumbs: `aria-label="Breadcrumb"`, `aria-current="page"`.
  - Stepper: `aria-current="step"`.

### 11.2. Quy Tắc Clean Code Angular & Styling
- **Không sử dụng inline style tĩnh**: Mọi định dạng màu sắc, khoảng cách, bo góc và kích thước đều sử dụng biến CSS token hệ thống hoặc class tiện ích, chỉ sử dụng `[ngStyle]` hoặc `[style]` cho các giá trị động cần tính toán thời gian thực (như tọa độ vệt sáng, phần trăm tiến trình).
- **Tách bạch cấu trúc Component**: Mỗi component tuân thủ triệt để cấu trúc module hóa, Standalone component, OnPush Change Detection và quản lý bộ nhớ triệt để với `takeUntilDestroyed` hoặc `async pipe`.

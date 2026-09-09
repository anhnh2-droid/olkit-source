# ÔN LUYỆN DESIGN SYSTEM - TÀI LIỆU & KẾ HOẠCH TRIỂN KHAI NHÓM HIỂN THỊ (DISPLAY)

Tài liệu này tổng hợp toàn bộ quy chuẩn thiết kế, thông số kỹ thuật (Figma Specs), kiến trúc Angular Component, API Interfaces, cấu trúc dữ liệu và ví dụ code mẫu đầy đủ cho tất cả **12 thành phần** thuộc nhóm **Hiển thị (Display / Data Presentation)** trong [Ôn Luyện Design System](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System).

---

## 📑 MỤC LỤC TỔNG QUAN

1. [Kiến Trúc & Quy Chuẩn Chung Nhóm Hiển Thị](#1-kiến-trúc--quy-chuẩn-chung-nhóm-hiển-thị)
2. [1. Bảng Dữ Liệu (Tables) - Figma #3284:22719](#2-1-bảng-dữ-liệu-tables---figma-328422719)
3. [2. Danh Sách (List / List Group) - Figma #3284:24113](#3-2-danh-sách-list--list-group---figma-328424113)
4. [3. Cây Phân Cấp (Tree View) - Figma #5007:22406](#4-3-cây-phân-cấp-tree-view---figma-500722406)
5. [4. Biểu Đồ Thống Kê (Charts) - Figma #3304:2282](#5-4-biểu-đồ-thống-kê-charts---figma-33042282)
6. [5. Thanh Tiến Trình (Progress Bars) - Figma #3283:24173](#6-5-thanh-tiến-trình-progress-bars---figma-328324173)
7. [6. Dòng Thời Gian (Timelines) - Figma #1149:91247](#7-6-dòng-thời-gian-timelines---figma-114991247)
8. [7. Thư Viện Ảnh (Gallery) - Figma #320:17990](#8-7-thư-viện-ảnh-gallery---figma-32017990)
9. [8. Băng Chuyền Trình Chiếu (Carousel) - Figma #3284:23924](#9-8-băng-chuyền-trình-chiếu-carousel---figma-328423924)
10. [9. Khối Giới Thiệu (Jumbotron / Hero Banner) - Figma #267:16342](#10-9-khối-giới-thiệu-jumbotron--hero-banner---figma-26716342)
11. [10. Khung Thiết Bị (Device Mockups) - Figma #702:18224](#11-10-khung-thiết-bị-device-mockups---figma-70218224)
12. [11. Đánh Giá Sao (Rating) - Figma #1149:82443](#12-11-đánh-giá-sao-rating---figma-114982443)
13. [12. Bong Bóng Chat (Chat Bubble) - Figma #380:18014](#13-12-bong-bóng-chat-chat-bubble---figma-38018014)
14. [Kế Hoạch Triển Khai Chi Tiết (Implementation Roadmap)](#14-kế-hoạch-triển-khai-chi-tiết-implementation-roadmap)
15. [Hướng Dẫn Tích Hợp & Nguyên Tắc Khả Dụng (A11y & Best Practices)](#15-hướng-dẫn-tích-hợp--nguyên-tắc-khả-dụng-a11y--best-practices)

---

## 1. KIẾN TRÚC & QUY CHUẨN CHUNG NHÓM HIỂN THỊ

### 1.1. Mục Tiêu & Phạm Vi Thiết Kế
Nhóm thành phần **Hiển thị (Display)** cung cấp các giải pháp trực quan hóa dữ liệu học tập, tiến độ luyện thi, báo cáo điểm số, danh sách học sinh, tương tác hội thoại AI và truyền thông nội dung trên nền tảng Ôn Luyện.

Tất cả các component trong nhóm tuân thủ các tiêu chuẩn:
- **Kiến trúc Standalone Component & Angular Signals**: Sử dụng `input()`, `output()`, `model()`, `computed()` và `ChangeDetectionStrategy.OnPush`.
- **Không sử dụng inline CSS tĩnh & Không hardcode px**: 100% sử dụng token màu hệ thống và class tiện ích Tailwind CSS v4 định nghĩa sẵn của bộ kit. Tuyệt đối **không dùng class hardcode px tùy tiện** như `h-[2px]`, `text-[11px]`, `p-[10px]`, `rounded-[14px]` mà phải dùng các class chuẩn của Design System (`h-0.5`, `text-2xs`, `p-2.5`, `rounded-xl`...).
- **Hỗ trợ Dark Mode tự động**: Tương thích hoàn hảo với chế độ tối (`dark:bg-slate-900`, `dark:border-slate-800`, `dark:text-slate-100`).
- **Khả năng tiếp cận WAI-ARIA**: Cung cấp đầy đủ các thuộc tính trợ năng (`role="table"`, `role="tree"`, `role="progressbar"`, `aria-valuenow`, `aria-expanded`).

### 1.2. Bảng Token Màu Sắc & Định Dạng Áp Dụng

| Vị trí / Mục đích | Light Mode | Dark Mode | Token Tailwind v4 |
| :--- | :--- | :--- | :--- |
| **Nền Container chính** | `#FFFFFF` | `#0F172A` | `bg-white dark:bg-slate-900` |
| **Nền phụ / Header bảng / Khung thẻ** | `#F9FAFB` | `#1E293B` | `bg-gray-50 dark:bg-slate-800/60` |
| **Viền phân cách** | `#E5E7EB` | `#334155` | `border-gray-200 dark:border-slate-700` |
| **Màu Brand chủ đạo** | `#2B4182` | `#5168AC` | `bg-brand-600 / text-brand-600` |
| **Màu Thành công (Success / Đạt điểm)** | `#16A34A` | `#4ADE80` | `bg-emerald-600 / text-emerald-600` |
| **Màu Cảnh báo (Warning / Cần cố gắng)** | `#D97706` | `#FBBF24` | `bg-amber-500 / text-amber-500` |
| **Màu Lỗi (Error / Điểm liệt)** | `#DC2626` | `#F87171` | `bg-red-600 / text-red-600` |
| **Bong bóng tin nhắn Người dùng** | `#2B4182` (Chữ trắng) | `#1E3A8A` | `bg-brand-600 text-white` |
| **Bong bóng tin nhắn Bot / Trợ lý AI** | `#F3F4F6` (Chữ tối) | `#1E293B` | `bg-gray-100 dark:bg-slate-800` |

---

## 2. 1. BẢNG DỮ LIỆU (TABLES) - Figma #3284:22719 & #5255:1002

> **Link Figma Specs:** 
> - [Figma #3284:22719 - Bảng Quản Lý Bài Tập & Học Sinh](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3284-22719)
> - [Figma #5255:1002 - Bốn Trạng Thái Chuẩn: Có Dữ Liệu · Đang Tải · Rỗng · Đã Chọn](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=5255-1002)

### 2.1. Cấu Trúc Thành Phần
Bảng dữ liệu dùng để hiển thị danh sách học sinh, bảng điểm, ngân hàng câu hỏi, đề thi và nhật ký hoạt động có cấu trúc dạng lưới nhiều cột.

```mermaid
graph TD
    A[Table Container: Bordered, Rounded 16px, Overflow Hidden] --> B[Table Header: Sortable Columns + Select All Checkbox + Filter Dropdowns]
    A --> C[Table Body: Rows with Hover Effects + Striped Option + Cell Renderers]
    A --> D[Table Footer / Pagination: OlPagination Component with Total & Jump]
    A --> E[Loading Skeleton State: Animate-pulse bars preserving layout height]
    A --> F[Empty State: Illustration Icon + Friendly Message + CTA Button]
```

### 2.2. Các Trạng Thái Chuẩn Trong Figma Specs (#5255:1002)
1. **Có dữ liệu (Data State)**: Hàng chẵn sọc (`bg-gray-50`), hàng hover (`hover:bg-gray-50`), hàng được chọn (`bg-brand-50/50`) kèm checkbox đã tích.
2. **Đang tải (Loading Skeleton State)**: Giữ đúng số cột và chiều cao dòng của bảng thật bằng các thanh placeholder `animate-pulse` để không bị giật bố cục (Layout Shift) khi dữ liệu về.
3. **Bảng rỗng (Empty State)**: Khi chưa có dữ liệu, hiển thị biểu tượng minh họa hình tròn, tiêu đề *"Chưa có bài tập nào"*, mô tả hướng dẫn và nút hành động chính *"Giao bài mới"*.
4. **Rich Cell Table (Bảng Ô Dữ Liệu Nâng Cao)**: Cột chứa User Avatar + Tên + Email, cột Badge trạng thái, cột Tiến trình điểm số, cột Nút Thao tác (Sửa, Xóa, Xem chi tiết).

### 2.3. Bảng Thuộc Tính & API (OlTableComponent)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[striped]` | `boolean` | `false` | Bật chế độ kẻ sọc xen kẽ |
| `[hoverable]` | `boolean` | `true` | Bật hiệu ứng sáng nền khi rê chuột vào dòng |
| `[bordered]` | `boolean` | `true` | Hiển thị viền bao quanh bảng và giữa các ô |
| `[compact]` | `boolean` | `false` | Giảm padding dọc các dòng (`py-2` thay vì `py-3.5`) |

### 2.4. Code Mẫu Angular Chuẩn

#### File: `table-demo.component.ts`
```typescript
import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  TableComponent, 
  AvatarComponent, 
  BadgeComponent, 
  ProgressBarComponent, 
  ButtonComponent, 
  IconComponent,
  CheckboxComponent 
} from '@edmicro/olkit';

export interface StudentScore {
  id: string;
  name: string;
  email: string;
  avatarText: string;
  mathScore: number;
  physicsScore: number;
  chemistryScore: number;
  totalScore: number;
  status: 'passed' | 'warning' | 'failed';
  selected?: boolean;
}

@Component({
  selector: 'app-table-demo',
  standalone: true,
  imports: [
    CommonModule,
    TableComponent,
    AvatarComponent,
    BadgeComponent,
    ProgressBarComponent,
    ButtonComponent,
    IconComponent,
    CheckboxComponent
  ],
  templateUrl: './table-demo.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TableDemoComponent {
  readonly students = signal<StudentScore[]>([
    { id: '1', name: 'Nguyễn Hoàng Long', email: 'long.nh@onluyen.vn', avatarText: 'NL', mathScore: 9.2, physicsScore: 8.8, chemistryScore: 9.0, totalScore: 27.0, status: 'passed' },
    { id: '2', name: 'Trần Minh Anh', email: 'anh.tm@onluyen.vn', avatarText: 'MA', mathScore: 8.5, physicsScore: 7.8, chemistryScore: 8.2, totalScore: 24.5, status: 'passed' },
    { id: '3', name: 'Lê Quốc Bảo', email: 'bao.lq@onluyen.vn', avatarText: 'QB', mathScore: 5.0, physicsScore: 5.5, chemistryScore: 4.8, totalScore: 15.3, status: 'warning' },
    { id: '4', name: 'Phạm Thu Trang', email: 'trang.pt@onluyen.vn', avatarText: 'TT', mathScore: 3.5, physicsScore: 4.0, chemistryScore: 4.2, totalScore: 11.7, status: 'failed' }
  ]);

  readonly selectAll = signal<boolean>(false);

  toggleSelectAll(): void {
    const next = !this.selectAll();
    this.selectAll.set(next);
    this.students.update((list) => list.map((item) => ({ ...item, selected: next })));
  }

  toggleItem(id: string): void {
    this.students.update((list) =>
      list.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
  }
}
```

#### File: `table-demo.component.html`
```html
<div class="w-full bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
  <div class="overflow-x-auto">
    <table class="w-full text-left border-collapse text-sm text-gray-700 dark:text-gray-200">
      <thead class="bg-gray-50 dark:bg-slate-800/80 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-slate-700">
        <tr>
          <th class="p-4 w-12 text-center">
            <input type="checkbox" [checked]="selectAll()" (change)="toggleSelectAll()" class="rounded text-brand-600 focus:ring-brand-500" />
          </th>
          <th class="py-3.5 px-4 font-bold">Học sinh</th>
          <th class="py-3.5 px-4 text-center font-bold">Toán</th>
          <th class="py-3.5 px-4 text-center font-bold">Lý</th>
          <th class="py-3.5 px-4 text-center font-bold">Hóa</th>
          <th class="py-3.5 px-4 text-center font-bold">Tổng điểm (KĐ A00)</th>
          <th class="py-3.5 px-4 font-bold">Xếp loại</th>
          <th class="py-3.5 px-4 text-right font-bold">Hành động</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100 dark:divide-slate-800">
        <tr *ngFor="let s of students()" class="hover:bg-gray-50/80 dark:hover:bg-slate-800/50 transition-colors">
          <td class="p-4 text-center">
            <input type="checkbox" [checked]="s.selected" (change)="toggleItem(s.id)" class="rounded text-brand-600 focus:ring-brand-500" />
          </td>
          <td class="py-3.5 px-4">
            <div class="flex items-center gap-3">
              <ol-avatar [text]="s.avatarText" size="sm" color="brand"></ol-avatar>
              <div>
                <div class="font-bold text-gray-900 dark:text-white">{{ s.name }}</div>
                <div class="text-xs text-gray-400">{{ s.email }}</div>
              </div>
            </div>
          </td>
          <td class="py-3.5 px-4 text-center font-semibold">{{ s.mathScore }}</td>
          <td class="py-3.5 px-4 text-center font-semibold">{{ s.physicsScore }}</td>
          <td class="py-3.5 px-4 text-center font-semibold">{{ s.chemistryScore }}</td>
          <td class="py-3.5 px-4 text-center font-bold text-brand-600 dark:text-blue-400">{{ s.totalScore }}</td>
          <td class="py-3.5 px-4">
            <ol-badge *ngIf="s.status === 'passed'" theme="green" size="xs">Đạt chuẩn</ol-badge>
            <ol-badge *ngIf="s.status === 'warning'" theme="yellow" size="xs">Cần bồi dưỡng</ol-badge>
            <ol-badge *ngIf="s.status === 'failed'" theme="red" size="xs">Chưa đạt</ol-badge>
          </td>
          <td class="py-3.5 px-4 text-right space-x-1">
            <button type="button" class="p-1.5 text-gray-400 hover:text-brand-600 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800">
              <ol-icon name="pencil" size="xs"></ol-icon>
            </button>
            <button type="button" class="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40">
              <ol-icon name="trash" size="xs"></ol-icon>
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

---

## 3. 2. DANH SÁCH (LIST / LIST GROUP) - Figma #3284:24113

> **Link Figma:** [https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3284-24113](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3284-24113)

### 3.1. Cấu Trúc Thành Phần
List Group hiển thị tập hợp các mục dữ liệu dạng danh sách dọc với nhiều biến thể: danh sách cơ bản, danh sách có liên kết, danh sách có icon dẫn hướng, danh sách tích hợp checkbox/radio và danh sách thông báo tin nhắn.

### 3.2. Các Biến Thể Trong Figma Specs
1. **Unordered / Ordered List (Danh Sách Đánh Dấu)**: Dấu chấm tròn bullet hoặc số thứ tự, có thể tùy biến icon checkmark xanh.
2. **Card List Group (Khối Danh Sách Viền Hộp)**: Toàn bộ danh sách bọc trong khung bo góc `16px`, các mục phân cách bằng viền ngang `border-b border-gray-100`.
3. **Interactive Link List (Danh Sách Có Thể Nhấp Chọn)**: Hover làm nổi nền `#F9FAFB`, icon mũi tên `chevron-right` bên phải.
4. **List Kèm Badge / Counter (Danh Sách Đếm Số Lượng)**: Hiển thị nhãn số lượng đề thi, thông báo chưa đọc bên phải.
5. **Notification / Activity List (Danh Sách Hoạt Động)**: Avatar bên trái + Tiêu đề hành động + Thời gian tương đối ("5 phút trước").

### 3.3. Code Mẫu Angular Chuẩn

```html
<div class="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
  <div class="p-4 border-b border-gray-100 dark:border-slate-800 font-bold text-base text-gray-900 dark:text-white flex items-center justify-between">
    <span>Nhiệm vụ học tập hôm nay</span>
    <ol-badge theme="brand" size="xs">4 bài</ol-badge>
  </div>

  <div class="divide-y divide-gray-100 dark:divide-slate-800">
    <div class="p-3.5 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-800/60 transition cursor-pointer">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 text-brand-600 flex items-center justify-center font-bold">
          <ol-icon name="book-open" size="sm"></ol-icon>
        </div>
        <div>
          <div class="text-sm font-semibold text-gray-900 dark:text-white">Lý thuyết Hàm số lượng giác</div>
          <div class="text-xs text-gray-400">Toán 11 • Bài 2</div>
        </div>
      </div>
      <ol-badge theme="green" size="xs">Hoàn thành</ol-badge>
    </div>

    <div class="p-3.5 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-800/60 transition cursor-pointer">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center font-bold">
          <ol-icon name="pencil" size="sm"></ol-icon>
        </div>
        <div>
          <div class="text-sm font-semibold text-gray-900 dark:text-white">Đề tự luyện Este - Lipit</div>
          <div class="text-xs text-gray-400">Hóa học 12 • 40 câu</div>
        </div>
      </div>
      <span class="text-xs text-gray-400 font-medium">Hạn: 22:00</span>
    </div>
  </div>
</div>
```

---

## 4. 3. CÂY PHÂN CẤP (TREE VIEW) - Figma #5007:22406

> **Link Figma:** [https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=5007-22406](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=5007-22406)

### 4.1. Cấu Trúc Thành Phần
Tree View quản lý cây thư mục học liệu phân cấp đa tầng (Khối lớp ➔ Môn học ➔ Chương ➔ Chuyên đề ➔ Bài tập).

```mermaid
graph TD
    A[Môn Toán 12] --> B[Chương 1: Ứng dụng đạo hàm]
    A --> C[Chương 2: Hàm số lũy thừa & mũ]
    B --> B1[Bài 1: Sự đồng biến, nghịch biến]
    B --> B2[Bài 2: Cực trị của hàm số]
    B1 --> B1A[Quiz trắc nghiệm 20 câu]
    B1 --> B1B[Video bài giảng chi tiết]
```

### 4.2. Các Biến Thể Trong Figma Specs
1. **Curriculum Tree (Cây Mục Lục Sách Giáo Khoa)**: Icon thư mục mở/đóng, số lượng câu hỏi cạnh tiêu đề chương.
2. **Checkbox Selectable Tree (Cây Tích Chọn Đề Thi)**: Tích chọn cả chương tự động chọn tất cả các bài con.
3. **Draggable Reorder Tree (Cây Kéo Thả Sắp Xếp)**: Cho phép giáo viên thay đổi thứ tự chương mục giảng dạy.

### 4.3. Bảng Thuộc Tính & API (OlTreeComponent)

| Thuộc tính | Kiểu dữ liệu | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `[nodes]` | `TreeNode[]` | `[]` | Mảng dữ liệu cây phân cấp |
| `[selectionMode]` | `'single' \| 'multiple'` | `'single'` | Chế độ chọn 1 node (bấm lại để deactive) hoặc nhiều node đồng thời |
| `[checkable]` | `boolean` | `false` | Bật ô checkbox chọn nhiều node (tự động chọn cả nhánh con) |
| `[toggleIcon]` | `'chevron' \| 'plus-minus'` | `'chevron'` | Kiểu icon mở/đóng (mũi tên hoặc nút cộng/trừ) |
| `[bordered]` | `boolean` | `false` | Hiển thị khung viền bao quanh toàn bộ cây |
| `(nodeSelect)` | `EventEmitter<TreeNode>` | `-` | Bắn sự kiện khi bấm chọn một node |
| `(nodeCheck)` | `EventEmitter<{ node, checked }>` | `-` | Bắn sự kiện khi tick/untick ô checkbox |

---

## 5. 4. BIỂU ĐỒ THỐNG KÊ (CHARTS) - Figma #3304:2282

> **Link Figma:** [https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3304-2282](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3304-2282)

### 5.1. Cấu Trúc & Các Loại Biểu Đồ
Biểu đồ trực quan hóa dữ liệu phân tích học tập:
1. **Line Chart (Biểu Đồ Đường)**: Xu hướng biến thiên điểm số các lần thi thử qua từng tháng.
2. **Bar / Column Chart (Biểu Đồ Cột)**: So sánh điểm trung bình giữa các môn hoặc các lớp trong khối.
3. **Donut / Pie Chart (Biểu Đồ Tròn)**: Tỷ lệ câu Đúng (Xanh lá), Sai (Đỏ), Chưa làm (Xám).
4. **Radar / Spider Chart (Biểu Đồ Mạng Nhện)**: Đánh giá năng lực 6 chiều (Tư duy logic, Tốc độ làm bài, Độ chính xác, Kiến thức cơ bản, Vận dụng cao, Tâm lý phòng thi).

### 5.2. Code Mẫu Angular Chuẩn (Wrapper ApexCharts / SVG Standalone)

```html
<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
  <!-- Biểu đồ phân bố kết quả bài thi -->
  <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm">
    <div class="flex items-center justify-between mb-4">
      <h4 class="font-bold text-sm text-gray-900 dark:text-white">Tỷ lệ chính xác bài thi vừa nộp</h4>
      <span class="text-xs text-brand-600 font-semibold">Đề Toán THPT #04</span>
    </div>
    
    <div class="flex items-center justify-center py-4">
      <!-- Mini Donut Presentation -->
      <div class="relative flex items-center justify-center">
        <svg class="w-36 h-36 transform -rotate-90">
          <circle cx="72" cy="72" r="54" stroke="currentColor" stroke-width="12" class="text-gray-100 dark:text-slate-800" fill="transparent" />
          <circle cx="72" cy="72" r="54" stroke="currentColor" stroke-width="12" stroke-dasharray="339.29" stroke-dashoffset="67.85" class="text-emerald-500" stroke-linecap="round" fill="transparent" />
        </svg>
        <div class="absolute flex flex-col items-center">
          <span class="text-2xl font-black text-gray-900 dark:text-white">80%</span>
          <span class="text-2xs text-gray-400 font-medium">40/50 câu</span>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2 pt-3 border-t border-gray-100 dark:border-slate-800 text-center text-xs">
      <div>
        <div class="font-bold text-emerald-600">40 câu</div>
        <div class="text-gray-400 text-2xs">Đúng (+8.0đ)</div>
      </div>
      <div>
        <div class="font-bold text-red-600">7 câu</div>
        <div class="text-gray-400 text-2xs">Sai (-1.4đ)</div>
      </div>
      <div>
        <div class="font-bold text-gray-400">3 câu</div>
        <div class="text-gray-400 text-2xs">Bỏ qua (0đ)</div>
      </div>
    </div>
  </div>
</div>
```

---

## 6. 5. THANH TIẾN TRÌNH (PROGRESS BARS) - Figma #3283:24173

> **Link Figma:** [https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3283-24173](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3283-24173)

### 6.1. Cấu Trúc & Các Biến Thể
- **Kích thước**: `xs` (4px), `sm` (8px), `md` (12px), `lg` (16px), `xl` (24px kèm text bên trong).
- **Màu sắc (Themes)**: `brand` (#2B4182), `green` (#16A34A), `yellow` (#D97706), `red` (#DC2626), `purple` (#9333EA).
- **Hiệu ứng**: Thanh sọc chéo (`striped`) và sọc động (`animated`).
- **Stacked Progress**: Thanh tiến trình gộp nhiều phân đoạn màu (ví dụ: Tỷ lệ Giỏi - Khá - Trung bình).

### 6.2. Code Mẫu Angular Chuẩn

```html
<!-- 1. Thanh tiến trình cơ bản kèm phần trăm ngoài -->
<div class="space-y-4 max-w-lg">
  <div>
    <div class="flex justify-between text-xs font-semibold mb-1">
      <span class="text-gray-700 dark:text-gray-300">Tiến độ khóa học Luyện thi THPT</span>
      <span class="text-brand-600 font-bold">68%</span>
    </div>
    <ol-progress-bar [value]="68" theme="brand" size="sm"></ol-progress-bar>
  </div>

  <!-- 2. Thanh tiến trình lớn có nhãn bên trong -->
  <div>
    <ol-progress-bar [value]="85" theme="green" size="lg" [showLabelInside]="true"></ol-progress-bar>
  </div>

  <!-- 3. Thanh sọc chuyển động khi đang nộp bài thi -->
  <div>
    <div class="flex justify-between text-xs text-gray-500 mb-1">
      <span>Đang chấm bài thi tự động bằng AI...</span>
    </div>
    <ol-progress-bar [value]="45" theme="purple" size="md" [striped]="true" [animated]="true"></ol-progress-bar>
  </div>
</div>
```

---

## 7. 6. DÒNG THỜI GIAN (TIMELINES) - Figma #1149:91247

> **Link Figma:** [https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=1149-91247](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=1149-91247)

### 7.1. Cấu Trúc Thành Phần
Timeline hiển thị nhật ký học tập, lộ trình ôn thi theo tuần/tháng hoặc tiến trình xử lý hồ sơ xét tuyển.

### 7.2. Code Mẫu Angular Chuẩn

```html
<ol-timeline>
  <ol-timeline-item date="08:00 - Hôm nay" title="Bắt đầu ca thi thử THPT Quốc Gia môn Toán" icon="pencil" theme="brand">
    <p class="text-xs text-gray-500 mt-1">Học sinh hoàn thành 50 câu trắc nghiệm trong 90 phút với điểm số 8.6/10.</p>
  </ol-timeline-item>

  <ol-timeline-item date="10:30 - Hôm nay" title="Giáo viên trả nhận xét bài tập tự luận" icon="chat" theme="green">
    <p class="text-xs text-gray-500 mt-1">Thầy Hoàng Long đã chấm xong phần Hình học không gian và đính kèm video chữa chi tiết.</p>
  </ol-timeline-item>

  <ol-timeline-item date="14:00 - Dự kiến" title="Tham gia phòng luyện thi trực tiếp (Live Quiz)" icon="bolt" theme="yellow">
    <p class="text-xs text-gray-500 mt-1">Đấu trường tri thức 100 học sinh toàn quốc.</p>
  </ol-timeline-item>
</ol-timeline>
```

---

## 8. 7. THƯ VIỆN ẢNH (GALLERY) - Figma #320:17990

> **Link Figma:** [https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=320-17990](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=320-17990)

### 8.1. Cấu Trúc Thành Phần
Gallery hiển thị bộ sưu tập hình ảnh sự kiện nhà trường, thư viện bài giải mẫu viết tay hoặc infographic tóm tắt công thức ghi nhớ nhanh.
- **Bố cục dạng lưới Grid**: 2 cột, 3 cột, 4 cột hoặc Masonry so le chiều cao.
- **Tỷ lệ khung hình (Aspect Ratio)**: `aspect-square` (1:1), `aspect-video` (16:9), `aspect-4/3`.
- **Hiệu ứng Hover Overlay**: Tự động tối nền, hiện tiêu đề ảnh và nút xem to (Lightbox Zoom).

### 8.2. Code Mẫu Angular Chuẩn

```html
<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
  <div class="group relative overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-800 shadow-xs">
    <img src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80" alt="Góc học tập" class="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300" />
    <div class="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 text-white">
      <div class="text-xs font-bold">Kinh nghiệm học Toán 9+</div>
      <div class="text-2xs text-gray-300">Bộ tài liệu thủ khoa</div>
    </div>
  </div>
</div>
```

---

## 9. 8. BĂNG CHUYỀN TRÌNH CHIẾU (CAROUSEL) - Figma #3284:23924

> **Link Figma:** [https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3284-23924](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=3284-23924)

### 9.1. Cấu Trúc & Các Tính Năng
- Tự động chuyển slide (`autoPlay` chu kỳ 3s - 5s).
- Nút điều hướng Trái / Phải (`prev` / `next`) bo tròn đổ bóng.
- Dải chấm chỉ báo (`indicators`) chuyển động mượt mà.
- Hỗ trợ vuốt chạm cảm ứng trên Mobile (Touch swipe gestures).

### 9.2. Code Mẫu Angular Chuẩn

```html
<ol-carousel [autoPlay]="true" [interval]="4000" [showIndicators]="true" [showControls]="true">
  <ol-carousel-slide>
    <div class="p-8 rounded-3xl bg-linear-to-r from-brand-900 to-indigo-800 text-white flex items-center justify-between min-h-60">
      <div class="max-w-md space-y-2">
        <ol-badge theme="yellow" size="xs">Ưu đãi tháng 9</ol-badge>
        <h3 class="text-2xl font-black">Khóa Luyện Thi Cấp Tốc THPT 2026</h3>
        <p class="text-xs text-blue-100">Bám sát cấu trúc đề minh họa mới nhất từ Bộ Giáo Dục.</p>
      </div>
    </div>
  </ol-carousel-slide>
</ol-carousel>
```

---

## 10. 9. KHỐI GIỚI THIỆU (JUMBOTRON / HERO BANNER) - Figma #267:16342

> **Link Figma:** [https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=267-16342](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=267-16342)

### 10.1. Cấu Trúc Thành Phần
Jumbotron là khối Banner lớn đầu trang dùng để truyền thông thông điệp quan trọng, giới thiệu khóa học nổi bật hoặc chào mừng học sinh.

### 10.2. Code Mẫu Angular Chuẩn

```html
<div class="relative overflow-hidden rounded-3xl bg-linear-to-tr from-brand-950 via-brand-800 to-indigo-900 text-white p-8 md:p-12 shadow-xl border border-brand-700/50">
  <div class="relative z-10 max-w-2xl space-y-4">
    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-amber-300">
      <ol-icon name="sparkles" size="xs"></ol-icon>
      <span>Trợ lý học tập AI thế hệ mới</span>
    </div>
    
    <h1 class="text-3xl md:text-5xl font-black tracking-tight leading-tight">
      Học Tập Chủ Động,<br />Bứt Phá Điểm Số Cùng Ôn Luyện
    </h1>
    
    <p class="text-sm md:text-base text-blue-100 max-w-xl">
      Hệ thống ngân hàng hơn 500.000 câu hỏi trắc nghiệm chuẩn hóa, chấm chữa chi tiết từng bước bằng trí tuệ nhân tạo.
    </p>

    <div class="flex flex-wrap items-center gap-3 pt-2">
      <button type="button" class="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-md transition cursor-pointer">
        Luyện thi miễn phí ngay
      </button>
      <button type="button" class="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-md border border-white/20 transition cursor-pointer">
        Xem lộ trình học
      </button>
    </div>
  </div>
</div>
```

---

## 11. 10. KHUNG THIẾT BỊ (DEVICE MOCKUPS) - Figma #702:18224

> **Link Figma:** [https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=702-18224](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=702-18224)

### 11.1. Cấu Trúc Thành Phần
Device Mockups mô phỏng giao diện ứng dụng Ôn Luyện trên các phần cứng:
1. **Desktop / Safari Browser Mockup**: Khung viền trình duyệt với 3 nút tròn màu đỏ-vàng-xanh và thanh địa chỉ URL.
2. **iPhone / Smartphone Mockup**: Khung điện thoại có dải Dynamic Island hoặc tai thỏ, viền bo cong `40px`.
3. **Tablet / iPad Mockup**: Khung máy tính bảng viền đều 4 cạnh.

### 11.2. Code Mẫu Angular Chuẩn (Safari Browser Frame)

```html
<div class="w-full max-w-3xl mx-auto rounded-2xl border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
  <!-- Trình duyệt Safari Bar -->
  <div class="flex items-center justify-between px-4 py-3 bg-gray-100 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
    <div class="flex items-center gap-2">
      <span class="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
      <span class="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
      <span class="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
    </div>
    <div class="px-6 py-1 rounded-lg bg-white dark:bg-slate-900 text-2xs text-gray-500 dark:text-gray-400 font-mono border border-gray-200 dark:border-slate-700 shadow-2xs">
      https://app.onluyen.vn/exam/math-12
    </div>
    <div class="w-12"></div>
  </div>

  <!-- Nội dung mô phỏng bên trong màn hình -->
  <div class="p-6 bg-gray-50 dark:bg-slate-950 min-h-64 flex flex-col items-center justify-center text-center">
    <ol-icon name="document-text" size="xl" class="text-brand-600 mb-2"></ol-icon>
    <h4 class="font-bold text-base text-gray-900 dark:text-white">Giao diện phòng thi trực tuyến</h4>
    <p class="text-xs text-gray-400 mt-1">Tự động chống gian lận và đồng bộ bài làm thời gian thực.</p>
  </div>
</div>
```

---

## 12. 11. ĐÁNH GIÁ SAO (RATING) - Figma #1149:82443

> **Link Figma:** [https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=1149-82443](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=1149-82443)

### 12.1. Cấu Trúc & Các Biến Thể
- **Interactive Rating**: Cho phép học sinh nhấp chọn 1 đến 5 sao để đánh giá độ khó của bài tập hoặc chất lượng bài giảng.
- **Readonly Rating**: Hiển thị điểm trung bình kèm tổng số lượt đánh giá (ví dụ: `4.9 / 5.0 (2,450 đánh giá)`).
- **Rating Breakdown Distribution**: Thanh phân bổ tỷ lệ 5 sao, 4 sao, 3 sao, 2 sao, 1 sao.

### 12.2. Code Mẫu Angular Chuẩn

```html
<!-- Đánh giá sao tương tác -->
<div class="flex items-center gap-3">
  <ol-rating [(value)]="userRating" [max]="5" size="md"></ol-rating>
  <span class="text-xs font-semibold text-gray-700 dark:text-gray-300">
    {{ userRating() }} / 5 sao
  </span>
</div>
```

---

## 13. 12. BONG BÓNG CHAT (CHAT BUBBLE) - Figma #380:18014

> **Link Figma:** [https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=380-18014](https://www.figma.com/design/lip4g3PkcupVurtCxXCkEz/%C3%94n-Luy%E1%BB%87n-Design-System?node-id=380-18014)

### 13.1. Cấu Trúc Thành Phần
Chat Bubble phục vụ tương tác hỏi đáp giữa Học sinh với Giáo viên và Trợ lý AI giải toán thông minh.

```mermaid
graph TD
    A[Học sinh gửi câu hỏi: Căn phải, Nền Brand #2B4182, Chữ trắng, Bo góc 16px]
    B[Trợ lý AI trả lời: Căn trái, Nền Gray-100 #F3F4F6, Chữ đen, Avatar Sparkles]
    C[Hành động gợi ý nhanh / Quick Replies: Chip bấm 'Xem lời giải', 'Làm câu tương tự']
```

### 13.2. Code Mẫu Angular Chuẩn

```html
<div class="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-gray-200 dark:border-slate-800 p-4 space-y-4 shadow-lg">
  <!-- Tin nhắn Bot AI bên trái -->
  <div class="flex items-start gap-2.5">
    <div class="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-950 text-brand-600 flex items-center justify-center shrink-0">
      <ol-icon name="sparkles" size="xs"></ol-icon>
    </div>
    <div class="space-y-1">
      <div class="text-2xs text-gray-400 font-medium">Trợ lý AI Ôn Luyện • 09:15</div>
      <div class="p-3.5 rounded-2xl rounded-tl-xs bg-gray-100 dark:bg-slate-800 text-gray-800 dark:text-gray-200 text-xs leading-relaxed">
        Chào bạn! Mình có thể giúp gì cho bạn trong chuyên đề Hình học không gian hôm nay?
      </div>
    </div>
  </div>

  <!-- Tin nhắn Học sinh bên phải -->
  <div class="flex items-start justify-end gap-2.5">
    <div class="space-y-1 text-right">
      <div class="text-2xs text-gray-400 font-medium">Bạn • 09:16</div>
      <div class="p-3.5 rounded-2xl rounded-tr-xs bg-brand-600 text-white text-xs leading-relaxed text-left">
        Nhờ AI hướng dẫn giúp mình cách tính khoảng cách từ một điểm đến mặt phẳng với ạ!
      </div>
    </div>
    <ol-avatar text="MA" size="xs" color="brand"></ol-avatar>
  </div>
</div>
```

---

## 14. KẾ HOẠCH TRIỂN KHAI CHI TIẾT (IMPLEMENTATION ROADMAP)

| Giai đoạn | Thành phần kỹ thuật | Mục tiêu & Nhiệm vụ chi tiết | Trạng thái |
| :--- | :--- | :--- | :--- |
| **Giai đoạn 1** | **Tables & List Group** | Hoàn thiện Bảng dữ liệu đa năng (Striped, Hoverable, Selectable, Sorting) và khối Danh sách học tập. | 🚀 Sẵn sàng |
| **Giai đoạn 2** | **Tree View & Charts** | Xây dựng Cây phân cấp học liệu SGK đa tầng và Wrapper biểu đồ trực quan hóa điểm số bài thi. | 🚀 Sẵn sàng |
| **Giai đoạn 3** | **Progress Bars & Timelines** | Phát triển Thanh tiến trình đa màu sắc, Multi-segment và Dòng thời gian lịch sử học tập. | 🚀 Sẵn sàng |
| **Giai đoạn 4** | **Gallery & Carousel** | Tối ưu hiển thị ảnh tài liệu học tập và Băng chuyền truyền thông khóa học nổi bật. | 🚀 Sẵn sàng |
| **Giai đoạn 5** | **Jumbotron & Device Mockups** | Xây dựng Khối giới thiệu Hero Banner và Khung mô phỏng thiết bị trình duyệt, smartphone. | 🚀 Sẵn sàng |
| **Giai đoạn 6** | **Rating & Chat Bubble** | Hoàn thiện Khối đánh giá sao và Giao diện bong bóng hội thoại Trợ lý học tập AI. | 🚀 Sẵn sàng |

---

## 15. HƯỚNG DẪN TÍCH HỢP & NGUYÊN TẮC KHẢ DỤNG (A11Y & BEST PRACTICES)

1. **Tuyệt đối không dùng Style Inline tĩnh & Không Hardcode px**:
   - Mọi thuộc tính màu sắc, khoảng cách, padding, font chữ đều dùng class Tailwind và biến CSS token hệ thống.
   - **Tuyệt đối không sử dụng các class hardcode px tùy tiện** (như `text-[11px]`, `p-[10px]`, `w-[350px]`, `h-[2px]`, `rounded-[14px]`, `gap-[6px]`...).
   - **Bắt buộc sử dụng các class và Design Tokens định nghĩa sẵn của bộ kit** (ví dụ: `text-2xs`, `text-xs`, `p-2.5`, `w-80`, `h-0.5`, `rounded-xl`, `gap-1.5`...) để đảm bảo sự đồng bộ toàn diện trên mọi màn hình.
2. **OnPush Change Detection**: 100% component áp dụng `changeDetection: ChangeDetectionStrategy.OnPush` nhằm đạt tốc độ khung hình 60fps khi render bảng hoặc danh sách dữ liệu lớn.
3. **WAI-ARIA Accessibility**:
   - Table: Cung cấp `scope="col"`, `scope="row"` cho header.
   - Tree View: Hỗ trợ phím mũi tên `Arrow Up`, `Arrow Down`, `Arrow Right` (mở node), `Arrow Left` (đóng node).
   - Progress Bar: Cung cấp `role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`.
   - Rating: Hỗ trợ phím mũi tên để tăng giảm số sao khi focus.

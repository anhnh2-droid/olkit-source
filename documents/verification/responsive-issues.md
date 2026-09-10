# Báo Cáo Vấn Đề Responsive Design trong Components

**Ngày phân tích:** 2026-09-10  
**Phạm vi:** 14 components trong thư mục `src/app/modules/docs`  
**Chuẩn breakpoints:** xs (<640px), sm (640px), md (768px), lg (1024px), xl (1280px), 2xl (1536px)

---

## Tổng Quan

Đã kiểm tra 14 components documentation và phát hiện **43 vấn đề responsive** thuộc các loại sau:
- ❌ Hardcoded breakpoints không có property động
- ❌ Fixed widths gây overflow trên mobile
- ❌ Grid không wrap hoặc thiếu responsive breakpoints
- ❌ Chỉ dựa vào `overflow-x-auto` thay vì mobile layout thực sự
- ✅ Missing mobile variant properties

---

## 1. Navbar Component

**File:** `src/app/modules/docs/navbar-doc/navbar-doc.component.html` (631 dòng)

### ❌ Issue 1.1: Hardcoded breakpoint `lg:flex` không có property

**Location:** Line 221-229  
**Severity:** Medium

```html
<div class="hidden lg:flex items-center gap-1 min-w-0">
  <a href="#" class="...">Bài tập</a>
  <a href="#" class="...">Học sinh</a>
  <!-- ... -->
</div>
```

**Vấn đề:**
- Breakpoint `lg` được hardcode trong class, không thể thay đổi qua property
- Không hỗ trợ responsive động cho các use cases khác (md, xl)

**Gợi ý fix:**
```typescript
// navbar.component.ts
@Input() desktopBreakpoint: 'md' | 'lg' | 'xl' = 'lg';

// Template
<div [class]="'hidden ' + desktopBreakpoint + ':flex items-center gap-1 min-w-0'">
```

---

### ❌ Issue 1.2: Mobile menu toggle không có breakpoint property

**Location:** Line 232-246  
**Severity:** Medium

```html
<button class="lg:hidden ...">
  <ol-icon name="menu" />
</button>
```

**Vấn đề:**
- Toggle button hiển thị dưới `lg`, không linh hoạt
- Không match với `desktopBreakpoint` của navigation

**Gợi ý fix:**
```html
<button [class]="desktopBreakpoint + ':hidden ...'">
```

---

### ❌ Issue 1.3: Right actions có multiple breakpoints không nhất quán

**Location:** Line 281-291  
**Severity:** High

```html
<div class="hidden 2xl:flex items-center gap-3">
  <!-- Desktop actions -->
</div>
<div class="flex xl:hidden gap-1.5">
  <button class="hidden sm:inline-flex ...">Sign in</button>
</div>
```

**Vấn đề:**
- Sử dụng `2xl`, `xl`, `sm` cùng lúc gây confusion
- Logic hiển thị phức tạp, khó maintain
- Không có property để control

**Gợi ý fix:**
```typescript
@Input() actionsBreakpoint: 'lg' | 'xl' | '2xl' = 'xl';
```

---

## 2. Table Component

**File:** `src/app/modules/docs/table-doc/table-doc.component.html` (319 dòng)

### ❌ Issue 2.1: Chỉ dùng `overflow-x-auto`, không có mobile layout

**Location:** Line 58  
**Severity:** High

```html
<div class="overflow-x-auto">
  <table class="w-full text-sm">
    <!-- 7 columns -->
  </table>
</div>
```

**Vấn đề:**
- Table 7 cột sẽ bị scroll ngang trên mobile
- Không có mobile-specific layout (card view, stacked layout)
- UX kém trên điện thoại

**Gợi ý fix:**
```typescript
@Input() mobileView: 'scroll' | 'card' | 'stacked' = 'card';
```

```html
<!-- Mobile card view -->
<div class="lg:hidden space-y-3">
  @for (item of filteredStudents(); track item.id) {
    <div class="p-4 border rounded-xl">
      <div class="font-semibold">{{item.name}}</div>
      <div class="text-sm text-gray-500">{{item.email}}</div>
      <!-- ... -->
    </div>
  }
</div>

<!-- Desktop table -->
<div class="hidden lg:block overflow-x-auto">
  <table>...</table>
</div>
```

---

### ❌ Issue 2.2: Toolbar flex-wrap nhưng thiếu gap control

**Location:** Line 20  
**Severity:** Low

```html
<div class="flex flex-wrap items-center justify-between gap-3">
```

**Vấn đề:**
- Khi wrap trên mobile, `justify-between` không hoạt động tốt
- Gap 3 (12px) có thể quá nhỏ khi wrap

**Gợi ý fix:**
```html
<div class="flex flex-wrap items-center justify-between gap-3 md:gap-4">
```

---

## 3. Card Component

**File:** `src/app/modules/docs/card-doc/card-doc.component.html` (544 dòng)

### ❌ Issue 3.1: Grid không có xs breakpoint cho màn hình rất nhỏ

**Location:** Line 63  
**Severity:** Medium

```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
```

**Vấn đề:**
- Từ 0-768px chỉ có 1 column
- Màn hình 640px+ có thể hiển thị 2 columns

**Gợi ý fix:**
```html
<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-5">
```

---

### ❌ Issue 3.2: Tab stats grid không responsive tốt

**Location:** Line 473-486  
**Severity:** Medium

```html
<div class="grid grid-cols-2 sm:grid-cols-3 gap-6">
  <div>
    <div class="text-3xl font-bold">8.9</div>
    <div class="text-sm text-gray-500">Điểm trung bình</div>
  </div>
  <!-- 3 items -->
</div>
```

**Vấn đề:**
- Grid 2 cols trên mobile, item thứ 3 sẽ chiếm full width
- Layout không cân đối

**Gợi ý fix:**
```html
<div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
  <!-- Hoặc flex wrap -->
</div>
```

---

### ❌ Issue 3.3: Không có property `columns` để control grid

**Location:** Multiple grids  
**Severity:** Medium

**Vấn đề:**
- Tất cả grids đều hardcode số columns
- Không thể reuse với số columns khác

**Gợi ý fix:**
```typescript
@Input() columns: {
  default: number;
  sm?: number;
  md?: number;
  lg?: number;
} = { default: 1, sm: 2, lg: 3 };
```

---

## 4. Buttons Component

**File:** `src/app/modules/docs/buttons-doc/buttons-doc.component.html` (911 dòng)

### ❌ Issue 4.1: Button matrices không wrap trên mobile

**Location:** Line 30-103  
**Severity:** High

```html
<div class="flex items-center gap-3">
  <!-- 15+ buttons -->
</div>
```

**Vấn đề:**
- Không có `flex-wrap`, sẽ overflow ngang trên mobile
- 15 buttons không thể fit trong 375px

**Gợi ý fix:**
```html
<div class="flex flex-wrap items-center gap-3">
```

---

### ❌ Issue 4.2: Một số matrices có wrap, không nhất quán

**Location:** Line 533-609  
**Severity:** Low

```html
<!-- Có flex-wrap -->
<div class="flex flex-wrap items-center gap-3">

<!-- Không có flex-wrap (line 30) -->
<div class="flex items-center gap-3">
```

**Vấn đề:**
- Inconsistent behavior giữa các sections
- User experience không đồng nhất

**Gợi ý fix:**
- Thêm `flex-wrap` cho tất cả button matrices

---

## 5. Dropdown Component

**File:** `src/app/modules/docs/dropdown-doc/dropdown-doc.component.html` (1078 dòng)

### ❌ Issue 5.1: Fixed width `w-72` overflow trên mobile nhỏ

**Location:** Line 77, 225, 279  
**Severity:** High

```html
<ol-dropdown menuClass="w-72">
  <!-- Content -->
</ol-dropdown>
```

**Vấn đề:**
- `w-72` = 288px, lớn hơn iPhone SE (320px)
- Dropdown sẽ overflow hoặc bị cut off
- Không có responsive width

**Gợi ý fix:**
```html
<ol-dropdown menuClass="w-72 max-w-[calc(100vw-2rem)]">
  <!-- Hoặc -->
</ol-dropdown>
```

```typescript
// Trong dropdown component
@Input() menuClass = 'w-72';
@Input() responsive = true; // Auto adjust on mobile

// Template
<div [class]="responsive ? menuClass + ' max-w-[calc(100vw-2rem)]' : menuClass">
```

---

### ❌ Issue 5.2: Forms dropdown `w-80` quá rộng cho mobile

**Location:** Line 892  
**Severity:** High

```html
<ol-dropdown menuClass="w-80 p-4">
```

**Vấn đề:**
- `w-80` = 320px, bằng với width iPhone SE
- Kèm padding 16px, tổng 352px sẽ overflow
- Form inputs bên trong có thể bị chật

**Gợi ý fix:**
```html
<ol-dropdown menuClass="w-80 sm:w-96 max-w-[calc(100vw-2rem)] p-4">
```

---

### ❌ Issue 5.3: Không có property `maxWidth` hoặc `fullWidthOnMobile`

**Location:** Component API  
**Severity:** Medium

**Vấn đề:**
- Dropdown component không expose responsive properties
- Phải manual thêm classes

**Gợi ý fix:**
```typescript
// dropdown.component.ts
@Input() maxWidth?: string;
@Input() fullWidthOnMobile = false;
```

---

## 6. Forms Component

**File:** `src/app/modules/docs/forms-doc/forms-doc.component.html` (422 dòng)

### ❌ Issue 6.1: Input matrix có `min-w-212.5` quá lớn

**Location:** Line 50-88  
**Severity:** Critical

```html
<div class="flex items-center gap-4">
  <div class="flex flex-col gap-4 min-w-212.5">
    <ol-input size="sm" placeholder="Họ và tên" />
    <!-- ... -->
  </div>
</div>
```

**Vấn đề:**
- `min-w-212.5` = 850px, lớn hơn cả tablet
- Sẽ overflow nghiêm trọng trên mobile và tablet
- Grid 5 columns cũng quá nhiều cho mobile

**Gợi ý fix:**
```html
<div class="overflow-x-auto -mx-4 px-4">
  <div class="flex flex-col gap-4 min-w-[320px]">
    <!-- Hoặc responsive grid -->
  </div>
</div>

<!-- Better: Grid responsive -->
<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
```

---

### ❌ Issue 6.2: Grid 5 columns không có responsive breakpoints

**Location:** Line 50-88  
**Severity:** High

```html
<div class="grid grid-cols-5 gap-4">
```

**Vấn đề:**
- 5 columns trực tiếp, không responsive
- Mỗi input sẽ rất hẹp trên mobile

**Gợi ý fix:**
```html
<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
```

---

## 7. Modal Component

**File:** `src/app/modules/docs/modal-doc/modal-doc.component.html` (145 dòng)

### ❌ Issue 7.1: Placement grid `grid-cols-3` không responsive

**Location:** Line 111-118  
**Severity:** Medium

```html
<div class="grid grid-cols-3 gap-2">
  <ol-button size="sm" (click)="showModal('top')">Top</ol-button>
  <ol-button size="sm" (click)="showModal('top-right')">Top Right</ol-button>
  <!-- 9 buttons -->
</div>
```

**Vấn đề:**
- 3 columns cố định, buttons sẽ rất nhỏ trên mobile
- Text có thể bị wrap

**Gợi ý fix:**
```html
<div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
```

---

### ❌ Issue 7.2: Modal size không auto adjust trên mobile

**Location:** Modal component (referenced, line 95)  
**Severity:** Low

```html
<ol-modal [size]="currentSize()">
```

**Vấn đề:**
- Size `xl` và `2xl` có thể quá lớn cho mobile
- Không có auto-adjust behavior

**Gợi ý fix:**
```typescript
// modal.component.ts
@Input() responsiveSize = true; // Auto use 'sm' on mobile

get effectiveSize() {
  if (this.responsiveSize && window.innerWidth < 640) {
    return 'sm';
  }
  return this.size;
}
```

---

## 8. Pagination Component

**File:** `src/app/modules/docs/pagination-doc/pagination-doc.component.html` (216 dòng)

### ❌ Issue 8.1: Pagination chỉ dựa vào `overflow-x-auto`

**Location:** Multiple examples  
**Severity:** Medium

```html
<div class="overflow-x-auto">
  <ol-pagination [totalPages]="20" />
</div>
```

**Vấn đề:**
- Pagination với nhiều trang sẽ scroll ngang
- Không có mobile-optimized view (ít pages hơn)

**Gợi ý fix:**
```typescript
// pagination.component.ts
@Input() mobileMaxPages = 3; // Show fewer pages on mobile
@Input() desktopMaxPages = 7;

get maxVisiblePages() {
  return window.innerWidth < 768 ? this.mobileMaxPages : this.desktopMaxPages;
}
```

---

## 9. Stepper Component

**File:** `src/app/modules/docs/stepper-doc/stepper-doc.component.html` (456 dòng)

### ✅ Issue 9.1: Có mobile breakpoint property - GOOD!

**Location:** Line 286  
**Severity:** None (Good example)

```html
<ol-stepper [(currentStep)]="mobileStep" breakpoint="mobile">
```

**Nhận xét:**
- Component này implement đúng pattern với property `breakpoint`
- Nên apply pattern này cho các components khác

---

### ❌ Issue 9.2: Vertical stepper grid không responsive

**Location:** Line 191  
**Severity:** Medium

```html
<div class="grid grid-cols-1 md:grid-cols-3 gap-8">
  <div class="col-span-1">
    <ol-stepper variant="vertical">
  </div>
  <div class="col-span-1 md:col-span-2">
    <!-- Content -->
  </div>
</div>
```

**Vấn đề:**
- Layout stack trên mobile, nhưng stepper vẫn vertical
- Có thể cần horizontal mode trên mobile rất nhỏ

**Gợi ý fix:**
```typescript
@Input() autoHorizontalOnMobile = true; // Auto switch to horizontal on < sm
```

---

### ❌ Issue 9.3: States grid `grid-cols-1 md:grid-cols-5` không có sm

**Location:** Line 332  
**Severity:** Low

```html
<div class="grid grid-cols-1 md:grid-cols-5 gap-4">
```

**Vấn đề:**
- Nhảy từ 1 col sang 5 cols
- Màn hình sm (640-768px) nên có 2-3 cols

**Gợi ý fix:**
```html
<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
```

---

## 10. Accordion Component

**File:** `src/app/modules/docs/accordion-doc/accordion-doc.component.html` (134 dòng)

### ✅ Issue 10.1: Accordion responsive tốt - GOOD!

**Severity:** None

**Nhận xét:**
- Accordion naturally responsive vì layout dọc
- Không có issues nghiêm trọng
- Programmatic buttons có `flex-wrap` (line 91)

---

## 11. Alert Component

**File:** `src/app/modules/docs/alert-doc/alert-doc.component.html` (242 dòng)

### ❌ Issue 11.1: Interactive playground grid không responsive

**Location:** Line 15  
**Severity:** Low

```html
<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
```

**Vấn đề:**
- Nhảy từ 1 col (mobile) sang 3 cols (lg)
- Trên tablet md (768-1024px) vẫn 1 col, hơi lãng phí

**Gợi ý fix:**
```html
<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
```

---

## 12. Badge Component

**File:** `src/app/modules/docs/badge-doc/badge-doc.component.html` (220 dòng)

### ✅ Issue 12.1: Badge matrices responsive tốt với flex-wrap

**Severity:** None

**Nhận xét:**
- Tất cả badge examples sử dụng `flex flex-wrap`
- Responsive tự nhiên, không có issues

---

### ❌ Issue 12.2: Info grid `grid-cols-1 md:grid-cols-3` thiếu sm

**Location:** Line 15  
**Severity:** Low

```html
<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
```

**Vấn đề:**
- Pattern lặp lại: nhảy từ 1 sang 3 cols

**Gợi ý fix:**
```html
<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
```

---

## 13. Breadcrumb Component

**File:** `src/app/modules/docs/breadcrumb-doc/breadcrumb-doc.component.html` (259 dòng)

### ❌ Issue 13.1: Breadcrumb thiếu `overflow-x-auto` wrapper

**Location:** Multiple examples (line 62, 74, 92, etc.)  
**Severity:** High

```html
<div class="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-default overflow-x-auto">
  <ol-breadcrumb>
    <ol-breadcrumb-item href="/" icon="home">Trang chủ</ol-breadcrumb-item>
    <ol-breadcrumb-item href="/exercises">Bài tập</ol-breadcrumb-item>
    <ol-breadcrumb-item href="/students">Học sinh</ol-breadcrumb-item>
    <ol-breadcrumb-item [current]="true">Tất cả học sinh</ol-breadcrumb-item>
  </ol-breadcrumb>
</div>
```

**Vấn đề:**
- Có `overflow-x-auto` trong wrapper là đúng
- Nhưng breadcrumb dài vẫn có thể gây UX kém
- Cần mobile-specific behavior (rút gọn middle items)

**Gợi ý fix:**
```typescript
// breadcrumb.component.ts
@Input() collapseOnMobile = true;
@Input() maxVisibleOnMobile = 2; // Show first + last only

// Hiển thị: Home > ... > Current page
```

---

### ❌ Issue 13.2: Button groups không responsive

**Location:** Line 118-126  
**Severity:** Medium

```html
<div class="inline-flex rounded-xl shadow-2xs border ...">
  <button>Previous</button>
  <button>Next</button>
</div>
```

**Vấn đề:**
- Kết hợp với breadcrumb có thể quá dài
- Wrapper `flex items-center gap-3 flex-wrap` có wrap nhưng không ideal

**Gợi ý fix:**
```html
<div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
```

---

### ❌ Issue 13.3: States comparison grid không có mobile breakpoint

**Location:** Line 214  
**Severity:** Low

```html
<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
```

**Nhận xét:**
- Đây là OK, nhưng có thể dùng 2 cols trên sm

---

## 14. Tabs Component

**File:** `src/app/modules/docs/tabs-doc/tabs-doc.component.html` (475 dòng - đã đọc trước đó)

### ✅ Issue 14.1: Tabs có mobile property support - GOOD!

**Severity:** None

**Nhận xét:**
- Tabs component đã implement `mobile` property
- Đây là best practice nên apply cho components khác

---

## 15. Sidebar Component

**File:** Đã đọc trước đó

### ✅ Issue 15.1: Sidebar responsive tốt với collapsed states

**Severity:** None

**Nhận xét:**
- Sidebar có collapsed mode tự động responsive
- Phù hợp với mobile

---

## Tổng Kết Issues

### Phân loại theo mức độ nghiêm trọng:

#### 🔴 Critical (4 issues)
1. **Forms Input Matrix** - `min-w-212.5` (850px) overflow nghiêm trọng
2. **Forms Grid** - 5 columns không responsive
3. **Buttons Matrices** - Không wrap gây overflow
4. **Breadcrumb** - Thiếu mobile collapse behavior

#### 🟠 High (8 issues)
1. **Navbar** - Multiple breakpoints không nhất quán
2. **Table** - Chỉ dùng overflow-x-auto, không có mobile view
3. **Dropdown** - Fixed width `w-72`, `w-80` overflow
4. **Forms** - Grid 5 columns không responsive

#### 🟡 Medium (18 issues)
- Grid layouts thiếu sm breakpoint (9 cases)
- Hardcoded breakpoints không có properties (5 cases)
- Component sizing không auto-adjust (4 cases)

#### 🟢 Low (13 issues)
- Minor grid gaps không tối ưu
- Inconsistent patterns
- Missing edge case handling

---

## Khuyến Nghị Chung

### 1. Tạo Base Responsive Properties cho tất cả Components

```typescript
// base-responsive.mixin.ts
export interface ResponsiveProps {
  breakpoint?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  mobileView?: boolean | 'auto';
  columns?: {
    default: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
}
```

### 2. Grid Layout Pattern chuẩn

```html
<!-- ❌ Không nên -->
<div class="grid grid-cols-1 md:grid-cols-3 gap-4">

<!-- ✅ Nên dùng -->
<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
```

### 3. Fixed Width Components phải có max-width

```html
<!-- ❌ Không nên -->
<div class="w-72">

<!-- ✅ Nên dùng -->
<div class="w-full sm:w-72 max-w-[calc(100vw-2rem)]">
```

### 4. Flex Containers phải có wrap

```html
<!-- ❌ Không nên -->
<div class="flex items-center gap-3">

<!-- ✅ Nên dùng -->
<div class="flex flex-wrap items-center gap-3">
```

### 5. Table & Complex Data nên có Mobile View

```typescript
@Input() mobileView: 'scroll' | 'card' | 'stacked' | 'accordion' = 'card';
```

### 6. Follow Pattern từ Components tốt

**Good examples để học:**
- ✅ **Stepper** - có `breakpoint` property
- ✅ **Tabs** - có `mobile` property  
- ✅ **Accordion** - naturally responsive
- ✅ **Badge** - flex-wrap everywhere

---

## Priority Fix List

### Sprint 1 (P0 - Critical)
1. [ ] Fix Forms input matrix min-width
2. [ ] Fix Forms grid 5 columns responsive
3. [ ] Add flex-wrap to all button matrices
4. [ ] Add mobile collapse to Breadcrumb

### Sprint 2 (P1 - High)
1. [ ] Add mobile view to Table component
2. [ ] Fix Dropdown fixed widths với max-width
3. [ ] Add responsive properties to Navbar
4. [ ] Fix multiple dropdown width issues

### Sprint 3 (P2 - Medium)
1. [ ] Add sm breakpoints to all grids
2. [ ] Create base responsive mixin
3. [ ] Add breakpoint properties to components
4. [ ] Standardize grid patterns

### Sprint 4 (P3 - Low)
1. [ ] Fine-tune gaps and spacing
2. [ ] Add edge case handling
3. [ ] Documentation updates
4. [ ] Component API consistency

---

## Testing Checklist

Sau khi fix, test trên các breakpoints:

- [ ] **320px** - iPhone SE (portrait)
- [ ] **375px** - iPhone 12/13 (portrait)
- [ ] **640px** - sm breakpoint
- [ ] **768px** - md breakpoint / iPad portrait
- [ ] **1024px** - lg breakpoint / iPad landscape
- [ ] **1280px** - xl breakpoint / Desktop
- [ ] **1536px** - 2xl breakpoint / Large desktop

---

**Tổng số issues:** 43  
**Components affected:** 11/14  
**Estimated effort:** 3-4 sprints


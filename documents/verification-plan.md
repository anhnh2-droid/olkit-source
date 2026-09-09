# KẾ HOẠCH VERIFY DESIGN SYSTEM - ÔN LUYỆN
**Ngày tạo**: 08/09/2026  
**Trạng thái**: Ready to Execute  
**Figma File**: `lip4g3PkcupVurtCxXCkEz`

---

## 📊 TỔNG QUAN

Verify tất cả **28 components** đã implement so với Figma Design System gốc.

### Cấu trúc verification
```
Figma Specs → MCP Bridge → Compare → Implementation Code → Report
```

---

## 🎯 CHECKLIST VERIFICATION (28 Components)

### **NHÓM ĐIỀU HƯỚNG (NAVIGATION) - 8 Components**

- [ ] **1. Navbar** (Figma `3279:21067`)
  - File: `projects/olkit/src/lib/navbar/`
  - Docs: `src/app/modules/docs/navbar-doc/`
  - Verify: Colors, Typography, Spacing, Icon sizes, States (hover/active)

- [ ] **2. Sidebar** (Figma `3279:34616`)
  - File: `projects/olkit/src/lib/sidebar/`
  - Docs: `src/app/modules/docs/sidebar-doc/`
  - Verify: Collapsed/Expanded states, Icon-only mode, Spacing

- [ ] **3. Bottom Nav** (Figma `208:15901`)
  - File: `projects/olkit/src/lib/bottom-nav/`
  - Docs: `src/app/modules/docs/bottom-nav-doc/`
  - Verify: Safe area, FAB center button, Icon sizes

- [ ] **4. Tabs** (Figma `3283:24214`)
  - File: `projects/olkit/src/lib/tabs/`
  - Docs: `src/app/modules/docs/tabs-doc/`
  - Verify: 4 variants (Underline/Pills/Boxed/Vertical), Active states

- [ ] **5. Breadcrumbs** (Figma `3284:24206`)
  - File: `projects/olkit/src/lib/breadcrumb/`
  - Docs: `src/app/modules/docs/breadcrumb-doc/`
  - Verify: Separators (chevron/slash/arrow/dot), maxItems truncate

- [ ] **6. Pagination** (Figma `3284:22482`)
  - File: `projects/olkit/src/lib/pagination/`
  - Docs: `src/app/modules/docs/pagination-doc/`
  - Verify: Smart algorithm (1...5 6 7...100), Size changer, Quick jumper

- [ ] **7. Stepper** (Figma `110:14549`)
  - File: `projects/olkit/src/lib/stepper/`
  - Docs: `src/app/modules/docs/stepper-doc/`
  - Verify: 4 states (Completed/Active/Pending/Error), Line connections

- [ ] **8. Dropdown** (Figma `3282:18862`)
  - File: `projects/olkit/src/lib/dropdown/`
  - Docs: `src/app/modules/docs/dropdown-doc/`
  - Verify: Placement positions, autoClose modes, keyboard navigation

---

### **NHÓM BIỂU MẪU (FORMS) - 8 Components**

- [ ] **9. Forms & Input Groups** (Figma `3279:34618`)
  - File: `projects/olkit/src/lib/input/`
  - Docs: `src/app/modules/docs/forms-doc/`
  - Verify: Prefix/Suffix icons, Text addons, Button addons, Number stepper

- [ ] **10. Floating Label Input** (Figma `1149:50453`)
  - File: `projects/olkit/src/lib/floating-input/`
  - Docs: `src/app/modules/docs/floating-label-doc/`
  - Verify: 3 variants (Outlined/Filled/Standard), Float animation

- [ ] **11. Checkbox & Radio** (Figma `1149:54696`)
  - File: `projects/olkit/src/lib/checkbox/`, `radio/`
  - Docs: `src/app/modules/docs/checkbox-radio-doc/`
  - Verify: Indeterminate state, Card selector, Description subtext

- [ ] **12. Toggle Switch** (Figma `1149:54431`)
  - File: `projects/olkit/src/lib/toggle/`
  - Docs: `src/app/modules/docs/toggle-doc/`
  - Verify: 2 sizes (sm/md), Knob animation, Color themes

- [ ] **13. Range Slider** (Figma `1149:54339`)
  - File: `projects/olkit/src/lib/slider/`
  - Docs: `src/app/modules/docs/range-slider-doc/`
  - Verify: Single/Dual slider, Tooltip follow thumb, Track/Progress fill

- [ ] **14. Datepicker** (Figma `1149:51144`)
  - File: `projects/olkit/src/lib/datepicker/`
  - Docs: `src/app/modules/docs/datepicker-doc/`
  - Verify: Single/Range picker, Double calendar, Quick presets

- [ ] **15. Timepicker** (Figma `1149:52187`)
  - File: `projects/olkit/src/lib/timepicker/`
  - Docs: `src/app/modules/docs/timepicker-doc/`
  - Verify: 24h/12h format, Scroll columns, Quick time slots

- [ ] **16. Autocomplete** (Figma `1149:53107`)
  - File: `projects/olkit/src/lib/autocomplete/`
  - Docs: `src/app/modules/docs/autocomplete-doc/`
  - Verify: Single/Multi select, Rich items (Avatar+Badge), Highlight match

---

### **NHÓM HIỂN THỊ (DISPLAY) - 12 Components**

- [ ] **17. Tables** (Figma `3284:22719`, `5255:1002`)
  - File: `projects/olkit/src/lib/table/`
  - Docs: `src/app/modules/docs/tables-doc/`
  - Verify: 4 states (Data/Loading/Empty/Rich cell), Striped/Hoverable

- [ ] **18. List Group** (Figma `3284:24113`)
  - File: `projects/olkit/src/lib/list/`
  - Docs: `src/app/modules/docs/list-doc/`
  - Verify: Interactive links, Badge counters, Activity list with avatar

- [ ] **19. Tree View** (Figma `5007:22406`)
  - File: `projects/olkit/src/lib/tree/`
  - Docs: `src/app/modules/docs/tree-doc/`
  - Verify: Expand/Collapse, Checkbox mode, Multi-level nesting

- [ ] **20. Charts** (Figma `3304:2282`)
  - File: `projects/olkit/src/lib/charts/`
  - Docs: `src/app/modules/docs/charts-doc/`
  - Verify: Line/Bar/Donut/Radar, Color tokens, Responsive sizing

- [ ] **21. Progress Bars** (Figma `3283:24173`)
  - File: `projects/olkit/src/lib/progress/`
  - Docs: `src/app/modules/docs/progress-doc/`
  - Verify: 5 sizes, Striped/Animated, Stacked segments, Label inside

- [ ] **22. Timelines** (Figma `1149:91247`)
  - File: `projects/olkit/src/lib/timeline/`
  - Docs: `src/app/modules/docs/timeline-doc/`
  - Verify: Icon themes, Date formatting, Vertical line connection

- [ ] **23. Gallery** (Figma `320:17990`)
  - File: `projects/olkit/src/lib/gallery/`
  - Docs: `src/app/modules/docs/gallery-doc/`
  - Verify: Grid layouts (2/3/4 cols), Aspect ratios, Hover overlay

- [ ] **24. Carousel** (Figma `3284:23924`)
  - File: `projects/olkit/src/lib/carousel/`
  - Docs: `src/app/modules/docs/carousel-doc/`
  - Verify: AutoPlay, Indicators, Controls, Touch swipe

- [ ] **25. Jumbotron** (Figma `267:16342`)
  - File: `projects/olkit/src/lib/jumbotron/`
  - Docs: `src/app/modules/docs/jumbotron-doc/`
  - Verify: Gradient backgrounds, Badge overlay, CTA buttons

- [ ] **26. Device Mockups** (Figma `702:18224`)
  - File: `projects/olkit/src/lib/device-mockup/`
  - Docs: `src/app/modules/docs/device-mockup-doc/`
  - Verify: Safari browser frame, iPhone frame, Border radius

- [ ] **27. Rating** (Figma `1149:82443`)
  - File: `projects/olkit/src/lib/rating/`
  - Docs: `src/app/modules/docs/rating-doc/`
  - Verify: Interactive/Readonly, Star sizes, Half-star support

- [ ] **28. Chat Bubble** (Figma `380:18014`)
  - File: `projects/olkit/src/lib/chat-bubble/`
  - Docs: `src/app/modules/docs/chat-bubble-doc/`
  - Verify: User vs Bot styles, Timestamp, Avatar position, Border radius

---

## 🔍 QUY TRÌNH VERIFY TỪNG COMPONENT

### Bước 1: Lấy Figma Specs
```typescript
// Dùng MCP Figma AI Bridge
run_mcp({
  server_name: "mcp_Figma_AI_Bridge",
  tool_name: "get_figma_data",
  args: {
    fileKey: "lip4g3PkcupVurtCxXCkEz",
    nodeId: "3279:21067" // Node ID của component
  }
})
```

### Bước 2: Parse & Extract Design Tokens
Từ response Figma, trích xuất:
- **Colors**: `fill_*` variables
- **Typography**: `text-*/font-*` styles
- **Layout**: `layout_*` (padding, gap, dimensions)
- **Border Radius**: `borderRadius` values
- **Shadows**: `effects` với `boxShadow`
- **Icons**: `componentId` references

### Bước 3: So Sánh với Implementation
Đọc file component code:
```typescript
// projects/olkit/src/lib/{component}/{component}.component.ts
// projects/olkit/src/lib/{component}/{component}.component.html
```

Kiểm tra:
- ✅ Tailwind classes khớp với design tokens
- ✅ Sizes/spacing đúng theo Figma
- ✅ States (hover/active/disabled) đầy đủ
- ✅ Responsive breakpoints
- ✅ Dark mode variants

### Bước 4: Verify Docs Page
```typescript
// src/app/modules/docs/{component}-doc/
```

Kiểm tra:
- ✅ Có đủ variants demo
- ✅ Code examples chính xác
- ✅ API documentation đầy đủ
- ✅ Interactive playground

### Bước 5: Ghi nhận kết quả
```markdown
## Component: Navbar

### ✅ Đã khớp
- Colors: Brand #2B4182 ✓
- Typography: text-sm/font-medium ✓
- Spacing: gap-24px (gap-6) ✓
- Border radius: 12px (rounded-xl) ✓

### ⚠️ Cần điều chỉnh
- Icon size: Figma 20px vs Code 16px
- Padding vertical: Figma 12px vs Code 10px

### ❌ Thiếu
- Mobile drawer animation
- Mega menu variant
```

---

## 📝 TEMPLATE SO SÁNH

### Component: [TÊN COMPONENT]
**Figma Node**: `[NODE_ID]`  
**Implementation**: `projects/olkit/src/lib/[path]`  
**Docs**: `src/app/modules/docs/[path]`

#### Design Tokens từ Figma
```yaml
colors:
  primary: "#2B4182"
  background: "#FFFFFF"
  border: "#E5E7EB"
  
typography:
  fontFamily: "Inter"
  fontSize: "14px"
  lineHeight: "20px"
  fontWeight: 500
  
layout:
  padding: "10px 16px"
  gap: "6px"
  borderRadius: "12px"
  
dimensions:
  width: "hug"
  height: "36px"
```

#### Implementation Code
```html
<!-- Actual HTML từ component.html -->
<div class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl">
  ...
</div>
```

#### Comparison Result
| Thuộc tính | Figma | Code | Status |
|------------|-------|------|--------|
| Background | `#FFFFFF` | `bg-white` | ✅ |
| Padding X | `16px` | `px-4` (16px) | ✅ |
| Padding Y | `10px` | `py-2.5` (10px) | ✅ |
| Gap | `6px` | `gap-1.5` (6px) | ✅ |
| Border radius | `12px` | `rounded-xl` (12px) | ✅ |

---

## 🚨 ĐIỂM CẦN LƯU Ý

### 1. Error Handling
- Nếu MCP Figma trả về **503/401/404**: Retry sau 30s
- Nếu nodeId không tồn tại: Skip và ghi log
- Nếu file code không tìm thấy: Ghi nhận "Not implemented"

### 2. Conversion Rules
```
Figma → Tailwind CSS v4
- 4px → space-1 / gap-1 / p-1
- 6px → gap-1.5 / p-1.5
- 8px → space-2 / gap-2 / p-2
- 10px → p-2.5
- 12px → space-3 / rounded-xl
- 16px → space-4 / rounded-2xl
- 20px → space-5

Colors:
- #2B4182 → bg-brand-700 / text-brand-700
- #FFFFFF → bg-white
- #E5E7EB → border-gray-200
- #F9FAFB → bg-gray-50
```

### 3. Không So Sánh
- ❌ Animation timing (chỉ verify có/không có animation)
- ❌ Exact pixel rendering (browser rendering khác Figma)
- ❌ Font fallbacks (Inter → system fonts)

---

## 📊 OUTPUT FORMAT

File output: `documents/verification/verification-report-YYYY-MM-DD.md`

Cấu trúc report:
```markdown
# VERIFICATION REPORT - [DATE]

## Executive Summary
- Total components: 28
- ✅ Fully matched: X
- ⚠️ Minor differences: Y
- ❌ Major issues: Z

## Details

### [Component Name]
- Figma Node: xxx
- Status: ✅/⚠️/❌
- Issues: [list]
- Recommendations: [list]

[Repeat for 28 components]

## Recommendations
[Tổng hợp các actions cần làm]
```

---

## ⚡ CÁCH CHẠY VERIFICATION

### Option 1: Chạy toàn bộ (khuyên dùng khi có mặt)
```bash
# Trong VS Code, gọi skill
"Chạy skill verify-figma-design-system"
```

### Option 2: Chạy từng nhóm
```bash
"Verify nhóm Navigation"
"Verify nhóm Forms"  
"Verify nhóm Display"
```

### Option 3: Chạy từng component
```bash
"Verify Navbar component"
"Verify Datepicker component"
```

---

## 🎯 EXPECTED TIMELINE

- **Nhóm Navigation (8)**: ~1.5 giờ
- **Nhóm Forms (8)**: ~2 giờ
- **Nhóm Display (12)**: ~2.5 giờ
- **Tạo Report**: ~30 phút

**Total**: ~6-7 giờ (với error retry)

---

## ✅ CHECKLIST TRƯỚC KHI CHẠY

- [ ] Figma API key đã cấu hình trong MCP
- [ ] Test connection với 1 component thành công ✅
- [ ] Folder `documents/verification/` đã tạo
- [ ] Đã đọc kỹ tài liệu hiện có trong `documents/`
- [ ] Có mặt để retry nếu gặp lỗi API

---

**Sẵn sàng chạy khi bạn trở lại!** 🚀

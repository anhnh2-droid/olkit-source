---
name: "verify-figma-design-system"
description: "Verifies all 28 Ôn Luyện Design System components against Figma specs using MCP Figma AI Bridge. Invoke when user wants to check design-code consistency or validate implementation."
---

# Verify Figma Design System

Tự động verify toàn bộ 28 components của Ôn Luyện Design System so với thiết kế Figma gốc.

## 🎯 Mục đích

So sánh implementation code (Angular + Tailwind CSS v4) với Figma Design Specs để đảm bảo:
- ✅ Design tokens (colors, typography, spacing) khớp 100%
- ✅ Component states đầy đủ (hover, active, disabled, focus)
- ✅ Responsive layouts đúng breakpoints
- ✅ Dark mode variants hoàn chỉnh
- ✅ Accessibility (WAI-ARIA) chuẩn

## 📋 Danh sách Components (28)

### Navigation (8)
1. Navbar (`3279:21067`)
2. Sidebar (`3279:34616`)
3. Bottom Nav (`208:15901`)
4. Tabs (`3283:24214`)
5. Breadcrumbs (`3284:24206`)
6. Pagination (`3284:22482`)
7. Stepper (`110:14549`)
8. Dropdown (`3282:18862`)

### Forms (8)
9. Forms & Input Groups (`3279:34618`)
10. Floating Label Input (`1149:50453`)
11. Checkbox & Radio (`1149:54696`)
12. Toggle Switch (`1149:54431`)
13. Range Slider (`1149:54339`)
14. Datepicker (`1149:51144`)
15. Timepicker (`1149:52187`)
16. Autocomplete (`1149:53107`)

### Display (12)
17. Tables (`3284:22719`, `5255:1002`)
18. List Group (`3284:24113`)
19. Tree View (`5007:22406`)
20. Charts (`3304:2282`)
21. Progress Bars (`3283:24173`)
22. Timelines (`1149:91247`)
23. Gallery (`320:17990`)
24. Carousel (`3284:23924`)
25. Jumbotron (`267:16342`)
26. Device Mockups (`702:18224`)
27. Rating (`1149:82443`)
28. Chat Bubble (`380:18014`)

## 🔧 Quy trình thực hiện

### Bước 1: Lấy Figma Specs
```typescript
// Sử dụng MCP Figma AI Bridge
run_mcp({
  server_name: "mcp_Figma_AI_Bridge",
  tool_name: "get_figma_data",
  args: {
    fileKey: "lip4g3PkcupVurtCxXCkEz",
    nodeId: "[NODE_ID]"
  }
})
```

### Bước 2: Parse Design Tokens
Trích xuất từ Figma response:
- **Colors**: `fill_*` variables → Tailwind colors
- **Typography**: `text-*/font-*` → Font classes
- **Layout**: `layout_*` (padding, gap, dimensions)
- **Border Radius**: `borderRadius` → rounded-*
- **Shadows**: `boxShadow` → shadow-*

### Bước 3: Đọc Implementation Code
```typescript
// Component code
Read: projects/olkit/src/lib/[component]/[component].component.html
Read: projects/olkit/src/lib/[component]/[component].component.ts

// Docs demo
Read: src/app/modules/docs/[component]-doc/
```

### Bước 4: So sánh & Ghi nhận
Tạo bảng comparison:

| Thuộc tính | Figma | Code | Status |
|------------|-------|------|--------|
| Color | `#2B4182` | `bg-brand-700` | ✅ / ⚠️ / ❌ |
| Padding | `10px 16px` | `px-4 py-2.5` | ✅ |
| Gap | `6px` | `gap-1.5` | ✅ |

### Bước 5: Generate Report
Output: `documents/verification/verification-report-[DATE].md`

## ⚙️ Conversion Rules

### Spacing (Figma → Tailwind v4)
```
4px  → space-1 / gap-1 / p-1
6px  → gap-1.5 / p-1.5
8px  → space-2 / gap-2 / p-2
10px → p-2.5
12px → space-3 / rounded-xl
16px → space-4 / rounded-2xl
20px → space-5
24px → space-6
```

### Colors (Figma → Tailwind)
```
#2B4182 → bg-brand-700 / text-brand-700
#FFFFFF → bg-white / text-white
#E5E7EB → border-gray-200
#F9FAFB → bg-gray-50
#101828 → text-gray-900
#4A5565 → text-gray-600
```

### Typography (Figma → Tailwind)
```
fontSize: 10px → text-2xs
fontSize: 12px → text-xs
fontSize: 14px → text-sm
fontSize: 16px → text-base
fontWeight: 500 → font-medium
fontWeight: 600 → font-semibold
fontWeight: 700 → font-bold
```

## 🚨 Error Handling

### API Errors
- **503 Service Unavailable**: Chờ 30s, retry max 3 lần
- **401 Unauthorized**: Báo cáo cần cấu hình Figma token
- **404 Not Found**: Skip component, ghi log "Node not found"

### File Errors
- Component code không tìm thấy: Ghi "Not implemented"
- Docs page thiếu: Ghi "Documentation missing"

### Comparison Strategy
```typescript
// Nếu gặp lỗi ở component X
try {
  verifyComponent(X)
} catch (error) {
  log(`❌ ${X}: ${error.message}`)
  // Tiếp tục với component tiếp theo
  continue
}
```

## 📊 Report Format

```markdown
# VERIFICATION REPORT
**Date**: YYYY-MM-DD
**Figma File**: lip4g3PkcupVurtCxXCkEz

## Executive Summary
- Total: 28 components
- ✅ Fully matched: X
- ⚠️ Minor differences: Y  
- ❌ Major issues: Z

## Navigation Group (8)

### ✅ Navbar
- Colors: ✅ Matched
- Typography: ✅ Matched
- Spacing: ⚠️ Gap 24px vs 20px
- States: ✅ All present

### ⚠️ Sidebar
- Colors: ✅ Matched
- Icon size: ❌ 20px vs 16px
- Recommendations: Increase icon to md size

[... repeat for 28 components ...]

## Action Items
1. [ ] Fix Sidebar icon size
2. [ ] Adjust Navbar gap spacing
3. [ ] Add missing Datepicker presets
```

## 🎯 Cách sử dụng

### Chạy toàn bộ (6-7 giờ)
```
Chạy skill verify-figma-design-system
```

### Chạy từng nhóm
```
Verify nhóm Navigation
Verify nhóm Forms
Verify nhóm Display
```

### Chạy từng component
```
Verify Navbar component
Verify Datepicker component
```

## ✅ Pre-requisites

- [x] Figma API key đã cấu hình trong MCP
- [x] MCP Figma AI Bridge đã test thành công
- [x] Folder `documents/verification/` đã tạo
- [x] Đã đọc tài liệu trong `documents/`

## 📝 Notes

- **Thời gian ước tính**: 6-7 giờ cho 28 components
- **Requires supervision**: Cần có mặt để retry khi gặp lỗi API
- **Output location**: `documents/verification/verification-report-YYYY-MM-DD.md`
- **Backup plan**: Nếu MCP fail nhiều lần, tạo manual checklist

## 🔗 Tham khảo

- Plan chi tiết: `documents/verification-plan.md`
- Figma Design System: `documents/hien-thi.md`, `dieu-huong.md`, `bieu-mau.md`
- Design tokens: `documents/thong-so-co-ban.md`
- Quy chuẩn code: `documents/bao-cao-va-kinh-nghiem-2026-09-07.md`

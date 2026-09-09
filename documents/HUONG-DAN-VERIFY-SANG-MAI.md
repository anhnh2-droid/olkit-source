# HƯỚNG DẪN VERIFY DESIGN SYSTEM - SÁNG MAI
**Ngày tạo**: 08/09/2026 17h15  
**Dành cho**: Khi trở lại làm việc sáng mai

---

## ✅ ĐÃ CHUẨN BỊ SẴN SÀNG

### 1. ✅ Test MCP Figma thành công
- Đã verify kết nối với Figma API
- Lấy được dữ liệu Navbar component (Node `3279:21067`)
- Response trả về đầy đủ: colors, typography, layout, dimensions

### 2. ✅ Tạo Verification Plan chi tiết
- File: `documents/verification-plan.md`
- Checklist đầy đủ 28 components
- Template so sánh rõ ràng
- Conversion rules Figma → Tailwind

### 3. ✅ Tạo Skill tự động
- Skill: `verify-figma-design-system`
- Có error handling & retry logic
- Có thể chạy toàn bộ hoặc từng phần

---

## 🚀 CÁCH CHẠY VERIFICATION (3 Options)

### **Option 1: Chạy toàn bộ (Khuyên dùng nếu có 6-7 giờ)**

Trong chat, gõ:
```
Chạy skill verify-figma-design-system
```

Hoặc:
```
Hãy verify toàn bộ 28 components của Design System so với Figma
```

**Lưu ý**: 
- Cần có mặt để retry nếu gặp lỗi 503/401/404 từ Figma API
- Thời gian ước tính: 6-7 giờ
- Sẽ tạo file report tại `documents/verification/verification-report-2026-09-08.md`

---

### **Option 2: Chạy từng nhóm (Khuyên dùng nếu có 2-3 giờ)**

Chia làm 3 phần:

**Buổi sáng (1.5h)**:
```
Verify nhóm Navigation trong Design System
```
Sẽ verify 8 components: Navbar, Sidebar, Bottom Nav, Tabs, Breadcrumbs, Pagination, Stepper, Dropdown

**Buổi chiều (2h)**:
```
Verify nhóm Forms trong Design System
```
Sẽ verify 8 components: Forms, Floating Label, Checkbox/Radio, Toggle, Slider, Datepicker, Timepicker, Autocomplete

**Tối (2.5h - nếu cần)**:
```
Verify nhóm Display trong Design System
```
Sẽ verify 12 components: Tables, List, Tree, Charts, Progress, Timeline, Gallery, Carousel, Jumbotron, Device Mockup, Rating, Chat Bubble

---

### **Option 3: Chạy từng component cụ thể (Khuyên dùng để test trước)**

Ví dụ verify một vài components quan trọng nhất:

```
Verify Navbar component so với Figma
```

```
Verify Datepicker component so với Figma
```

```
Verify Tables component so với Figma
```

**Thời gian**: ~15-20 phút/component

---

## 📋 QUY TRÌNH KHI CHẠY

### Bước 1: Khởi động
```
Chạy skill verify-figma-design-system
```

### Bước 2: AI sẽ tự động
1. Lấy Figma specs từng component qua MCP
2. Parse design tokens (colors, typography, spacing)
3. Đọc implementation code
4. So sánh từng thuộc tính
5. Ghi nhận ✅/⚠️/❌

### Bước 3: Nếu gặp lỗi
**Lỗi API (503, 401, 404)**:
- Chat sẽ hiển thị error
- Bấm nút **"Retry"** trong UI
- AI sẽ tiếp tục từ component bị dừng

**Lỗi khác**:
- AI sẽ skip component đó
- Tiếp tục với component tiếp theo
- Ghi log vào report

### Bước 4: Nhận report
Khi hoàn thành, sẽ có file:
```
documents/verification/verification-report-2026-09-08.md
```

Format report:
```markdown
# VERIFICATION REPORT

## Executive Summary
- Total: 28 components
- ✅ Fully matched: 22
- ⚠️ Minor differences: 5
- ❌ Major issues: 1

## Details
[Chi tiết từng component...]

## Action Items
1. [ ] Fix Sidebar icon size
2. [ ] Adjust Navbar spacing
...
```

---

## 🚨 XỬ LÝ TÌNH HUỐNG

### Tình huống 1: MCP Figma không hoạt động
**Triệu chứng**: Lỗi 401 Unauthorized hoặc connection timeout

**Giải pháp**:
1. Check Figma API token trong MCP config
2. Restart VS Code
3. Nếu vẫn lỗi, tạm dùng manual checklist trong `verification-plan.md`

---

### Tình huống 2: Quá nhiều lỗi 503 (Figma server busy)
**Triệu chứng**: 3-4 lần liên tiếp gặp 503

**Giải pháp**:
1. Tạm dừng 10-15 phút
2. Tiếp tục chạy từ component bị dừng:
```
Tiếp tục verify từ component [TÊN COMPONENT]
```

---

### Tình huống 3: Không có thời gian chạy hết
**Giải pháp**: Chia nhỏ thành nhiều session

**Session 1 (sáng)**:
```
Verify 8 components Navigation
```

**Session 2 (chiều)**:
```
Verify 8 components Forms
```

**Session 3 (tối - optional)**:
```
Verify 12 components Display
```

Mỗi session độc lập, có report riêng.

---

## 📊 KẾT QUẢ MONG ĐỢI

### Output Files
```
documents/verification/
├── verification-report-2026-09-08.md  (Main report)
├── navigation-group-report.md          (Nếu chạy từng nhóm)
├── forms-group-report.md
└── display-group-report.md
```

### Report Content
Mỗi component sẽ có:
- ✅ **Matched**: Colors, Typography, Spacing đúng 100%
- ⚠️ **Minor differences**: Sai lệch nhỏ (vd: 24px vs 20px)
- ❌ **Major issues**: Thiếu variant, sai màu hoàn toàn

### Action Items
Danh sách công việc cần làm để fix các vấn đề tìm thấy.

---

## 💡 TIPS & BEST PRACTICES

### Tip 1: Test trước khi chạy toàn bộ
```
Verify Navbar component so với Figma
```
Xem quy trình hoạt động như thế nào, ước tính thời gian.

### Tip 2: Chạy vào giờ Figma API ít tải
- Sáng sớm (7h-9h)
- Trưa (12h-13h)
- Tối (sau 19h)

### Tip 3: Có thể tạm dừng và tiếp tục
```
Tạm dừng verification, lưu checkpoint
```

Sau đó:
```
Tiếp tục verification từ checkpoint
```

---

## 🎯 KẾ HOẠCH ĐỀ XUẤT CHO SÁNG MAI

### 8h00 - 8h15: Setup
- Mở VS Code
- Check chat history
- Review `verification-plan.md`

### 8h15 - 8h30: Test run
```
Verify Navbar component so với Figma
```
Đảm bảo quy trình hoạt động tốt.

### 8h30 - 10h00: Verify Navigation
```
Verify nhóm Navigation trong Design System
```
8 components, ~1.5 giờ

### 10h00 - 10h15: Review report Navigation
Xem kết quả, note lại issues

### 10h15 - 12h15: Verify Forms
```
Verify nhóm Forms trong Design System  
```
8 components, ~2 giờ

### 12h15 - 13h00: Nghỉ trưa

### 13h00 - 15h30: Verify Display
```
Verify nhóm Display trong Design System
```
12 components, ~2.5 giờ

### 15h30 - 16h00: Review tổng thể & Action plan
- Đọc full report
- Tạo task list fix issues
- Prioritize công việc

---

## 📞 NẾU CẦN TRỢ GIÚP

Trong chat, hỏi:
```
Làm thế nào để [vấn đề cụ thể] khi verify?
```

Hoặc xem lại tài liệu:
- `documents/verification-plan.md` - Plan chi tiết
- `.trae/skills/verify-figma-design-system/SKILL.md` - Skill documentation
- `documents/thong-so-co-ban.md` - Design tokens reference

---

## ✅ CHECKLIST TRƯỚC KHI BẮT ĐẦU

- [ ] Đã đọc hướng dẫn này
- [ ] Đã mở VS Code và chat
- [ ] Đã kiểm tra MCP Figma hoạt động (đã test sẵn ✅)
- [ ] Đã chọn option chạy (toàn bộ / từng nhóm / từng component)
- [ ] Đã chuẩn bị thời gian (6-7h cho full, 1.5-2.5h cho từng nhóm)
- [ ] Đã sẵn sàng retry khi gặp lỗi API

---

**Chúc một ngày làm việc hiệu quả! 🚀**

Mọi thứ đã sẵn sàng. Chỉ cần gõ một câu lệnh là bắt đầu!

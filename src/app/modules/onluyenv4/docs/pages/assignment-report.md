# Báo cáo thống kê bài tập (GVBM) — `/onluyenv4/reports/assignments`

Trạng thái: ☑ nghiên cứu · ☐ đã chốt (người dùng yêu cầu dựng 10/11/2026 từ Figma,
chưa duyệt từng quyết định ở mục 5) · ☑ đã dựng G01 + popup Phổ điểm · ☑ đã đo 1440/375 ·
☐ đã merge — nhánh `honganh` (người dùng: chỉ làm ở nhánh này, KHÔNG build/deploy production,
xem trước qua Tailscale `http://vinhnm.macaw-peacock.ts.net:4200/`)

Phạm vi: **Phase 1 — Reporting** của bản bàn giao 10/11/2026. Không có AI, cảnh báo tự động,
phân nhóm học sinh; không gộp báo cáo GVCN xuyên môn hay Nhiệm vụ tự học.

## 1. Route

| URL                                                    | component                                            | vai (`canMatch`)              | trong khung? |
| ------------------------------------------------------ | ---------------------------------------------------- | ----------------------------- | ------------ |
| `/onluyenv4/reports/assignments`                       | `AssignmentReport`                                   | teacher (route cha `reports`) | có           |
| `/onluyenv4/reports/assignments/:assignmentId`         | `PlaceholderPage` — **chưa dựng** (Chi tiết bài tập) | —                             | có           |
| `/onluyenv4/reports/assignments/:assignmentId/grading` | `PlaceholderPage` — màn chấm hiện có, chưa nối       | —                             | có           |

Menu GV: **"Báo cáo, thống kê" › "Báo cáo bài tập"** (người dùng chốt 2026-11-10: tính năng thuộc
phần Báo cáo thống kê của giáo viên). Mục anh em "Báo cáo giảng dạy" chuyển sang `/reports/teaching`
(`/reports` chuyển hướng về đó) vì `ol-app-nav` sáng mục theo tiền tố URL.
Xem thử: menu tài khoản › "Xem thử với vai" › Giáo viên (vai không lưu khi tải lại trang).

Nguồn thiết kế: Figma `ke8FYL5EYYbjClVbQCwO2X` (Báo cáo thống kê GVBM), section `46:4928`:

| khung                                           | node                                                                               | trạng thái                   |
| ----------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------- |
| G01 · Báo cáo môn–lớp — Bài tập đã giao         | `552:5181`                                                                         | **đã dựng**                  |
| Popup · Phổ điểm                                | `375:2600`                                                                         | **đã dựng**                  |
| Ghi chú quy tắc — bảng Kết quả học tập học sinh | `618:1923`                                                                         | áp vào công thức             |
| Ghi chú quy tắc — phổ điểm                      | `442:27207`                                                                        | áp vào công thức             |
| Báo cáo chi tiết (chi tiết bài tập)             | `211:2670`, `253:11972`, `297:1629`                                                | chưa dựng                    |
| Gia hạn / Nhắc nhở / Xoá / Cập nhật điểm        | `160:5974`, `181:2460`, `196:1819`, `217:3308`, `259:1013`, `296:1733`, `510:4976` | chưa dựng                    |
| Mobile web MW01–MW11, popup B-MW02…MW10         | section `434:22365`, `429:5280`                                                    | chưa dựng (G01 tự co về thẻ) |

Node trong bản bàn giao (`46-4929`, `411-8573`, `441-4920`) **không còn** trong file (đo 10/11/2026).

## 2. Thư mục và file

```
features/reports/
├── reports.routes.ts                                  + assignments · assignments/:id · …/grading
└── pages/assignment-report/
    ├── assignment-report.ts|html|spec.ts              bộ lọc trên URL, KPI, xuất .xlsx
    ├── student-progress/                              bảng Kết quả học tập học sinh (sắp xếp được)
    ├── assignment-list/                               danh sách bài + tab + menu ⋯
    └── score-distribution-modal/                      popup Phổ điểm 10 cột
shared/models/assignment-report.types.ts               kiểu + SOURCE_LABELS/ICONS
shared/models/xlsx.types.ts                            kiểu của bộ ghi .xlsx
shared/utils/assignment-report-stats.ts|spec.ts        MỌI công thức (hàm thuần)
shared/utils/assignment-report-format.ts|spec.ts       chữ: ngày giờ, điểm, %, hình thức
shared/utils/assignment-report-export.ts|spec.ts       sheet "Báo cáo bài tập" mẫu v4
shared/utils/xlsx.ts|spec.ts                           ghi .xlsx (zip STORE + CRC32), không thêm thư viện
core/data/assignment-report.json                       môn, lớp, 40 tên, 10 mẫu bài
core/data/assignment-report-builder.ts|spec.ts         bộ sinh tất định theo `now`
src/assets/images/onluyenv4/reports/kpi-*.svg          3 hình minh hoạ thẻ KPI (tải từ Figma)
```

## 3. Dữ liệu mẫu — `core/data/assignment-report.json`

**Toàn bộ là MOCK** — chưa có API, chưa có phân quyền thật. Màn hiện nhãn "Dữ liệu minh hoạ",
file Excel có dòng ghi chú cùng nội dung.

- GV dạy Toán ở 10A1 · 10A2 · 11A1 và Vật lí ở 10A1 · 11A1 (bộ chọn Lớp lọc theo Môn).
- Mỗi (lớp, môn) nhận 10 mẫu bài của Figma; ngày giao / hạn là ĐỘ LỆCH so với hôm nay.
- `skipStudents` bỏ N học sinh khỏi danh sách nhận → "HS được giao" khác sĩ số.
- Bài chấm tay (PDF, DOCX) có lượt chờ chấm (`score: null`); bài tự động thì không.
- 25 % lượt nộp có lần làm trước — để kiểm "làm lại vẫn đếm 1, lấy lần gần nhất".
- Không có lần nộp nào sau hạn (ghi chú Figma: hết hạn thì không nộp được).

## 4. Bố cục

| khối                                                                                                           | nguồn      | ghi chú                                                          |
| -------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------- |
| Thẻ tiêu đề & bộ lọc: đường dẫn, tiêu đề, "Dữ liệu minh hoạ", Đổi niên khoá, Môn · Lớp · Thời gian, Xuất Excel | `552:5184` | `ol-select` × 2, `ol-date-range-picker` (mốc nhanh của homeroom) |
| 3 thẻ KPI: Bài đã giao · Tỉ lệ nộp bài · Chấm bài                                                              | `561:8056` | hình minh hoạ SVG của Figma                                      |
| Kết quả học tập học sinh                                                                                       | `561:7688` | cuộn trong khung (max-h 24rem), đầu cột dính                     |
| Danh sách bài tập + tab Tất cả / Còn hạn / Đã hết hạn / Cần chấm                                               | `552:5238` | `ol-segmented`; khối hẹp: `ol-select` + mỗi bài một thẻ          |
| Menu ⋯: Chi tiết bài tập · Phổ điểm · Chấm bài (chỉ bài chấm tay) · Gia hạn toàn lớp                           | `552:5181` | `ol-dropdown`                                                    |
| Popup Phổ điểm                                                                                                 | `375:2600` | `ol-modal` size `lg`                                             |

Ngưỡng responsive (container query): bộ lọc ngang ≥ 900px; KPI + bảng HS hai cột ≥ 1100px;
bảng bài ≥ 900px; bảng HS đủ cột (thanh màu) ≥ 560px; tab dạng nút ≥ 640px; KPI 3 cột ≥ 560px, 2 cột trang ≥ 1280px.

## 5. Quyết định đã chốt

Công thức — tất cả ở `assignment-report-stats.ts`, theo ghi chú Figma `618:1923` + `442:27207`:

- **Phạm vi** = bài của Môn + Lớp đang lọc có **hạn nộp** trong khoảng Thời gian (hai đầu đều tính).
  Nhãn ghi rõ "Thời gian (theo hạn nộp)"; file Excel ghi "Bài có hạn nộp trong kỳ".
- **Lượt giao** = cặp (bài, học sinh trong danh sách nhận). **Đã nộp** = có ≥ 1 lần nộp; làm lại vẫn đếm 1.
- **Tỉ lệ nộp / Hoàn thành** = ⌊nộp ÷ giao × 100⌋ — **cắt phần lẻ** như ghi chú Figma
  (341/400 = 85,25 % → 85 %). Gộp nhiều bài = tổng tử ÷ tổng mẫu. Mẫu số 0 → "—".
- **Điểm**: lần nộp **gần nhất**; lần đó chờ chấm thì loại, KHÔNG lấy điểm lần trước. Chưa nộp /
  chờ chấm không thành 0; 0 điểm đã chấm vẫn tính. Quy thang 10. 1 chữ số thập phân, dấu phẩy.
- **Điểm TB học sinh** = TB cộng theo BÀI các bài đã có điểm. **Điểm TB bài** = TB các học sinh có điểm.
- **Phổ điểm**: 10 cột `[i, i+1)`, cột 9–10 gồm điểm 10; tổng tần số = số học sinh có điểm.
- **Chấm bài (KPI)** = lượt nộp của bài chấm tay đang chờ chấm; "đã chấm tự động" = lượt nộp của bài tự động.
- **Màu Hoàn thành**: < 50 % đỏ · 50–79 % vàng · ≥ 80 % xanh (ghi chú Figma). Luôn kèm số %, không chỉ màu.
- **Mặc định**: môn đầu, lớp đầu của môn, Thời gian = 30 ngày trước → 14 ngày sau (GIẢ ĐỊNH của bản mẫu;
  bản bàn giao đề xuất học kỳ hiện tại — chưa chốt).
- **URL giữ trạng thái**: `?subject&class&from&to&tab`; mở chi tiết mang nguyên query.
- **Excel mẫu v4**: 10 cột STT · Tên bài · Nguồn bài · Hình thức / thời lượng · Ngày giao · Hạn nộp ·
  Trạng thái hạn nộp · HS được giao · Đã nộp · Chưa làm. KHÔNG có 5 cột đã bỏ ngày 09/11. Xuất đúng các
  dòng đang hiện (cùng tab). Đầu sheet ghi ngữ cảnh lọc + thời điểm xuất; ngày có NĂM (khác mẫu v4 chỉ dd/mm).
- **Chỉnh theo Figma + UI UX Pro Max (2026-11-10):** ô Thời gian là MỘT ô "dd/mm/yyyy – dd/mm/yyyy ⌄"
  như Figma `552:5196` — bấm mở `ol-date-range-picker` `inline` trong `ol-dropdown` (bỏ khung của dropdown
  để không thành hai lớp viền); chọn mốc nhanh là lọc ngay. Bỏ đường dẫn trong thẻ tiêu đề (header app đã có).
  Nhãn mock thành dòng ghi chú nhỏ. Khối Kết quả học tập cao bằng cột KPI (Figma `561:6966`), bảng cuộn
  trong khối khi ≥ 1100px. Nút ⋯ cỡ `sm`, tooltip "Tác vụ" (tên dài đè lên menu). Popup Phổ điểm ẩn chân
  "Đóng" mặc định của `ol-modal` (Figma không có).
- **Bố cục KPI + bảng HS (người dùng 2026-11-10):** bảng HS hiện ~6 em (khung 286px, phần còn lại cuộn);
  ba thẻ KPI cùng một khuôn gọn (chữ trái, hình phải, ~100px) — thẻ Chấm bài không còn chiếm cả hàng 220px.
  Khối ≥ 1280px (menu trái thu gọn): 2 cột như Figma, 3 thẻ xếp dọc cao bằng bảng (đo 350/350px).
  Hẹp hơn (menu trái mở, khối 1106px ở màn 1440): 3 thẻ một hàng, bảng trải hết bề ngang. < 560px: xếp dọc.
- Đã thử thẻ kiểu Minimalist & Clean gradient xanh (2026-11-10) — người dùng bảo quay lại bản thẻ gọn có hình minh hoạ (2026-11-11).
- **Chỉnh theo Figma (2026-11-11):** icon nguồn bài đúng Figma (file-pdf · file-word · camera-photo · book ·
  book-open, chép SVG vì olkit-icons chưa có) và đầu bảng HS theo `561:7691` (16px đậm, cột thường
  `fg-disabled`, cột sắp xếp `body-subtle` + mũi tên `561:7698`), đăng ký trong
  `shared/models/assignment-report.icons.ts` cùng 12 icon Solar của màn (không đăng ký thì tải nguyên bộ Solar
  12 MB — đo lại: 0 request `solar-json`). Bỏ thanh cuộn ngang bảng HS; bỏ dòng "Dữ liệu minh hoạ" và
  "(theo hạn nộp)" trên màn (nhãn trợ năng của ô Thời gian vẫn ghi "theo hạn nộp"; file Excel vẫn ghi chú mock).
- `.xlsx` tự ghi (zip STORE) thay vì thêm thư viện — luật module không thêm runtime package.

## 6. Còn nợ

- Mâu thuẫn chưa chốt: Figma gọi tỉ lệ nộp là "Hoàn thành" và cắt phần lẻ; bản bàn giao muốn "Hoàn thành"
  có định nghĩa riêng và chỉ làm tròn kết quả cuối. Đang làm theo Figma.
- Màu đỏ/vàng/xanh theo ngưỡng có thể bị coi là "cảnh báo" của Phase 2 — cần người dùng xác nhận giữ.
- Chi tiết bài tập, Gia hạn (hiện chỉ báo "chưa có trong bản mẫu"), Nhắc nhở, Xoá, Cập nhật điểm: chưa dựng.
- Bộ màn Mobile web MW01–MW11 riêng của Figma chưa dựng; G01 hiện tự co (thẻ + ô chọn).
- "Đổi niên khoá" chỉ dẫn sang `/onluyenv4/change-school-year` (trang chờ), chưa lọc theo niên khoá.
- Chưa có e2e riêng cho route này.
- Ẩn chân "Đóng" của `ol-modal` bằng `[&_[footer-frame]]:hidden` từ ngoài — olkit nên có input tắt chân.
- Nút "Hủy" trong lịch inline chưa đóng menu (không có output hủy); bấm ra ngoài để đóng.
- API thống kê / xuất / quyền xem theo lớp–môn: chưa có, cần backend.

## 7. Test

- `assignment-report-stats.spec.ts` (12): ⌊⌋, làm lại đếm 1, chờ chấm không thay bằng lần trước,
  0 điểm vẫn tính, điểm biên, quy thang, ví dụ bàn giao (7 nộp / 2 chờ / 3 chưa), tổng tử/tổng mẫu,
  lọc theo hạn nộp, tab, sắp "—" cuối, nhãn thời gian còn lại. Đã thử đổi `Math.floor` → `Math.round`: test đỏ.
- `assignment-report-export.spec.ts`, `xlsx.spec.ts`, `assignment-report-format.spec.ts`,
  `assignment-report-builder.spec.ts`, spec 4 component.
- Đo Playwright 10/11/2026: 1440px và 375px tràn ngang 0, console 0 lỗi; mở ⋯ → Phổ điểm; xuất file
  `Bao_cao_bai_tap_Toan_10A1_…xlsx` mở được (zip hợp lệ), dòng tổng 398 / 330 / 68 khớp KPI 82 %.

## 8. Luật khi sửa trang này

- Công thức chỉ sửa trong `assignment-report-stats.ts`, kèm test; màn, KPI và Excel cùng gọi hàm đó.
- Không thêm lại 5 cột đã bỏ vào file Excel.
- Không thêm AI, cảnh báo, phân nhóm (Phase 2/3). Không gộp số liệu GVCN hay Nhiệm vụ tự học.
- Không báo "đã gia hạn / đã nhắc / đã xuất" khi thao tác chưa thật sự làm.
- Chỉ làm trên nhánh `honganh`; không build/deploy production.

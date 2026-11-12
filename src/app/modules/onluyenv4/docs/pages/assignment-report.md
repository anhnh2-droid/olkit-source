# Báo cáo thống kê bài tập (GVBM) — `/onluyenv4/reports/assignments`

Trạng thái: ☑ nghiên cứu · ☐ đã chốt (người dùng yêu cầu dựng 10/11/2026 từ Figma,
chưa duyệt từng quyết định ở mục 5) · ☑ đã dựng G01 + popup Phổ điểm · ☑ đã đo 1440/375 ·
☐ đã merge — nhánh `honganh` (người dùng: chỉ làm ở nhánh này, KHÔNG build/deploy production,
xem trước qua Tailscale `http://vinhnm.macaw-peacock.ts.net:4200/`)

Phạm vi: **Phase 1 — Reporting** của bản bàn giao 10/11/2026. Không có AI, cảnh báo tự động,
phân nhóm học sinh; không gộp báo cáo GVCN xuyên môn hay Nhiệm vụ tự học.

## 1. Route

| URL                                                    | component                                      | vai (`canMatch`)              | trong khung? |
| ------------------------------------------------------ | ---------------------------------------------- | ----------------------------- | ------------ |
| `/onluyenv4/reports/assignments`                       | `AssignmentReport`                             | teacher (route cha `reports`) | có           |
| `/onluyenv4/reports/assignments/:assignmentId`         | `AssignmentDetail` (Chi tiết bài tập)          | teacher (route cha `reports`) | có           |
| `/onluyenv4/reports/assignments/:assignmentId/grading` | `PlaceholderPage` — màn chấm hiện có, chưa nối | —                             | có           |

Menu GV: **"Báo cáo, thống kê" › "Báo cáo bài tập"** (người dùng chốt 2026-11-10: tính năng thuộc
phần Báo cáo thống kê của giáo viên). Mục anh em "Báo cáo giảng dạy" chuyển sang `/reports/teaching`
(`/reports` chuyển hướng về đó) vì `ol-app-nav` sáng mục theo tiền tố URL.
Xem thử: menu tài khoản › "Xem thử với vai" › Giáo viên (vai không lưu khi tải lại trang).

Nguồn thiết kế: Figma `ke8FYL5EYYbjClVbQCwO2X` (Báo cáo thống kê GVBM), section `46:4928`:

| khung                                           | node                                                                   | trạng thái                   |
| ----------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------- |
| G01 · Báo cáo môn–lớp — Bài tập đã giao         | `552:5181`, bố cục mới `552:5183`                                      | **đã dựng**                  |
| Popup · Phổ điểm                                | `375:2600`                                                             | **đã dựng**                  |
| Ghi chú quy tắc — bảng Kết quả học tập học sinh | `618:1923`                                                             | áp vào công thức             |
| Ghi chú quy tắc — phổ điểm                      | `442:27207`                                                            | áp vào công thức             |
| Báo cáo chi tiết (chi tiết bài tập)             | `211:2670` (đã dựng), `253:11972`, `297:1629`                          | **đã dựng** `211:2670`       |
| Popup · Gia hạn bài tập toàn lớp                | `160:5974`                                                             | **đã dựng** (cả hai màn)     |
| Nhắc nhở / Xoá / Cập nhật điểm / Gia hạn HS     | `181:2460`, `196:1819`, `217:3308`, `259:1013`, `296:1733`, `510:4976` | chưa dựng                    |
| Mobile web MW01–MW11, popup B-MW02…MW10         | section `434:22365`, `429:5280`                                        | chưa dựng (G01 tự co về thẻ) |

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
├── pages/assignment-detail/                           Chi tiết bài tập (Figma 211:2670)
│   ├── assignment-detail.ts|html|spec.ts              thông tin bài, nút quay lại giữ query, xuất .xlsx
│   ├── detail-student-table/                          danh sách HS: tìm, lọc trạng thái, 10 em/trang
│   └── detail-charts/                                 tỉ lệ đúng theo HS · tỉ lệ nộp · đúng sai theo câu
└── components/extend-deadline-modal/                  popup Gia hạn toàn lớp (160:5974), dùng ở 2 màn
core/services/deadline-extension.store.ts|spec.ts      các lần gia hạn trong phiên (chung 2 màn, chưa API)
shared/utils/deadline-extension.ts|spec.ts             ghép ngày-giờ, kiểm hạn mới, áp gia hạn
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
- **Bố cục mới `552:5183`** (người dùng 2026-11-11 "vẽ lại màn này theo file"): xếp dọc — thẻ tiêu đề & bộ
  lọc → 3 thẻ KPI `758:6364` (Bài đã giao · Cần chấm · vòng Tỉ lệ nộp bài, tỉ lệ 340 : 340 : 598; người dùng
  chốt: ba thẻ LUÔN một hàng từ khối ≥ 640px, mỗi thẻ là `@container` tự thu chữ/hình, < 640px mới xếp dọc;
  dòng xám "Theo dõi tiến độ nộp bài của học sinh" đặt dưới nhãn bên trái thay vì góc phải dưới; vòng tròn dùng
  đúng màu Figma #F6EEFF · #B6C0F5 → #8298E7 theo yêu cầu người dùng; cụm nội dung căn giữa thẻ như Figma) → Danh sách bài tập → Kết quả học tập học sinh (`758:6410`). Danh sách
  bài **8 bài mỗi trang** + chân bảng `552:5548` ("Hiển thị a–b trên n bài tập" + `ol-pagination`). Hình mũ tốt
  nghiệp ghép từ 3 mảnh SVG của `758:6387` (bản xuất cả node dính nền trang); hình Bài đã giao lấy bản 60×60
  `758:6373`; bỏ `kpi-submit-rate.svg` (vòng tròn vẽ bằng SVG theo số liệu). Chữ thẻ theo đúng Figma (người dùng 2026-11-11 "kiểm tra lại nội dung text"): cả hai
  thẻ ghi "x bài chấm tự động", dòng xám "x hết hạn - y còn hạn" màu `fg-disabled`; bỏ chữ "Số" lạc.
- **Chi tiết bài tập** (Figma `211:2670`, người dùng 2026-11-11): mở từ ⋯ › "Chi tiết bài tập". Bỏ "Trợ lý AI"
  (Phase 1). Đường TB tỉ lệ đúng chỉ tính bài ĐÃ NỘP (Figma 13 % tính chưa nộp là 0 — trái luật). Thêm trạng
  thái "Chờ chấm". Bài nộp tệp (PDF/DOCX) không có dữ liệu câu → biểu đồ theo câu hiện trạng thái trống.
  Lớp > 12 em thì ẩn tên dưới cột (đo: 40 em chồng chữ). Nhắc HS, Gia hạn cho HS chưa làm, Cập nhật điểm,
  Xem câu hỏi, Làm thử, Xoá, Xem bài làm: chỉ báo "chưa có trong bản mẫu".
- **Popup theo Figma (2026-11-11):** `ol-modal` của olkit vẽ đầu hộp 20px đậm, lề 12px, không kẻ — mọi popup của
  màn ghi đè từ ngoài (`[&_ol-modal-header_…]`) cho đúng Figma: tiêu đề 18px medium, đường kẻ dưới, lề 24px.
  Rộng: các popup luồng gia hạn và Nhắc nhở 560px · Phổ điểm 640px. "Ngày kết thúc" của Gia hạn toàn lớp tách ô ngày + ô giờ 140px
  (Figma vẽ một ô; người dùng chốt tách 2026-11-11). Sau khi lưu: popup "Gia hạn thành công" (`217:3308`) trượt từ dưới lên
  (`starting:` 400ms, tắt khi giảm chuyển động) với tin nhắn soạn sẵn + "Sao chép tin nhắn" (link bài GIẢ ĐỊNH).
- **Gia hạn cho học sinh quá hạn** (`181:2460`): mở từ "Gia hạn cho HS chưa làm"; danh sách các em chưa làm, chọn
  sẵn tất cả; ngày giao chỉ xem; hạn mới phải sau hiện tại, phải chọn ≥ 1 em; lưu `saveStudents` (chưa API). Xác nhận xong mở popup
  "Gia hạn thành công" kiểu gia hạn riêng (`259:1013`: Tên bài · Lớp – Môn · Hạn nộp mới · Link · danh sách em
  đánh số). Lịch chọn ngày tắt hàng "Xóa / Hôm nay" để không sinh thanh cuộn (màn ≥ ~680px cao; thấp hơn thì
  `ol-datepicker` vẫn cuộn vì olkit giới hạn chiều cao theo khoảng trống — nợ olkit).
- **Nhắc nhở làm bài** (`196:1819`): nút "Nhắc HS chưa làm" mở popup tin nhắn soạn sẵn (Tên bài · Lớp – Môn · Ngày
  giao · Hạn nộp · Thời gian làm bài · Link · danh sách em CHƯA làm) + "Sao chép tin nhắn"; cả lớp đã làm thì chỉ báo.
- **Thanh công cụ bảng học sinh** (`257:2503`): tìm 256px · "Sắp xếp DS theo CSDL" (mặc định xếp theo tên gọi kiểu
  Việt, bấm thì giữ thứ tự gốc — GIẢ ĐỊNH ý nút) · "Xem tất cả ▾" lọc trạng thái · "Gia hạn HS chưa làm" · Xuất Excel
  chỉ icon. Chân phân trang đệm dọc 12px.
- **Phổ điểm** (`375:2600` bản mới): biểu đồ cột có trục — Y "Số lượng học sinh" tối thiểu 0–10 (đông hơn thì làm
  tròn lên bội 5, chia 5 nấc), X "Điểm"; cột #7C93E5 bo trên 2px, số trên đầu cột, khoảng 0 em ghi "0" xám.
- **Mọi popup luồng gia hạn rộng 560px** (2 form + 2 popup thành công) để chuyển khung không nhảy độ rộng.
- **Nút "Xem bài làm"** (`769:7619`): nút trơn chữ 12px #6155F5 + mũi tên.
- **Thẻ KPI `769:6548`** (thay `758:6364`): chữ "10 Bài tập / Tổng hợp bài GV đã giao / khoảng thời gian", "10 Bài cần
  chấm", vòng % chạy số trong 1 giây (ease-out, theo `performance.now()`). Chữ trong thẻ thẳng hàng mép trái với
  tiêu đề "Danh sách bài tập" (lề 20px + viền trong suốt 1px).
- **Gia hạn toàn lớp** (Figma `160:5974`, người dùng 2026-11-11: "cả màn ngoài lẫn màn trong"): một component
  dùng chung. Khác Figma: Ngày kết thúc tách ô ngày + ô giờ (olkit chưa có ô ngày-giờ gộp); nút ghi "Gia hạn"
  thay "Giao bài" (nhãn chép từ màn giao bài); ngày dạng `25/10/2026, 07:00` như cả module. "Xem kết quả":
  Figma chỉ vẽ "Có (sau khi làm xong)", hai lựa chọn "Có (sau khi hết hạn)" / "Không" là GIẢ ĐỊNH. Luật hạn
  mới: sau thời điểm hiện tại và không sớm hơn hạn đang có (giữ nguyên hạn vẫn lưu được nếu chỉ đổi Xem kết
  quả / Làm lại). Nút khoá tới khi có thay đổi hợp lệ. Lưu vào `DeadlineExtensionStore` (bộ nhớ, tải lại là
  mất) → danh sách G01 và màn chi tiết đọc hạn mới ngay; bài dời hạn ra ngoài khoảng Thời gian thì rời danh sách.

## 6. Còn nợ

- Mâu thuẫn chưa chốt: Figma gọi tỉ lệ nộp là "Hoàn thành" và cắt phần lẻ; bản bàn giao muốn "Hoàn thành"
  có định nghĩa riêng và chỉ làm tròn kết quả cuối. Đang làm theo Figma.
- Màu đỏ/vàng/xanh theo ngưỡng có thể bị coi là "cảnh báo" của Phase 2 — cần người dùng xác nhận giữ.
- Nhắc nhở, Gia hạn cho HS chưa làm, Xoá, Cập nhật điểm, Xem bài làm: chưa dựng. Gia hạn chưa gọi API.
- Màu Figma chưa có token olkit, đang ghi hex: vòng Tỉ lệ nộp bài (#F6EEFF, #B6C0F5, #8298E7), cột Phổ điểm
  (#C7D2F0), chữ nút "Xem bài làm" (#6155F5).
- `ol-modal` chưa khớp Figma (đầu hộp, lề) — đang ghi đè từ ngoài; nên sửa ở olkit.
- `ol-datepicker` chưa có chọn giờ — popup Gia hạn ghép `ol-datepicker` + `ol-timepicker`.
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

- Chi tiết bài tập + Gia hạn (11/11/2026): spec `assignment-detail` (4), `detail-student-table` (4),
  `detail-charts` (4), `extend-deadline-modal` (4), `deadline-extension` (5), store (1). Phần báo cáo chạy
  riêng 104/104. Playwright: mở popup từ ⋯ của G01 và từ nút ở màn chi tiết; gạt Làm lại → nút mở; lưu
  → nhãn "Làm lại được" đổi theo, có toast; 375px tràn 0; console 0 lỗi; 0 request bộ Solar đầy đủ.

## 8. Luật khi sửa trang này

- Công thức chỉ sửa trong `assignment-report-stats.ts`, kèm test; màn, KPI và Excel cùng gọi hàm đó.
- Không thêm lại 5 cột đã bỏ vào file Excel.
- Không thêm AI, cảnh báo, phân nhóm (Phase 2/3). Không gộp số liệu GVCN hay Nhiệm vụ tự học.
- Không báo "đã gia hạn / đã nhắc / đã xuất" khi thao tác chưa thật sự làm.
- Chỉ làm trên nhánh `honganh`; không build/deploy production.

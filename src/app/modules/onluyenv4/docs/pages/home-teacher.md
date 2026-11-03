# Trang chủ giáo viên — `/onluyenv4/home-teachers`

Trạng thái: ☐ nghiên cứu · ☑ đã chốt (người dùng duyệt ngày 2026-11-03) · ☑ đã dựng ·
☐ đã đo responsive · ☐ đã merge — nhánh `future/onluyenv4/home-teachers`

> Mục 1–4 đã duyệt 2026-11-03; mục 5–8 điền sau khi dựng (2026-11-03).
> Đo responsive thật và verify trình duyệt thật thuộc về QE, chưa làm.

## 1. Route

| URL                        | component                                                                                | vai (`canMatch`) | trong khung? |
| -------------------------- | ---------------------------------------------------------------------------------------- | ---------------- | ------------ |
| `/onluyenv4/home-teachers` | `HomeTeacher` (`app-home-teacher`)                                                       | teacher          | có           |
| `/onluyenv4`               | `Home` (`features/home/pages/home/home.ts`) — chuyển sang `home-<vai>s` của vai hiện tại | cả 3 vai         | có           |

Route nằm ở `features/home/home.routes.ts` (`HOME_ROUTES`): đổi dòng
teacher hiện là `PlaceholderPage` sang `loadComponent` trỏ tới
`HomeTeacher`, giữ `canMatch: [roleGuard(['teacher'])]`.
`id` menu `home-teachers` trong `menu-teacher.ts` đã trỏ đúng URL này,
không cần sửa menu.

Nguồn thiết kế: artifact Claude “Giáo viên 4.0”, trang “Trang chủ
Giáo viên” (bản desktop, không có bản mobile) + bản cũ loop-web
(`src/app/home/home-school-teacher-v3`, route `/home-teacher` của
loop-web) dùng làm tham khảo chức năng, KHÔNG copy code cũ.
Tài khoản mẫu giáo viên trong onluyenv4: lấy tên từ
`AuthService.displayName()` — không ghim tên trong artboard
(artboard ghi tên không khớp nhau giữa lời chào và avatar).

## 2. Thư mục và file

```
features/home/
├── home.routes.ts                          HOME_ROUTES: '' → home-<vai>s theo vai
└── pages/
    ├── home/home.ts|html|spec.ts           màn cha, chỉ <router-outlet> (đã có)
    └── home-teacher/
        ├── home-teacher.ts|html|spec.ts    chỉ LẮP RÁP + chuyển dữ liệu
        │                    mỗi mảnh: .ts · .html · .spec.ts (+ .css khi cần ::before/@keyframes)
        ├── teacher-greeting/               lời chào + pill ngày/tuần học
        ├── teacher-banner/                 carousel 2 slide
        ├── teacher-tabs/                   hàng tab + nội dung theo tab
        ├── resource-grid/                  lưới loại học liệu (tab mặc định)
        ├── ai-tool-groups/                 nhóm công cụ trợ lý AI
        ├── class-activities/               hàng hoạt động lớp
        └── assignment-column/              cột bài tập-nhiệm vụ (tạo mới + thẻ bài tập)
shared/models/home-teacher.types.ts          kiểu: BannerSlide · ResourceCategory · AiToolGroup · ClassActivity · AssignmentCreation · TeacherAssignment
core/data/home-teacher.json · home-teacher-data.ts   đọc JSON mẫu, đổi độ lệch ngày → ngày thật
```

Tên file = tên thư mục, không hậu tố `.component`; class PascalCase
không đuôi `Component`; selector `app-<tên>`; OnPush; không template
inline. Trang chỉ lắp ráp, bố cục chi tiết nằm trong từng mảnh
(theo mẫu `home-student`).

## 3. Dữ liệu mẫu — `core/data/home-teacher.json`

Dữ liệu đồng bộ, không trạng thái tải/lỗi mạng, chỉ trạng thái rỗng.
Thời gian ghi độ lệch (ngày lệch so với hôm nay), không ghim ngày
cố định — bản mẫu artboard ghi ngày cố định, khi code phải đổi
sang độ lệch. Component không import JSON trực tiếp, đi qua
`home-teacher-data.ts`.

| khoá                    | nội dung                                                                                                               | ghi chú                                                                                                                                 |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `bannerSlides[]`        | 2 slide: tag, tiêu đề, mô tả, nhãn CTA, đích CTA                                                                       | đích CTA xem mục 4c, còn là câu hỏi mở                                                                                                  |
| `resourceCategories[]`  | 9 loại học liệu: id, tiêu đề, số lượng, tone                                                                           | số lượng mẫu lấy từ artboard (xem dưới); đơn vị theo từng loại là câu hỏi mở                                                            |
| `aiToolGroups[]`        | 3 nhóm công cụ: soạn bài, kiểm tra-đánh giá, báo cáo-quản lí lớp; mỗi nhóm có danh sách công cụ (tiêu đề + mô tả ngắn) | tên công cụ lấy theo artboard; đích của từng công cụ chưa có trong artboard — để route chờ hoặc toast, cần user quyết                   |
| `classActivities[]`     | 4 hoạt động lớp: tiêu đề + mô tả ngắn                                                                                  | —                                                                                                                                       |
| `assignmentCreations[]` | 4 hàng tạo mới: nhãn + nguồn (ngân hàng đề, ngân hàng câu hỏi, PDF, DOCX)                                              | nút `+` mở màn tạo tương ứng — các màn tạo chưa có, đích là câu hỏi mở                                                                  |
| `assignments[]`         | 4 bài tập: lớp-môn, tên bài, hạn (độ lệch ngày), tỉ lệ đã nộp %, trạng thái (`open` / `overdue`)                       | mẫu artboard: tỉ lệ 40 / 10 / 25 / 82 %; 1 bài quá hạn vẫn hiện nút nhắc nhở trong artboard — hành vi quá hạn là câu hỏi mở, xem mục 4c |

Số lượng mẫu cho lưới học liệu (theo artboard, chỉ là số mẫu):
412, 286, 348, 174, 92, 68, 46, 58, 132 cho 9 loại theo thứ tự
hiển thị trong artboard.

Tên hiển thị lấy từ `AuthService.displayName()`. Ngày/tuần học
trong pill tính từ ngày hiện tại (thứ, ngày/tháng, tuần học và
học kì lấy theo niên khoá hiện tại nếu có, nếu không chỉ hiện
thứ + ngày) — không ghim chuỗi ngày của artboard.

Tham khảo loop-web v3 (chỉ lấy ý, không copy code): trang cũ có
3 chỉ số lớp (sĩ số, bài tập đã giao, tỉ lệ nộp bài), tab tin
tức/thông báo, chi tiết bài tập theo lớp, biểu đồ và bảng học sinh.
Các khối này KHÔNG có trong artboard và KHÔNG thuộc phạm vi v1
trừ khi user quyết thêm — ghi ở mục 6 sau khi chốt.

## 4. Bố cục

Trang chạy trong `MainLayout` đã có sidebar, navbar đáy mobile và
header (ô tìm kiếm). Trang KHÔNG dựng lại rail điều hướng của
artboard. Thứ tự khối trong cột nội dung, từ trên xuống:

1. Lời chào + pill ngày/tuần học (góc phải).
2. Banner carousel 2 slide.
3. Hàng tab (4 tab) + nội dung theo tab.
4. Cột bài tập-nhiệm vụ: trên desktop đặt bên phải cột chính
   (2 cột: chính rộng hơn, phải hẹp hơn); trên mobile xếp dưới
   cột chính. Xem bảng responsive 4b.

### 4a. Khối → component olkit

Mọi phần tử giao diện phải có một dòng. Cột cuối để trống nếu
olkit có đủ.

| khối            | phần tử                                                                     | component olkit                         | olkit thiếu gì (→ báo người dùng)  |
| --------------- | --------------------------------------------------------------------------- | --------------------------------------- | ---------------------------------- |
| Lời chào        | tiêu đề chào, pill ngày/tuần                                                | text token + `ol-badge` cho pill        |                                    |
| Banner          | carousel 2 slide, nút CTA, chấm phân trang                                  | `ol-carousel` + `ol-button`             |                                    |
| Tab             | 4 tab, gạch dưới tab đang chọn                                              | `ol-tabs` + `ol-tab-item`               |                                    |
| Lưới học liệu   | thẻ loại học liệu: panel màu, tiêu đề, số lượng, “Xem ngay”                 | `ol-card` + `ol-button`                 | panel pastel: ánh xạ token, xem 4c |
| Nhóm công cụ AI | thẻ công cụ: tiêu đề + mô tả                                                | `ol-card`                               |                                    |
| Hoạt động lớp   | thẻ hoạt động: tiêu đề + mô tả                                              | `ol-card`                               |                                    |
| Cột bài tập     | hàng tạo mới + nút `+`                                                      | `ol-button` (icon, có `aria-label`)     |                                    |
| Cột bài tập     | thẻ bài tập: lớp-môn, tên bài, hạn, tỉ lệ %, thanh tiến trình, nút nhắc nhở | `ol-card` + `ol-progress` + `ol-button` |                                    |
| Cột bài tập     | liên kết “Tất cả”, nút “Xem thêm”                                           | `ol-button` dạng link                   |                                    |
| Trạng thái rỗng | lưới/thẻ/cột không có dữ liệu                                               | `ol-empty` hoặc `app-page-state`        |                                    |
| Khung xương     | (không dùng — dữ liệu đồng bộ, không trạng thái tải)                        | —                                       |                                    |

### 4b. Responsive

| khối            | 375px (điện thoại)                    | 768px (tablet, có menu trái)                   | 1024px                                                             | 1440px                            |
| --------------- | ------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------ | --------------------------------- |
| Tổng thể        | 1 cột, cột bài tập xếp dưới cột chính | 1 cột (cột nội dung hẹp), cột bài tập xếp dưới | 1 cột, cột bài tập xếp dưới (khối còn 706px, dưới ngưỡng @[900px]) | 2 cột: chính + phải               |
| Lưới học liệu   | 1 cột                                 | 1–2 cột theo bề ngang khối                     | 2–3 cột theo bề ngang khối                                         | 3 cột                             |
| Nhóm công cụ AI | 1 cột mỗi nhóm, nhóm xếp dọc          | 2 cột                                          | 2–3 cột                                                            | 3 cột mỗi nhóm theo bề ngang khối |
| Hoạt động lớp   | 1 cột                                 | 2 cột                                          | 2–4 cột                                                            | 4 cột một hàng                    |
| Banner          | chữ trên, minh hoạ thu gọn/dưới       | chữ trên, minh hoạ thu gọn                     | 2 cột chữ + minh hoạ                                               | 2 cột chữ + minh hoạ              |

Chú thích: 2 cột đã đo được ở mốc 1280 và 1440 (QE đo tràn ngang 0 ở cả hai mốc);
ở 1024 vẫn 1 cột vì bề ngang khối còn 706px, dưới ngưỡng @[900px].

Ngưỡng dùng: `@container` / `lg:` — ghi rõ từng khối khi code,
không dùng `sm:`/`md:` của cửa sổ (ở 768px cột nội dung hẹp đi
vì menu trái hiện). Artboard chỉ có bản desktop nên bảng mobile
trên là thiết kế mới theo `structure.md` mục 10, chưa phải sao
chép artboard.

### 4c. Trạng thái rỗng và câu hỏi mở (cần user quyết trước khi code)

| vùng            | khi nào rỗng          | hiện gì                             |
| --------------- | --------------------- | ----------------------------------- |
| Lưới học liệu   | không có loại nào     | `ol-empty`                          |
| Nhóm công cụ AI | nhóm không có công cụ | ẩn nhóm đó                          |
| Hoạt động lớp   | không có hoạt động    | `ol-empty`                          |
| Cột bài tập     | không có bài tập      | `ol-empty`, vẫn hiện 4 hàng tạo mới |
| Banner          | không có slide        | ẩn banner                           |

Câu hỏi mở, chưa chốt trong bản spec này:

1. Nội dung tab thứ hai: trong bản xem thử artboard, tab này hiện
   cùng lưới với tab đầu. Giữ nguyên (2 tab cùng nội dung), gộp
   tab, hay định nghĩa nội dung riêng?
2. Đơn vị số lượng lưới học liệu: artboard dùng chung một đơn vị
   cho mọi loại. Sửa đơn vị theo từng loại hay giữ nguyên?
3. Bài tập quá hạn: artboard vẫn hiện nút nhắc nhở và thanh tiến
   trình. Quá hạn thì ẩn nút nhắc nhở, đổi màu thanh, hay giữ
   nguyên như artboard?
4. Đích CTA banner, “Xem ngay” từng loại học liệu, từng công cụ AI,
   từng hoạt động lớp, hàng tạo mới, “Tất cả”/“Xem thêm”: artboard
   không ghi đích. Ánh xạ tạm sang route đã có trong menu giáo
   viên (nhiều route vẫn là Placeholder) hay để nút ở trạng thái
   chờ (toast “chưa có”)?
5. Panel pastel của thẻ học liệu: ánh xạ sang token ngữ nghĩa nào
   của olkit? (Tiền lệ trang học sinh ghim hex có lý do, nhưng
   guard cấm màu thô — cần quyết ánh xạ trước khi code.)
6. Có đưa khối của loop-web v3 (tin tức/thông báo, biểu đồ lớp,
   bảng học sinh, 3 chỉ số lớp) vào v1 không, hay để đợt sau?
7. Header trang giáo viên có giữ ô tìm kiếm theo ID như trang học
   sinh không? (Route home hiện có `data: { header: { search: true } }`
   ở nhánh chung.)

## 5. Quyết định đã chốt

Mặc định user duyệt ngày 2026-11-03, áp dụng đúng:

- (a) Tab thứ hai (“Bài giảng số”) giữ cùng lưới với tab đầu cho v1, ghi nợ ở mục 6.
- (b) Đơn vị số lượng sửa theo từng loại học liệu (bài giảng, video, tài liệu, hình ảnh, link, bản ghi âm, bản nhúng, flipbook, đề thi) — không dùng chung một từ cho mọi loại như artboard.
- (c) Bài quá hạn ẩn nút nhắc nhở, giữ thanh tiến trình, hiện trạng thái quá hạn.
- (d) Nút chưa có đích thật thì đi tới route gần nhất đã có; các đích còn lại ghi nợ ở mục 6.
- (e) Panel pastel của artboard ánh xạ sang nền soft của token olkit (`bg-brand-softer`, `bg-brand-soft`, `bg-success-soft`, `bg-warning-soft`, `bg-danger-soft`) — không màu hex thô.
- (f) Khối tin tức/biểu đồ/bảng học sinh của loop-web v3 KHÔNG đưa vào v1.
- (g) Header giữ nguyên ô tìm kiếm của khung; trang chỉ dựng phần nội dung trong `MainLayout`, không dựng lại rail điều hướng của artboard.

Quyết định kỹ thuật lúc dựng (2026-11-03):

- JSON chỉ chứa nội dung, không chứa route (theo tiền lệ trang học sinh: bản đồ tính năng cố định là mã). Trang `HomeTeacher` chuyển dữ liệu thô thành view model có gắn route (`HomeTeacherRouteMap` trong `home-teacher.ts`) rồi chuyển cho mảnh vẽ; mảnh con chỉ phát sự kiện chọn, điều hướng ở trang.
- Đích theo mặc định (d): banner slide 1 → `/onluyenv4/material-builder`, slide 2 → `/onluyenv4/assessments`; lưới học liệu → `material-builder` (trừ Nhúng AR/VR → `laboratory`, Đề thi → `assessments`); nhóm AI soạn bài → `material-builder`, kiểm tra-đánh giá → `assessments`, báo cáo-quản lí lớp → `/onluyenv4/reports` (màn thật); hoạt động lớp → `/onluyenv4/homeroom` (màn thật); hàng tạo mới Ngân hàng đề/Câu hỏi → `assessments`, PDF/DOCX → `material-builder`; thẻ bài tập, “Tất cả”, “Xem thêm” → `/onluyenv4/homeroom/assignments` (màn thật).
- Pill ngày/tuần: dòng 1 = thứ + ngày/tháng/năm hiện tại qua `Intl.DateTimeFormat('vi-VN')`; dòng 2 = số tuần ISO + năm hiện tại (hàm thuần `teacherIsoWeek` trong `teacher-greeting.ts`). Không hiện học kì/PPCT vì chưa có nguồn niên khoá. Pill tách thành `ol-badge` (dòng ngày) + caption tuần bên dưới vì `ol-badge` là một dòng.
- Banner dùng `ol-carousel` không binding `activeIndex` (carousel tự đếm slide và quản lý chỉ báo/nút điều hướng nội bộ); spec chỉ khẳng định 2 slide, nội dung và CTA, không click nút điều hướng của lib (dễ giòn).
- Tone panel: bảng `Record<ResourceTone, string>` với chuỗi class literal đầy đủ để Tailwind quét thấy — cấm ghép class lúc chạy.
- Nút “Nhắc nhở” chưa có backend nên trang báo bằng `NotifyService.success` (toast tự tắt sau 4 giây); khi có API thật thì thay toast bằng lệnh nhắc thật, không đổi giao diện nút.
- Nhãn hạn bài tập (`assignmentDueLabel`) tự ráp `dd/MM` từ ngày địa phương — `toLocaleDateString('vi-VN')` với chỉ ngày/tháng cho ra “03-11” (gạch nối) trên ICU của máy build.
- Ngưỡng responsive theo bề ngang khối: lưới trang `@[900px]` (1 cột dưới 900px, 2 cột chính + phải 320px từ 900px); lưới học liệu và nhóm AI `@[560px]` 2 cột, `@[720px]` 3 cột; hoạt động lớp `@[600px]` 2 cột, `@[720px]` 4 cột. Đây là thiết kế theo bề ngang khối, chưa đo thật (thuộc QE).
- Icon nhập từ `@edmicro/olkit-icons` (`OlIcon`, `provideOlIcons`) — không phải `@edmicro/olkit/icon` (đường dẫn đó không tồn tại); mọi icon trong dữ liệu đều được provide đúng tên trong registry Solar.
- Sửa kèm để suite onluyenv4 xanh (không phải code trang này, Reviewer xem có tách commit riêng không): `homeroom-kpi-card.spec.ts` — `OlIcon.name`/`size` hiện là getter thường sau lần tách icon/core nên spec cũ gọi `name()`/`size()` lỗi type; `headerbar.spec.ts` — tên icon hiện là dạng gạch dưới `solar_fire_bold_duotone` (template đã dùng dạng này) nên kỳ vọng cũ dạng `solar:fire-bold-duotone` lỗi; `home.spec.ts` — vai teacher giờ mở `HomeTeacher` thật nên kỳ vọng cũ “Trang chủ giáo viên” (Placeholder) đổi thành `app-home-teacher` + lời chào.

Số đo responsive thật (320 · 375 · 768 · 1024 · 1280 · 1440 · 1920px): chưa đo — thuộc QE.

## 6. Còn nợ

Đã xong (gói hoàn thiện, sau QE PASS bản gốc):

- Hàng tạo mới cột bài tập: nhãn và nguồn cách nhau 8px (`ml-2`), không còn dính liền.
- Toast nhắc nhở: bỏ chữ "bài" thừa trong mẫu — nay là "Đã gửi nhắc nhở cho Bài 1. Tính đơn điệu của hàm số".
- Nút chọn hoạ tiết thử nghiệm (`app-pattern-picker`) đã ẩn khỏi khung layout; nền hoạ tiết trang chủ (`ol-pattern`/CSS) giữ nguyên.
- Ghi chú §4b: 2 cột đã đo được ở mốc 1280 và 1440.

- Các đích vẫn là Placeholder (chưa có màn thật): `/onluyenv4/material-builder`, `/onluyenv4/assessments`, `/onluyenv4/laboratory`. Khi các màn này dựng xong thì đổi đích trong `HomeTeacherRouteMap`, không đổi giao diện trang.
- Tab thứ hai (“Bài giảng số”) hiện giữ cùng lưới với tab đầu cho v1 — cần nội dung riêng khi có dữ liệu bài giảng số phân biệt với học liệu số.
- Tuần học/học kì/PPCT theo niên khoá chưa có nguồn — pill hiện tuần ISO + năm; khi có nguồn niên khoá thì thay dòng tuần bằng tuần học/học kì thật.
- Nút “Nhắc nhở” chưa có API thật — hiện chỉ báo toast đã gửi (câu toast đã sửa, không còn thừa chữ “bài”); khi có API thì nối lệnh nhắc thật.
- Khối tin tức/biểu đồ/bảng học sinh của loop-web v3 không đưa vào v1 (quyết định đã chốt) — đưa vào đợt sau nếu user yêu cầu.
- Verify trình duyệt thật cho bản sửa gói hoàn thiện (gap/toast/picker) — thuộc QE-light (bản gốc đã QE PASS).
- Guard `check:*` của repo: 39/48 script hiện FAIL trên nhánh này vì lý do tồn đọng, không liên quan trang này (script guard cũ trỏ layout lib `projects/olkit/src/lib` không còn tồn tại; `check:format` vấp file `doc-playground.component.spec.ts` có sẵn). Trang này không bị script nào nhắc tên trong log lỗi. Reviewer/QE lưu ý khi chạy cổng `check:*`.

## 7. Test

| file                           | gác gì                                                                                                                                                                                                                  |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `home-teacher.spec.ts`         | lắp ráp đủ khối (banner 2 slide, tab mặc định 9 loại, cột 4 thẻ + 4 hàng tạo), tên giáo viên từ AuthService, mọi mục đều có đích `/onluyenv4/`; bấm “Nhắc nhở” gọi toast đúng câu, không thừa chữ “bài”                 |
| `home-teacher-data.spec.ts`    | đủ 2 slide, 9 loại, 4 bài tập; đơn vị theo từng loại; bài quá hạn là `overdue` + hạn trong quá khứ, bài còn hạn là `open`; tỉ lệ 0–100                                                                                  |
| `teacher-greeting/*.spec.ts`   | lời chào dùng tên truyền vào; pill ngày tính từ ngày truyền vào; số tuần ISO (01/01/2026 = tuần 1, 29/12/2025 = tuần 1 của 2026, 03/11/2026 = tuần 45)                                                                  |
| `teacher-banner/*.spec.ts`     | đủ 2 slide với tiêu đề khác nhau; không có slide thì ẩn banner; bấm CTA phát đúng slide                                                                                                                                 |
| `teacher-tabs/*.spec.ts`       | mặc định tab 1 có 9 loại; bấm tab AI đổi sang 3 nhóm; tab thứ hai giữ cùng lưới tab đầu; bấm tab hoạt động đổi sang 4 hoạt động                                                                                         |
| `resource-grid/*.spec.ts`      | đủ 9 loại, tiêu đề khác nhau, số lượng theo đơn vị riêng (412 bài giảng, 132 đề thi); rỗng thì `ol-empty`; bấm “Xem ngay” phát đúng loại                                                                                |
| `ai-tool-groups/*.spec.ts`     | đủ 3 nhóm, 15 công cụ; nhóm không có công cụ thì ẩn; bấm công cụ phát công cụ kèm đích của nhóm                                                                                                                         |
| `class-activities/*.spec.ts`   | đủ 4 hoạt động, tiêu đề khác nhau; rỗng thì `ol-empty`; bấm “Xem ngay” phát đúng hoạt động                                                                                                                              |
| `assignment-column/*.spec.ts`  | 4 hàng tạo mới + 4 thẻ, tỉ lệ %; bài quá hạn hiện “Quá hạn”, giữ tiến trình, ẩn “Nhắc nhở”; bấm “Nhắc nhở” phát đúng bài; bấm “Xem thêm” phát `viewAll`; rỗng thì `ol-empty` nhưng vẫn giữ 4 hàng tạo; nhãn hạn `dd/MM` |
| `e2e/all-pages-health.spec.ts` | trang mở được, không lỗi (route cấp một, tự quét) — thuộc QE, Dev chưa chạy                                                                                                                                             |

## 8. Luật khi sửa trang này

- Trang chỉ lắp ráp; bố cục chi tiết nằm trong từng mảnh.
- Dữ liệu mẫu đồng bộ từ JSON, không trạng thái tải/lỗi mạng.
- Thời gian ghi độ lệch, không ghim ngày cố định.
- Màu chỉ dùng token ngữ nghĩa; bo góc chỉ `rounded-md`/`rounded-lg`.
- Ngưỡng responsive theo bề ngang khối (`@container`) hoặc `lg:`.
- Đích bấm tối thiểu 24px; nút chỉ có icon phải có `aria-label`.
- JSON không chứa route; trang gắn đích điều hướng thành view model (`HomeTeacherRouteMap`), mảnh con chỉ phát sự kiện chọn.
- Kiểu view (kèm `route`) khai ở file của mảnh con, không khai ở file trang — trang import kiểu từ mảnh.
- Icon nhập từ `@edmicro/olkit-icons` (`OlIcon`, `provideOlIcons`); mọi icon trong dữ liệu phải được provide đúng tên registry Solar.
- Nhãn hạn bài tập ráp tay `dd/MM`, không dùng `toLocaleDateString` với chỉ ngày/tháng (ICU cho gạch nối).
- Tone panel viết chuỗi class literal đầy đủ trong bảng `Record`, cấm ghép class lúc chạy.

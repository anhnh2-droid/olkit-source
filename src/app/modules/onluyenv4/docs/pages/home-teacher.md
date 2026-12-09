# Trang chủ giáo viên — `/onluyenv4/home-teachers`

Trạng thái: ☐ nghiên cứu · ☑ đã chốt (người dùng duyệt ngày 2026-11-03) · ☑ đã dựng ·
☐ đã đo responsive · ☑ đã merge vào `master` 2026-11-11 (`26c8aa48`) — nhánh `future/onluyenv4/home-teachers` cũ, xoá được

> Mục 1–4 đã duyệt 2026-11-03; mục 5–8 điền sau khi dựng (2026-11-03).
> Làm lại theo lib 2026-11-06 (tabs `[mobile]`, banner nền tối + chấm lib,
> AI `ol-item` + `ol-icon-shape`); Dev đo responsive thật cùng ngày, xem §4b.
> Verify trình duyệt thật thuộc về QE, chưa làm.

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

Bảng icon công cụ AI — ĐỀ XUẤT, chờ user chốt (làm lại theo lib
2026-11-06): mỗi công cụ có trường `icon` trong JSON, map sang
`ol-icon-shape` trong hàng `ol-item`. Chỉ 5 tên dạng snake_case đã dùng sẵn trong module (`solar_clipboard_list_bold_duotone`, `solar_graph_new_bold_duotone`, `solar_magic_wand_2_bold_duotone`, `solar_chat_round_dots_linear`, `solar_chart_2_bold_duotone`); 10 tên còn lại trước đây dùng ở dạng `solar:...` trong module, nay map sang dạng snake_case để dùng với `ol-icon-shape` — không bịa tên mới. User sửa bảng này sau
chỉ cần đổi dữ liệu + tên icon đã provide, không cần code lại.
Số lượng nhóm: soạn bài 6, kiểm tra-đánh giá 6, báo cáo-quản lí
lớp 3 — tiêu đề nhóm render kèm số lượng (`{{ group.title }}
{{ group.tools.length }}`).

| nhóm                 | công cụ             | icon đề xuất                         |
| -------------------- | ------------------- | ------------------------------------ |
| Soạn bài dạy         | Kế hoạch bài dạy    | `solar_clipboard_list_bold_duotone`  |
| Soạn bài dạy         | Tạo sơ đồ tư duy    | `solar_graph_new_bold_duotone`       |
| Soạn bài dạy         | Mở đầu bài học      | `solar_lightbulb_bold_duotone`       |
| Soạn bài dạy         | Tạo hình ảnh        | `solar_magic_stick_3_bold_duotone`   |
| Soạn bài dạy         | Đọc văn bản         | `solar_chat_round_bold_duotone`      |
| Soạn bài dạy         | Kịch bản trò chơi   | `solar_magic_wand_2_bold_duotone`    |
| Kiểm tra, đánh giá   | Tạo đề kiểm tra     | `solar_clipboard_check_bold_duotone` |
| Kiểm tra, đánh giá   | Câu hỏi thảo luận   | `solar_chat_round_dots_linear`       |
| Kiểm tra, đánh giá   | Chấm bài tự luận    | `solar_clipboard_text_bold_duotone`  |
| Kiểm tra, đánh giá   | Số hóa OCR          | `solar_eye_bold`                     |
| Kiểm tra, đánh giá   | Giải nghĩa          | `solar_question_circle_bold_duotone` |
| Kiểm tra, đánh giá   | Tác phẩm văn học    | `solar_book_2_bold_duotone`          |
| Báo cáo, quản lí lớp | Báo cáo theo tuần   | `solar_calendar_mark_bold_duotone`   |
| Báo cáo, quản lí lớp | Nhận xét học sinh   | `solar_notes_linear`                 |
| Báo cáo, quản lí lớp | Theo dõi tiến trình | `solar_chart_2_bold_duotone`         |

Rút gọn tên công cụ (vòng sửa tiêu đề bị cắt, chờ user chốt — rút gọn tối thiểu, giữ tên nhận ra được; user sửa bảng này sau chỉ cần đổi dữ liệu):

| tên cũ                 | tên mới           | rộng 14px đo thật |
| ---------------------- | ----------------- | ----------------- |
| Tạo kế hoạch bài dạy   | Kế hoạch bài dạy  | 147 → 119         |
| Văn bản thành âm thanh | Đọc văn bản       | 170 → 87          |
| Tạo kịch bản trò chơi  | Kịch bản trò chơi | 147 → 119         |
| Tạo câu hỏi thảo luận  | Câu hỏi thảo luận | 150 → 122         |
| Giải thích định nghĩa  | Giải nghĩa        | 143 → 69          |
| Tìm tác phẩm văn học   | Tác phẩm văn học  | 153 → 126         |
| Viết nhận xét học sinh | Nhận xét học sinh | 155 → 126         |

Tên dài nhất còn lại là “Theo dõi tiến trình” (128px); cột tiêu đề sau sửa đo thật: 473px ở 1440, 141px ở 390, 217px ở 768, 165px ở 1920 — đủ cho 128px.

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

| khối            | phần tử                                                                                                                                            | component olkit                                                                             | olkit thiếu gì (→ báo người dùng)                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Lời chào        | tiêu đề chào, pill ngày/tuần                                                                                                                       | text token + `ol-badge` cho pill                                                            |                                                          |
| Banner          | carousel 2 slide, nút CTA, chấm phân trang                                                                                                         | `ol-carousel` + `ol-button`, chấm của lib trên nền tối `bg-brand-strong`                    | chấm lib không có input cỡ/màu (12px, trắng) — xem mục 6 |
| Tab             | 4 tab, gạch dưới tab đang chọn; hẹp thì ô chọn đủ 4 nhãn                                                                                           | 2 instance `ol-tabs` + `ol-tab-item`, hẹp `[mobile]="true"`                                 | ngưỡng đo theo bề ngang hàng tab, xem 4b                 |
| Lưới học liệu   | thẻ loại học liệu: panel màu, tiêu đề, số lượng, “Xem ngay”                                                                                        | `ol-card` + `ol-button`                                                                     | panel pastel: ánh xạ token, xem 4c                       |
| Nhóm công cụ AI | hàng công cụ: ô icon + tiêu đề + mô tả + “Xem ngay”; lưới 1 cột dưới 720px, 2 cột từ 720px, 3 cột từ 1100px bề ngang khối (ngưỡng đo thật, xem 4b) | `ol-item` + `ol-icon-shape` (`type="square"`, `color="brand"`, `size="base"`) + `ol-button` | icon từng công cụ là bảng đề xuất §3, chờ chốt           |
| Hoạt động lớp   | thẻ hoạt động: tiêu đề + mô tả                                                                                                                     | `ol-card`                                                                                   |                                                          |
| Cột bài tập     | hàng tạo mới + nút `+`                                                                                                                             | `ol-button` (icon, có `aria-label`)                                                         |                                                          |
| Cột bài tập     | thẻ bài tập: lớp-môn, tên bài, hạn, tỉ lệ %, thanh tiến trình, nút nhắc nhở                                                                        | `ol-card` + `ol-progress` + `ol-button`                                                     |                                                          |
| Cột bài tập     | liên kết “Tất cả”, nút “Xem thêm”                                                                                                                  | `ol-button` dạng link                                                                       |                                                          |
| Trạng thái rỗng | lưới/thẻ/cột không có dữ liệu                                                                                                                      | `ol-empty` hoặc `app-page-state`                                                            |                                                          |
| Khung xương     | (không dùng — dữ liệu đồng bộ, không trạng thái tải)                                                                                               | —                                                                                           |                                                          |

### 4b. Responsive

| khối            | 375px (điện thoại)                             | 768px (tablet, có menu trái)                   | 1024px                                                             | 1440px                                         |
| --------------- | ---------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------- |
| Tổng thể        | 1 cột, cột bài tập xếp dưới cột chính          | 1 cột (cột nội dung hẹp), cột bài tập xếp dưới | 1 cột, cột bài tập xếp dưới (khối còn 706px, dưới ngưỡng @[900px]) | 2 cột: chính + phải                            |
| Hàng tab        | ô chọn đủ 4 nhãn (hàng tab 358px)              | ô chọn đủ 4 nhãn (hàng tab 434px)              | tab gạch dưới đủ 4 tab (hàng tab 690px)                            | tab gạch dưới đủ 4 tab                         |
| Lưới học liệu   | 1 cột                                          | 1–2 cột theo bề ngang khối                     | 2–3 cột theo bề ngang khối                                         | 3 cột                                          |
| Nhóm công cụ AI | 1 cột (khối 343px)                             | 1 cột (khối 434px)                             | 1 cột (khối 690px)                                                 | 1 cột (khối 690px)                             |
| Hoạt động lớp   | 1 cột                                          | 2 cột                                          | 2–4 cột                                                            | 4 cột một hàng                                 |
| Banner          | chữ trắng trên nền tối, chấm trắng lib hiện rõ | chữ trắng trên nền tối, chấm trắng lib hiện rõ | chữ trắng trên nền tối, chấm trắng lib hiện rõ                     | chữ trắng trên nền tối, chấm trắng lib hiện rõ |

Chú thích: 2 cột đã đo được ở mốc 1280 và 1440 (QE đo tràn ngang 0 ở cả hai mốc);
ở 1024 vẫn 1 cột vì bề ngang khối còn 706px, dưới ngưỡng @[900px].
Hàng tab đo thật bằng Playwright + Chrome trên debian (Dev đo 2026-11-06,
server worktree 4202): bề ngang hàng tab 358px (390), 434px (768),
690px (1024), 490px (1240), 530px (1280), 690px (1440), 1170px (1920).
Ngưỡng đổi instance là `@[510px]` đo theo bề ngang HÀNG TAB (div `@container`
bọc đúng 2 instance `ol-tabs`) — 505px là bề ngang 4 tab đo thật, + 5px biên.
KHÔNG đo theo khối trang như homeroom (hàng tab hẹp hơn khối trang do lưới
2 cột): khối trang 906px ở viewport 1240 mà hàng tab chỉ 490px, ngưỡng theo
khối trang đã làm tab 4 bị cắt 15px — đã sửa bằng `@container` trên hàng tab.
Kết quả: ô chọn ở 390/768/1240, tab gạch dưới đủ 4 tab ở 1024/1280/1440/1920;
tràn ngang 0 ở cả 7 mốc; ô chọn hiện đúng tab đang chọn (giá trị `0` lúc đầu,
chọn “Trợ lý AI” hiện `2`, chọn “Hoạt động lớp” hiện `3`).
Banner đo thật cùng đợt: nền slide `bg-brand-strong` (#203165), tiêu đề 24px
trắng, chấm lib 12px trắng — chấm đang chọn tương phản 12.44:1, chấm mờ
(trắng 50%) ≈ 4.35:1; bấm chấm 2 đổi slide thật (track `translateX(-100%)`,
`aria-current` đổi, slide 2 “100 đề thi học kì 2…” hiện).
Nhóm AI đo thật cùng đợt: 15 `ol-item`, 15 `ol-icon-shape` (mỗi ô 1 svg),
tiêu đề nhóm kèm số lượng đúng 6/6/3. Nút “Xem” thoát nút QR ở 1440:
mép phải nút 1323, mép trái nút QR 1360 (cách 37px, nhờ `pr-20` làm tạm);
`elementFromPoint` tại tâm nút trúng chính nút ở cuộn 0/200/cuối.
Chấm 12px của lib dưới luật đích bấm ≥ 24px của module — ghi nợ ở mục 6.
Nhóm AI — tiêu đề bị cắt (QE FAIL, sửa vòng này, đo thật Playwright + Chrome trên debian, server worktree 4202): trước sửa, ở 1440 (khối 690px, lưới 2 cột, cột tiêu đề 122px) cắt 9/15 tên, ở 390 (khối 358px, 1 cột, cột tiêu đề 141px) cắt 7/15 tên, ở 768 (khối 434px, cột tiêu đề 217px) không cắt tên nào; tên dài nhất 170px (“Văn bản thành âm thanh”, 14px). Nút “Xem ngay” đã là `size="xs"` nhỏ nhất của `ol-button` nên không thu nhỏ thêm được. Cách sửa: lưới về 1 cột dưới 720px, 2 cột từ 720px, 3 cột từ 1100px (thẻ cần ≥ 345px để tiêu đề dài nhất sau rút gọn 128px không cắt: cột tiêu đề = rộng thẻ − 217px chi phí cố định gồm ô icon 36px + nút 83px + đệm/khe 98px); 7 tên rút gọn tối thiểu (bảng §3, chờ user chốt). Sau sửa đo lại: 1440 cột tiêu đề 473px, 390 cột tiêu đề 141px, 768 cột tiêu đề 217px, 1920 (khối 1170px, 3 cột) cột tiêu đề 165px, 1600 (khối 850px, 2 cột) 202px, 1850 (khối 1100px, 3 cột) 142px — cả 15 tiêu đề không cắt ở 1440/390/768/1920/1600/1850, tràn ngang 0. Còn cắt: 375 (khối 343px, cột tiêu đề 126px) cắt “Theo dõi tiến trình” 128px đúng 2px; 320 (khối 288px, cột tiêu đề 71px) cắt 14/15 tên — ngoài tiêu chí vòng này, ghi ở mục 6.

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

Quyết định kỹ thuật lúc làm lại theo lib (2026-11-06, sau phê bình của user
về việc tự code tay thay vì tra lib trước):

- Tab tràn: bỏ nút gợi ý cuộn tự viết + `ResizeObserver` + đọc DOM lib;
  dùng đúng mẫu homeroom — 2 instance `ol-tabs` đổi nhau theo `@container`,
  rộng hiện tab gạch dưới, hẹp `[mobile]="true"` thành ô chọn native của lib.
  Nội dung theo tab vẽ MỘT lần dưới hàng tab bằng `@switch (activeIndex())`,
  không nhét vào từng `ol-tab-item` (nhét vào thì 2 instance nhân đôi nội dung).
  Cả hai instance ràng buộc hai chiều CÙNG signal `activeIndex` qua CẢ HAI
  model `[(selectedIndex)]` và `[(activeTab)]` — vì `currentIndex()` của lib
  ưu tiên `activeTab` khi `selectedIndex` về 0, chỉ ràng buộc một model thì
  đổi tab ở instance này rồi đổi lại tab 0 ở instance kia sẽ lệch trạng thái
  sau khi đổi bề ngang. Không cần handler `(tabChange)` riêng (model đã lan truyền).
- Ngưỡng đổi instance: `@[510px]` đo theo bề ngang HÀNG TAB (div `@container`
  bọc đúng 2 instance), KHÔNG theo khối trang như homeroom — xem chú thích §4b
  (lý do: lưới 2 cột làm hàng tab hẹp hơn khối trang; viewport 1240 đã cắt tab 4).
- Banner: bỏ chấm tự vẽ, bật lại chỉ báo lib (`[indicators]="true"`,
  `[controls]="true"`, không binding `activeIndex` như quyết định cũ); nền slide
  `bg-brand-softer` → `bg-brand-strong` (#203165) để chấm trắng của lib hiện rõ;
  tiêu đề giữ 24px, `text-white`; mô tả `text-white/70`; CTA `color="brand"` →
  `color="light"` (nút brand trên nền #203165 chỉ tương phản ≈ 1.29:1, gần như
  chìm; nút light nền ~#f3f4f6 tương phản ≈ 11:1). Badge brand giữ nguyên
  (pill sáng, đọc được trên nền tối). Không vẽ chấm, không thêm input cho lib.
- Hàng công cụ AI: mỗi hàng là `<ol-item [title] [description]>` với khe
  `[lead]` chứa `<ol-icon-shape type="square" color="brand" size="base">` và
  khe `[actions]` chứa `ol-button` “Xem ngay”, `align="start"`; KHÔNG truyền
  input `icon` của `ol-item` (lib vẽ cả khe `[lead]` lẫn `icon` cạnh nhau nếu
  truyền cả hai). Icon từng công cụ theo bảng đề xuất §3 (chờ user chốt).
  Lưu ý đã biết: tiêu đề `ol-item` dùng class `truncate` (cắt 1 dòng) — ở 3 cột
  (1440) tiêu đề dài có thể bị cắt nhẹ; giữ đúng API lib, QE đo thật.
- Nút QR: giữ `@[900px]:pr-20` cho lưới 2 cột như commit cũ (làm tạm đã báo
  user — xem mục 6); tuyệt đối không sửa `qr-floating-button` hay file ngoài module.
- Số lượng nhóm AI: giữ lại — tiêu đề nhóm render kèm `group.tools.length` (6/6/3).

Số đo responsive thật (320 · 375 · 768 · 1024 · 1280 · 1440 · 1920px): Dev đo
bằng Playwright + Chrome trên debian 2026-11-06 (server worktree 4202) — xem
chú thích §4b; QE kiểm lại trình duyệt thật trước khi push.

## 6. Còn nợ

Đã xong (gói hoàn thiện, sau QE PASS bản gốc):

- Hàng tạo mới cột bài tập: nhãn và nguồn cách nhau 8px (`ml-2`), không còn dính liền.
- Toast nhắc nhở: bỏ chữ "bài" thừa trong mẫu — nay là "Đã gửi nhắc nhở cho Bài 1. Tính đơn điệu của hàm số".
- Nút chọn hoạ tiết thử nghiệm (`app-pattern-picker`) đã ẩn khỏi khung layout; nền hoạ tiết trang chủ (`ol-pattern`/CSS) giữ nguyên.
- Ghi chú §4b: 2 cột đã đo được ở mốc 1280 và 1440.

Đã bỏ khi làm lại theo lib (2026-11-06, 2 commit chưa push `79a245b4` +
`168993fc` đã reset bỏ — chỉ còn trong reflog):

- Nút gợi ý cuộn tab tự viết (`data-testid="tabs-scroll-hint"`, `ResizeObserver`,
  đọc DOM `[role="tablist"]` của lib) — thay bằng 2 instance `ol-tabs` theo mẫu
  homeroom (`[mobile]="true"` ở hẹp). Vòng sửa 2 của nút này (flex anh em)
  cũng bỏ theo.
- Chấm banner tự vẽ (`[indicators]="false"` + `<button data-testid="banner-dot">`
  28px) — thay bằng chỉ báo lib trên nền slide tối `bg-brand-strong`.
- Nợ “Trợ lý AI bị cắt 33px ở 390” đã GIẢI QUYẾT bằng ô chọn `[mobile]`
  (hiện đủ 4 nhãn), không còn là nợ.

Đã xong (sửa tiêu đề AI bị cắt, vòng này):

- Lưới nhóm AI: 1 cột dưới 720px, 2 cột từ 720px, 3 cột từ 1100px bề ngang khối (ngưỡng đo thật; trước đây 2 cột từ 560px, 3 cột từ 720px). Sau sửa: 1440/390/768/1920 đều đủ 15 tiêu đề, tràn ngang 0.
- Nút “Xem ngay” đã là `size="xs"` nhỏ nhất của `ol-button` — không thu nhỏ thêm được.
- 7 tên công cụ rút gọn tối thiểu (bảng §3, chờ user chốt); tên dài nhất còn lại 128px (“Theo dõi tiến trình”).
- 3 sửa câu chữ: §3 (tên Solar), §7 (CTA light `bg-neutral-primary` — đã sửa lại thành `bg-neutral-tertiary` ở commit dec1641d vì CTA là nút solid, không outline), §5 (dọn đoạn tồn đọng).

Còn nợ sau đợt làm lại theo lib:

- Mở rộng lib carousel (ngoài module — cần duyệt riêng): `ol-carousel` không có
  input cỡ/màu cho chấm; chấm lib hardcode 12px trắng — 12px dưới luật đích bấm
  ≥ 24px của module (§10). Tạm thời trong module dùng nền tối để chấm trắng
  hiện rõ (tương phản đo thật 12.44:1 / ≈ 4.35:1); tới lúc lib có input (hoặc
  variant `indicators="dark"`) thì quay lại dùng chỉ báo lib trên nền sáng.
- Sửa bền nút QR (ngoài module — cần duyệt riêng): `pr-20` chỉ là làm tạm đã
  báo user (lỗi gốc ở nút QR/layout ngoài module; `pr-20` không trị được nút
  kéo-thả, các trang khác vẫn bị đè). Đáp án bền: giới hạn vùng kéo/vị trí mặc
  định/ẩn theo route ở bản thân nút QR, hoặc đưa về `ol-speed-dial`, hoặc đệm
  phải ở tầng layout theo tiền lệ `pb-24` — tới lúc đó bỏ `pr-20` ở trang này.
- Bảng icon AI §3 chỉ là ĐỀ XUẤT, chờ user chốt/sửa (đổi dữ liệu là xong,
  không cần code lại).
- Tiêu đề AI còn cắt ở 375 (1 tên “Theo dõi tiến trình” đúng 2px) và 320 (14/15 tên) — ngoài tiêu chí vòng này; muốn hết cắt ở 375 cần rút gọn thêm “Theo dõi tiến trình” hoặc thu nhỏ cỡ chữ (ví dụ `ol-item size="sm"`, chưa quyết — đổi typography toàn bộ hàng, cần cân nhắc thiết kế).
- Lưu ý test: `select.value` của ô chọn `[mobile]` không phản ánh `ngModel`
  của lib trong jsdom (dù `currentIndex()` của cả 2 instance đều đúng) nên
  unit test khẳng định trạng thái dùng chung qua `By.directive(OlTabs)`
  thay vì `select.value`; trình duyệt thật đã đo: ô chọn hiện đúng tab đang
  chọn (giá trị `0` lúc đầu, chọn xong hiện `2`/`3` kèm nhãn) — không phải lỗi lib.

- Các đích vẫn là Placeholder (chưa có màn thật): `/onluyenv4/material-builder`, `/onluyenv4/assessments`, `/onluyenv4/laboratory`. Khi các màn này dựng xong thì đổi đích trong `HomeTeacherRouteMap`, không đổi giao diện trang.
- Tab thứ hai (“Bài giảng số”) hiện giữ cùng lưới với tab đầu cho v1 — cần nội dung riêng khi có dữ liệu bài giảng số phân biệt với học liệu số.
- Tuần học/học kì/PPCT theo niên khoá chưa có nguồn — pill hiện tuần ISO + năm; khi có nguồn niên khoá thì thay dòng tuần bằng tuần học/học kì thật.
- Nút “Nhắc nhở” chưa có API thật — hiện chỉ báo toast đã gửi (câu toast đã sửa, không còn thừa chữ “bài”); khi có API thì nối lệnh nhắc thật.
- Khối tin tức/biểu đồ/bảng học sinh của loop-web v3 không đưa vào v1 (quyết định đã chốt) — đưa vào đợt sau nếu user yêu cầu.
- Verify trình duyệt thật cho bản sửa gói hoàn thiện (gap/toast/picker) — thuộc QE-light (bản gốc đã QE PASS).
- Guard `check:*` của repo: 39/48 script hiện FAIL trên nhánh này vì lý do tồn đọng, không liên quan trang này (script guard cũ trỏ layout lib `projects/olkit/src/lib` không còn tồn tại; `check:format` vấp file `doc-playground.component.spec.ts` có sẵn). Trang này không bị script nào nhắc tên trong log lỗi. Reviewer/QE lưu ý khi chạy cổng `check:*`.

## 7. Test

| file                           | gác gì                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `home-teacher.spec.ts`         | lắp ráp đủ khối (banner 2 slide, tab mặc định 9 loại, cột 4 thẻ + 4 hàng tạo), tên giáo viên từ AuthService, mọi mục đều có đích `/onluyenv4/`; bấm “Nhắc nhở” gọi toast đúng câu, không thừa chữ “bài”; lưới 2 cột có `@[900px]:pr-20` (làm tạm tránh nút QR)                                                                                                                                                                                                          |
| `home-teacher-data.spec.ts`    | đủ 2 slide, 9 loại, 4 bài tập; đơn vị theo từng loại; bài quá hạn là `overdue` + hạn trong quá khứ, bài còn hạn là `open`; tỉ lệ 0–100                                                                                                                                                                                                                                                                                                                                  |
| `teacher-greeting/*.spec.ts`   | lời chào dùng tên truyền vào; pill ngày tính từ ngày truyền vào; số tuần ISO (01/01/2026 = tuần 1, 29/12/2025 = tuần 1 của 2026, 03/11/2026 = tuần 45)                                                                                                                                                                                                                                                                                                                  |
| `teacher-banner/*.spec.ts`     | đủ 2 slide với tiêu đề khác nhau; không có slide thì ẩn banner; bấm CTA phát đúng slide; slide nền tối `bg-brand-strong` (không còn `bg-brand-softer` ở slide), tiêu đề 24px trắng, CTA light (`bg-neutral-tertiary`, solid, không outline)                                                                                                                                                                                                                             |
| `teacher-tabs/*.spec.ts`       | mặc định tab 1 có 9 loại; bấm tab AI đổi sang 3 nhóm; tab thứ hai giữ cùng lưới tab đầu; bấm tab hoạt động đổi sang 4 hoạt động; ô chọn ở hẹp hiện đủ 4 nhãn theo đúng thứ tự; đổi ô chọn thì đổi nội dung; 2 instance dùng chung trạng thái (`currentIndex()` cả hai bằng nhau sau khi đổi tab); div bọc là `@container`, ngưỡng `@[510px]`                                                                                                                            |
| `resource-grid/*.spec.ts`      | đủ 9 loại, tiêu đề khác nhau, số lượng theo đơn vị riêng (412 bài giảng, 132 đề thi); rỗng thì `ol-empty`; bấm “Xem ngay” phát đúng loại                                                                                                                                                                                                                                                                                                                                |
| `ai-tool-groups/*.spec.ts`     | đủ 3 nhóm, 15 công cụ; tiêu đề nhóm kèm số lượng đúng (6/6/3); mỗi hàng render `ol-item` với một `ol-icon-shape` (`type="square"`, `color="brand"`, `size="base"`); mọi công cụ có icon đúng bảng đề xuất §3; nhóm không có công cụ thì ẩn; bấm công cụ phát công cụ kèm đích của nhóm; lưới `@[720px]:grid-cols-2 @[1100px]:grid-cols-3`; tiêu đề rút gọn đúng 7 tên mới (kiểm tra bằng dữ liệu — cắt hay không chỉ đo bằng trình duyệt thật vì jsdom không có layout) |
| `class-activities/*.spec.ts`   | đủ 4 hoạt động, tiêu đề khác nhau; rỗng thì `ol-empty`; bấm “Xem ngay” phát đúng hoạt động                                                                                                                                                                                                                                                                                                                                                                              |
| `assignment-column/*.spec.ts`  | 4 hàng tạo mới + 4 thẻ, tỉ lệ %; bài quá hạn hiện “Quá hạn”, giữ tiến trình, ẩn “Nhắc nhở”; bấm “Nhắc nhở” phát đúng bài; bấm “Xem thêm” phát `viewAll`; rỗng thì `ol-empty` nhưng vẫn giữ 4 hàng tạo; nhãn hạn `dd/MM`                                                                                                                                                                                                                                                 |
| `e2e/all-pages-health.spec.ts` | trang mở được, không lỗi (route cấp một, tự quét) — thuộc QE, Dev chưa chạy                                                                                                                                                                                                                                                                                                                                                                                             |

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

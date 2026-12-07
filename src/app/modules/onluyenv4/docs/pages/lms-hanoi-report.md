# Trục LMS Hà Nội — `/onluyenv4/lms-hanoi-report`

Trạng thái: ☑ nghiên cứu · ☐ đã chốt (người dùng duyệt ngày …) · ☐ đã dựng ·
☐ đã đo responsive · ☐ đã merge — nhánh `future/onluyenv4/lms-hanoi-report`

> Đây là bản **chốt trước khi code** (`structure.md` mục 7 bước 3). Mục 1–4 chờ
> duyệt; mục 5–8 điền sau khi dựng. Câu hỏi còn mở ở mục 6.

## 1. Route

| URL                           | component        | vai (`canMatch`) | trong khung? |
| ----------------------------- | ---------------- | ---------------- | ------------ |
| `/onluyenv4/lms-hanoi-report` | `LmsHanoiReport` | `school-admin`   | có           |

Route đã tồn tại nhưng trỏ `PlaceholderPage` (`onluyenv4.routes.ts`); menu đã có
mục `lms-hanoi-report` ở nhóm **Báo cáo và thống kê** của `menu-school-admin.ts`.
Bước dựng chỉ đổi `component: PlaceholderPage` thành `loadChildren`.

Nguồn thiết kế: **chưa có Figma**. Dựng theo mẫu bảng đã có ở
[`reports.md`](reports.md) (`student-result-table`) và `test-table` của Tự luyện.

**Phạm vi (người dùng chốt 2026-11-11):** báo cáo số liệu mà **riêng trường đang
đăng nhập** đẩy lên Trục LMS Hà Nội — không phải danh sách trường toàn thành phố.
Vì vậy **mỗi dòng bảng là một chỉ số**, không phải một trường.

## 2. Thư mục và file

```
features/lms-hanoi-report/
├── lms-hanoi-report.routes.ts                     LMS_HANOI_REPORT_ROUTES
└── pages/lms-hanoi-report/
    ├── lms-hanoi-report.ts|html|spec.ts           màn: page-header + dải trường + bộ lọc kỳ + bảng
    └── metric-table/metric-table.ts|html|spec.ts  bảng 23 dòng, 7 hàng tiêu đề nhóm
shared/models/lms-hanoi-report.types.ts            kiểu + hằng nhãn nhóm
shared/utils/lms-hanoi-report-format.ts|spec.ts    định dạng 6 kiểu dữ liệu
core/data/lms-hanoi-report.json                    23 chỉ số + diễn giải + số gốc
core/data/lms-hanoi-report-builder.ts|spec.ts      sinh số theo kỳ, hàm thuần
```

Lệnh sinh khung (bước 4, `structure.md` mục 7):

```bash
npm run new:onluyenv4 -- lms-hanoi-report lms-hanoi-report
npm run new:onluyenv4 -- lms-hanoi-report metric-table --parent lms-hanoi-report
```

Không thêm `core/services/` — màn không có trạng thái cần chia sẻ; kỳ đang chọn
là `signal()` trong component.

## 3. Dữ liệu mẫu — `core/data/lms-hanoi-report.json`

Dữ liệu là **MỘT ảnh chụp**: Trục chụp 23 chỉ số của trường tại một thời điểm
rồi đẩy sang, màn hiện đúng ảnh đó. JSON vì vậy ghi **giá trị thật**, không ghi
số gốc để nhân.

| khoá                       | nội dung                                                                  | ghi chú                                                 |
| -------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------- |
| `school`                   | `{ id, name, district }` của trường đang đăng nhập                        | một trường duy nhất                                     |
| `snapshot.takenMinutesAgo` | ảnh chụp cách đây bao nhiêu phút                                          | **độ lệch**, không ghim ngày (`structure.md` mục 4)     |
| `snapshot.windowDays`      | cửa sổ tích luỹ của các chỉ số "trong kỳ", đếm ngược từ lúc chụp          | 30 — hiện trên dải ảnh chụp                             |
| `snapshot.everyMinutes`    | nhịp chụp của Trục                                                        | 60 — để màn nói được bao giờ có ảnh mới                 |
| `metrics[]`                | 23 chỉ số: `id · group · label · description · <giá trị> · unit? · note?` | `description` = cột _Diễn giải_, `note` = cột _Ghi chú_ |

Khoá giá trị theo `kind`: `flag` → `flag` · `count` → `value` + `unit` ·
`ratio` → `value` + `total` · `percent` → `value` · `duration` → `minutes` ·
`hourly` → `byHour` (24 số) + `unit`.

`lms-hanoi-report-builder.ts` **không tính gì** — đọc thẳng JSON, chỉ đổi
`takenMinutesAgo` ra mốc thật bằng `shared/utils/date.ts`. Đọc JSON là biết màn
hiện số nào. Component **không** import JSON trực tiếp.

### 23 chỉ số — nội dung 4 cột của bảng

Cột _Dữ liệu_ dưới đây ghi **kiểu giá trị và đơn vị gốc**. Đơn vị trong ngoặc
**không hiện trên màn** — cột _Dữ liệu_ chỉ có một con số (xem mục 5), đơn vị
chỉ còn ở `aria-label`.

| #   | nhóm                | Tên chỉ số                   | Diễn giải                                                          | Dữ liệu             |
| --- | ------------------- | ---------------------------- | ------------------------------------------------------------------ | ------------------- |
| 1   | `connection`        | Trường đang vận hành LMS     | Trường có hệ thống LMS đang chạy và kết nối Trục hay không         | `flag`              |
| 2   | `connection`        | Cam kết chia sẻ học liệu     | Trường đã ký cam kết chia sẻ học liệu lên Trục hay chưa            | `flag`              |
| 3   | `accounts`          | Tổng tài khoản GV            | Số tài khoản giáo viên trường đã tạo trên hệ thống                 | `count` · tài khoản |
| 4   | `accounts`          | Tổng tài khoản HS            | Số tài khoản học sinh trường đã tạo trên hệ thống                  | `count` · tài khoản |
| 5   | `accounts`          | GV đã kích hoạt              | Số GV đã đăng nhập lần đầu và đổi mật khẩu, trên tổng tài khoản GV | `ratio` · / tổng GV |
| 6   | `accounts`          | HS đã kích hoạt              | Số HS đã đăng nhập lần đầu và đổi mật khẩu, trên tổng tài khoản HS | `ratio` · / tổng HS |
| 7   | `daily`             | GV hoạt động trong ngày      | Số GV có ít nhất một thao tác trên hệ thống trong ngày             | `count` · GV        |
| 8   | `daily`             | HS hoạt động trong ngày      | Số HS có ít nhất một thao tác trên hệ thống trong ngày             | `count` · HS        |
| 9   | `daily`             | HS trực tuyến theo giờ       | Số HS trực tuyến ở từng khung giờ; ô hiện đỉnh và giờ đạt đỉnh     | `hourly` · HS       |
| 10  | `online-teaching`   | Số tiết học trực tuyến       | Số tiết dạy trực tuyến đã diễn ra trong kỳ                         | `count` · tiết      |
| 11  | `online-teaching`   | Tỷ lệ hoàn thành bài         | Số bài đã nộp trên tổng số bài được giao trong kỳ                  | `percent`           |
| 12  | `online-teaching`   | Tỷ lệ tham gia học online    | Số HS vào lớp trực tuyến trên tổng số HS được xếp lớp              | `percent`           |
| 13  | `online-teaching`   | Số lần tổ chức kiểm tra      | Số lượt tổ chức kiểm tra / thi trên hệ thống trong kỳ              | `count` · lần       |
| 14  | `shared-material`   | Số học liệu chia sẻ lên Trục | Số học liệu trường đã đẩy lên Trục LMS Hà Nội                      | `count` · học liệu  |
| 15  | `shared-material`   | Số GV chia sẻ học liệu       | Số GV có ít nhất một học liệu chia sẻ lên Trục                     | `count` · GV        |
| 16  | `shared-material`   | Câu hỏi đóng góp ngân hàng   | Số câu hỏi GV đóng góp vào ngân hàng câu hỏi dùng chung            | `count` · câu hỏi   |
| 17  | `shared-material`   | Học liệu GV chia sẻ lên Sở   | Số học liệu được duyệt và chuyển tiếp lên kho của Sở               | `count` · học liệu  |
| 18  | `teacher-authoring` | Số học liệu GV biên soạn     | Số học liệu GV tự biên soạn trên hệ thống trong kỳ                 | `count` · học liệu  |
| 19  | `teacher-authoring` | Số bài kiểm tra GV đã tạo    | Số đề kiểm tra GV tạo trong kỳ, gồm cả đề chưa giao                | `count` · bài       |
| 20  | `teacher-authoring` | Số bài tập GV đã giao        | Số bài tập GV đã giao cho lớp trong kỳ                             | `count` · bài       |
| 21  | `teacher-authoring` | Thời lượng GV hoạt động      | Tổng thời gian GV thao tác trên hệ thống trong kỳ                  | `duration` · phút   |
| 22  | `student-activity`  | Số bài tập / bài thi đã nộp  | Số lượt HS nộp bài tập hoặc bài thi trong kỳ                       | `count` · lượt nộp  |
| 23  | `student-activity`  | Thời lượng HS học trực tuyến | Tổng thời gian HS học trực tuyến trong kỳ                          | `duration` · phút   |

`id` của từng chỉ số là dạng kebab tiếng Anh của tên: `lms-operating` ·
`share-commitment` · `teacher-accounts` · `student-accounts` · `teacher-activated` ·
`student-activated` · `teacher-active-today` · `student-active-today` ·
`student-online-by-hour` · `online-lessons` · `task-completion-rate` ·
`online-join-rate` · `exam-sessions` · `material-pushed-hub` · `teachers-sharing` ·
`questions-contributed` · `material-pushed-doe` · `material-authored` ·
`tests-created` · `assignments-given` · `teacher-active-duration` · `submissions` ·
`student-learning-duration`.

Bảy nhãn nhóm hiện trên bảng: **Kết nối Trục · Tài khoản · Hoạt động trong ngày ·
Dạy – học trực tuyến · Học liệu chia sẻ · Giáo viên biên soạn · Học sinh**.

> Gom nhóm làm **hai dòng đổi chỗ** so với danh sách gốc: "Câu hỏi đóng góp ngân
> hàng" và "Học liệu GV chia sẻ lên Sở" (gốc ở vị trí 19–20) lên nhóm _Học liệu
> chia sẻ_. Xem mục 6 — chờ người dùng xác nhận.

### Cột _Ghi chú_ chứa gì

**Cột này trống cả 23 dòng.** Người dùng xoá hết ghi chú mẫu khỏi JSON ngày
2026-11-11, rồi bỏ nốt ghi chú suy ra ("Đỉnh lúc 20:00") cùng ngày.

Khoá `note` vẫn còn trong kiểu và builder vẫn đọc nếu có — cột giữ chỗ sẵn cho
khi backend thật trả ghi chú. Không có hàm nào tự sinh ghi chú nữa.

### Kiểu — `shared/models/lms-hanoi-report.types.ts`

```ts
export type LmsMetricValue =
  | { kind: 'flag'; value: boolean }
  | { kind: 'count'; value: number; unit: string }
  | { kind: 'ratio'; value: number; total: number }
  | { kind: 'percent'; value: number }
  | { kind: 'duration'; minutes: number }
  | { kind: 'hourly'; byHour: number[]; unit: string }; // 24 phần tử

export interface LmsMetric {
  id: string;
  group: LmsMetricGroupId;
  /** Cột 1 — Tên chỉ số. */
  label: string;
  /** Cột 2 — Diễn giải: cách tính, phạm vi tính. */
  description: string;
  /** Cột 3 — Dữ liệu. */
  value: LmsMetricValue;
  /** Cột 4 — Ghi chú; bỏ trống thì ô trống. */
  note?: string;
}
```

### Phủ đủ trạng thái

- `flag` **cả hai nhánh**: `lms-operating` = Có, `share-commitment` = Không.
- `percent` đủ **3 tông** của `completionTone()` (tốt / trung bình / yếu).
- Cột _Ghi chú_: trống cả 23 dòng — nhánh "có ghi chú" chỉ xuất hiện khi nối backend thật.
- Ảnh chụp **mới hơn nhịp chụp** (14 phút < 60 phút) — mẫu không bày ra ảnh đã quá hạn.
- `hourly`: có khung giờ bằng 0 (đêm) và một đỉnh rõ.
- `description` dài nhất ≈ 70 ký tự → kiểm xuống dòng không vỡ bảng.

Không có trạng thái "đang tải" / "lỗi mạng" (`structure.md` mục 4).

## 4. Bố cục

### 4a. Khối → component olkit

Bốn cột: **Tên chỉ số · Diễn giải · Dữ liệu · Ghi chú**.

| khối                | phần tử                                                                                                                        | component olkit                     | olkit thiếu gì |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- | -------------- |
| Tiêu đề trang       | tên màn + mô tả, KHÔNG nhãn trạng thái                                                                                         | `app-page-header`                   |                |
| Dải cập nhật        | MỘT hàng: tên trường · "Cập nhật HH:MM · DD/MM/YYYY" (quận ẩn từ 2026-11-12)                                                   | chữ + `ol-icon`                     |                |
| Bảng — khung        | 4 cột                                                                                                                          | `ol-table` + `ol-table-row`         |                |
| Bảng — đầu bảng     | **bậc nổi 1**: nền `bg-brand-strong`, chữ trắng đậm in hoa                                                                     | `<thead>` trong `ol-table`          |                |
| Bảng — tiêu đề nhóm | **bậc nổi 2**: 7 hàng gộp ô, nền `bg-brand-soft` + viền `border-brand-subtle`, chữ `text-sm` đậm `text-fg-brand-strong`        | `<tr><th colspan>` trong `ol-table` |                |
| Cột 1 _Tên chỉ số_  | nhãn, đậm, không xuống dòng giữa từ                                                                                            | chữ                                 |                |
| Cột 2 _Diễn giải_   | câu giải thích, chữ nhạt, xuống dòng tự do                                                                                     | chữ                                 |                |
| Cột 3 _Dữ liệu_     | **23/23 ô là badge**, ruột badge là MỘT con số; ô canh phải, `tabular-nums` ở `<td>`; `aria-label` giữ mẫu số, đơn vị, phút lẻ | `ol-badge` size `sm`                |                |
| Cột 3 — màu badge   | cờ `success`/`gray`; `percent` theo `percentTone()`; `count`/`ratio`/`duration`/`hourly` để `gray`                             | `ol-badge`                          |                |
| Cột 4 _Ghi chú_     | chuỗi tự do, chữ nhạt; trống thì bỏ trắng                                                                                      | chữ                                 |                |
| Rỗng                | trường chưa kết nối Trục                                                                                                       | `app-page-state`                    |                |

**Không phân trang.** `structure.md` mục 8 ghi bảng = `ol-table` + `ol-pagination`,
nhưng bảng này cố định 23 dòng chia 7 nhóm — phân trang sẽ cắt nhóm làm đôi.

**Không có bộ lọc.** Màn chỉ gồm tiêu đề · dải trường · bảng. Kỳ báo cáo **cố
định 30 ngày** (hằng `REPORT_PERIOD` trong `lms-hanoi-report.ts`), không có
`ol-segmented` chọn kỳ — người dùng bỏ hàng bộ chọn ngày 2026-11-11. Tầng dữ
liệu vẫn nhận kỳ làm tham số (`buildLmsReport(period)`, `LMS_PERIODS` đủ bốn kỳ),
nên gắn lại bộ chọn chỉ là thêm thẻ vào template.

### 4b. Responsive

Bốn cột cần ≈ 680px. Hẹp hơn thì **gộp xuống hai cột**: _Diễn giải_ và _Ghi chú_
xếp dưới tên chỉ số trong ô đầu, còn lại là cột _Dữ liệu_.

| khối         | 375px                                   | 768px (menu trái, khối < 680px) | 1024px   | 1440px   |
| ------------ | --------------------------------------- | ------------------------------- | -------- | -------- |
| Bảng         | 2 cột, Diễn giải + Ghi chú xếp dưới tên | **2 cột**                       | 4 cột    | 4 cột    |
| Dải cập nhật | xuống dòng, mốc xuống hàng riêng        | một hàng                        | một hàng | một hàng |

Ngưỡng dùng `@container` (`@[680px]`) — **không** `sm:`/`md:` của cửa sổ
(`structure.md` mục 10). Đo 2026-11-11: ở cửa sổ **768px** khung app đã hiện menu
trái nên cột nội dung còn dưới 680px và bảng **vẫn ở dạng 2 cột**; chỉ từ
**1024px** mới đủ chỗ cho 4 cột. Lấy `md:` của cửa sổ làm ngưỡng thì bảng vỡ
đúng ở 768px.

### 4c. Trạng thái rỗng

| vùng        | khi nào rỗng                    | hiện gì                                                |
| ----------- | ------------------------------- | ------------------------------------------------------ |
| Cả bảng     | `lms-operating` = Không         | `app-page-state` "Trường chưa kết nối Trục LMS Hà Nội" |
| Ô _Ghi chú_ | luôn luôn (mẫu không có `note`) | ô trống (không "—", tránh rối 23 dòng)                 |
| Ô _Dữ liệu_ | `hourly` toàn 0                 | `0` — chỉ số bằng 0 vẫn là một con số                  |

## 5. Quyết định đã chốt

- 2026-11-11 — Mỗi dòng = một chỉ số, phạm vi một trường (người dùng chốt).
- 2026-11-11 — **Dữ liệu là MỘT ảnh chụp theo thời gian** (người dùng chốt).
  Trục chụp 23 chỉ số tại một thời điểm rồi đẩy sang; màn hiện đúng ảnh đó.
  Kéo theo ba thay đổi:
  - **Builder không tính gì nữa.** Bỏ `periodFactors`, `scale`, `base`, hàm
    `jitter()`. JSON ghi giá trị THẬT, đọc JSON là biết màn hiện số nào — bản
    trước nhân `base × hệ số × jitter` nên phải chạy mới biết.
  - **Bỏ `LmsPeriodKey` và `LMS_PERIODS`.** Ảnh chụp không có khái niệm "chọn
    kỳ": cửa sổ tích luỹ là thuộc tính CỦA ảnh (`snapshot.windowDays`), do Trục
    quyết, không phải thứ giao diện chọn.
  - **Số trên màn giữ nguyên** so với bản trước (bản trước đang hiện kỳ 30 ngày,
    ảnh chụp lấy đúng bộ số đó) nên không có thay đổi hiển thị nào ngoài dải đầu.
- 2026-11-11 — **Cột _Ghi chú_ trống cả 23 dòng** (người dùng yêu cầu, hai
  bước trong cùng ngày): trước xoá hết ghi chú mẫu khỏi JSON, sau bỏ nốt ghi
  chú suy ra ("Đỉnh lúc 20:00") và hàm `derivedNote()`.
  - Khoá `note` **giữ nguyên** trong kiểu và builder vẫn đọc nếu có — cột giữ
    chỗ sẵn cho khi backend thật trả ghi chú.
  - Không còn hàm nào tự sinh ghi chú: cột chỉ lấy từ JSON.
- 2026-11-11 — **Thời lượng tính bằng PHÚT** (người dùng yêu cầu): "44.232
  phút" thay "737 giờ". Giữ chữ "phút" vì con số trần không nói được nó là giờ
  hay phút.
  - Bản trước làm tròn **xuống** giờ nên rụng mất phút lẻ (737 giờ 12 phút →
    737 giờ). Để nguyên phút thì số trên màn là số thật, không mất gì.
  - `aria-label` cũng đổi theo thành phút: trước đây nó giữ dạng giờ/phút để
    bù phần bị làm tròn, nay không còn gì để bù, mà cho trình đọc màn hình nghe
    một con số khác mắt thường thấy thì hại nhiều hơn lợi.
  - `formatDuration()` đổi tên thành `formatMinutesValue()` và bỏ phần quy giờ.
- 2026-11-11 — **Dải cập nhật rút còn MỘT hàng** (người dùng yêu cầu): tên
  trường · `Cập nhật HH:MM · DD/MM/YYYY` (quận đã ẩn — dòng comment trong template).
  - Mốc có **GIỜ** chứ không chỉ ngày: Trục chụp mỗi giờ nên "11/11/2026" không
    đủ để biết đang xem ảnh nào. 23 con số không kèm mốc thời gian thì người xem
    mặc định là "bây giờ" rồi đi hỏi sao số trên màn khác số họ vừa đếm tay.
  - Nhãn là **"Cập nhật"**, không phải "Ảnh chụp" — người dùng chốt. Icon đổi
    theo từ máy ảnh sang mũi tên làm mới cho khớp nhãn.
  - **Bỏ hàng phụ** (độ cũ · cửa sổ tích luỹ · nhịp chụp). Kéo theo: xoá
    `formatMinutesAgo()` và `formatSnapshotEvery()` cùng spec của chúng — không
    còn ai gọi, giữ lại chỉ làm người đọc sau tưởng màn có hiện độ cũ.
  - `snapshot.windowDays` và `snapshot.everyMinutes` **giữ nguyên** ở tầng dữ
    liệu (chúng là thuộc tính thật của ảnh chụp, Trục sẽ trả về) nhưng không
    hiện trên màn. Hệ quả: khoản nợ "kỳ 30 ngày không hiện ở đâu" **mở lại** —
    xem mục 6.
- ~~2026-11-12 — Nhãn BETA ở đầu trang~~ — **hết hiệu lực cùng ngày**: người
  dùng bỏ nhãn. Đầu trang màn này nay KHÔNG đeo nhãn nào; ca kiểm ở cả bảng
  spec lẫn e2e đổi sang gác chiều ngược lại để nhãn không lặng lẽ quay lại.
  - Slot `[badge]` của `app-page-header` **giữ nguyên**: nó là chỗ cắm dùng
    chung, không riêng màn này. Slot rỗng thì `ng-content` không vẽ phần tử
    nào nên `gap-2` cũng không chừa khoảng trống bên trái tiêu đề — ca
    "màn không có nhãn thì hàng tiêu đề chỉ có đúng h1" ở `page-header.spec.ts`
    gác điều đó, và nay chính màn này là ca dùng thật của nhánh rỗng.
- 2026-11-12 — **Cột _Dữ liệu_ hết thảy là badge** (người dùng yêu cầu). Trước
  đó chỉ hai dòng cờ là `ol-badge`, 21 dòng còn lại là chữ trần — cột vẫn hai
  hình dạng nên dò dọc còn vấp. Nay `metricBadge()` trả badge cho MỌI kiểu,
  nhãn vẫn là chuỗi của `metricFigure()` nên chữ trên màn không đổi.
  - **Màu**: cờ `success`/`gray`; `percent` theo `percentTone()` (ngưỡng
    `LMS_PERCENT_THRESHOLDS`, bốn tên tông trùng luôn tên màu badge);
    `count`/`ratio`/`duration`/`hourly` để `gray` — số đếm trần không có
    ngưỡng tốt/xấu, và `ratio` hiện tử số nên tô theo phần trăm ẩn phía sau
    thì màu nói một đằng số nói một nẻo.
  - `tabular-nums` dời từ `<span>` lên `<td>` để badge bên trong kế thừa;
    `aria-label` vẫn ở `<td>`, không mất gì với trình đọc màn hình.
  - Template bỏ hẳn nhánh `@else` chữ trần, nên `metricBadge()` trả `null` là
    ô trống.
- 2026-11-11 — Bốn cột **Tên chỉ số · Diễn giải · Dữ liệu · Ghi chú** (người dùng
  chốt). _Diễn giải_ là cột thật, không phải `ol-tooltip`; **bỏ** cột so sánh kỳ
  trước và cột biến động của bản nháp trước.
- 2026-11-11 — Bỏ `ol-pagination` dù mục 8 `structure.md` yêu cầu: 23 dòng cố định, 7 nhóm.
- 2026-11-11 — **Cột _Dữ liệu_ chỉ còn con số** (người dùng yêu cầu). Bỏ
  `ol-badge` của ô Có/Không và `ol-progress` của ô tỷ lệ — sáu kiểu giá trị ra
  sáu kiểu ô thì dò dọc 23 dòng không được. Canh phải + `tabular-nums` cho chữ
  số thẳng cột.
  - **Bỏ luôn đơn vị lặp lại tên chỉ số**: "Tổng tài khoản GV" đã nói đơn vị là
    tài khoản, nhắc "2.450 tài khoản" ở mọi dòng chỉ làm cột khó dò.
  - **Giữ đơn vị ở hai chỗ con số tự nó vô nghĩa**: `%` và `giờ/phút`.
  - **Đơn vị không mất với trình đọc màn hình**: `aria-label` của ô giữ chuỗi
    đầy đủ qua `metricValueText()` ("120 / 128 (94%)").
  - Muốn trả đơn vị lại lên màn thì đổi `metricFigure()` sang `metricValueText()`
    trong `metric-table.ts` — một dòng.
- 2026-11-11 — **Cột _Dữ liệu_ rút xuống MỘT con số** (người dùng yêu cầu, vòng 2):
  - `ratio` bỏ mẫu số, chỉ còn tử số: "120 / 128" → "120". Mẫu số 128 đã là
    một dòng riêng của bảng ("Tổng tài khoản GV") nên viết kèm là chép lại số
    của dòng khác, và làm cột không dò dọc được.
  - `duration` làm tròn **xuống giờ**: "737 giờ 12 phút" → "737 giờ". Ở thang
    hàng trăm giờ thì 12 phút là nhiễu. Phút lẻ còn ở `aria-label`.
  - Đổi lại thì sửa `metricFigure()` — mọi thông tin bỏ đi đều còn trong
    `metricValueText()`, không mất dữ liệu.
- 2026-11-11 — **Hai chỉ số Có/Không trở lại dạng badge** (người dùng yêu cầu).
  Chúng là TRẠNG THÁI, không phải số liệu: để chung cột canh phải với các con
  số thì mắt đọc lướt tưởng là số. `metricBadge()` trả `null` cho mọi kiểu
  khác, nên badge không lan sang dòng số.
- 2026-11-11 — **Đầu bảng thành bậc nổi thứ nhất** (người dùng yêu cầu): nền
  `bg-brand-strong` + chữ trắng, thay `bg-neutral-secondary` + chữ nhạt. Ba bậc
  nổi từ đậm xuống nhạt: **đầu bảng › tiêu đề nhóm › hàng dữ liệu**. Đổi bậc nào
  thì giữ nguyên thứ tự này, nếu không hai bậc trên tranh chỗ nhau.
- ~~2026-11-11 — Giờ đỉnh dời sang _Ghi chú_~~ — **hết hiệu lực cùng ngày**:
  người dùng bỏ cả ghi chú "Đỉnh lúc 20:00" lẫn đoạn diễn giải "ô hiện số lúc
  đông nhất trong ngày". Giờ đạt đỉnh nay **chỉ còn ở `aria-label`**
  ("412 HS · lúc 20:00") — chỗ duy nhất giữ thông tin bị lược khỏi màn.
- 2026-11-11 — **Hàng tiêu đề nhóm nổi hơn** (người dùng yêu cầu): nền
  `bg-brand-soft` thay `bg-neutral-secondary`, viền trên dưới `border-brand-subtle`,
  chữ `text-sm` (was `text-xs`) và `text-fg-brand-strong`. Phần đầu bảng đổi sang
  nền trung tính để nhóm là thứ nổi nhất trong bảng, không phải hàng tiêu đề cột.
- 2026-11-11 — **Sáu kiểu dữ liệu quy về BA hình dạng ô** (`flag` → badge;
  `count`/`duration`/`hourly` → chữ; `ratio`/`percent` → thanh + số) nên template
  chỉ `@switch` ba nhánh. Xem `type MetricCell` trong `metric-table.ts`.
- 2026-11-11 — **Bỏ hẳn hàng bộ chọn kỳ** (người dùng yêu cầu). Kỳ cố định **30
  ngày** qua hằng `REPORT_PERIOD`, không phải Hôm nay: mở màn lúc sáng sớm thì
  gần hết chỉ số bằng 0 và người xem tưởng Trục hỏng. Giữ `buildLmsReport(period)`
  và `LMS_PERIODS` ở tầng dữ liệu để gắn lại bộ chọn không phải viết lại.
- 2026-11-11 — **Màn không còn `signal()`/`computed()`.** Bỏ bộ chọn thì không
  còn nguồn thay đổi nào; dữ liệu đọc JSON đồng bộ nên tính MỘT lần lúc khởi
  tạo. Giữ signal cho có chỉ là lớp vỏ.
- ~~2026-11-11 — `ol-segmented` không dùng `fullWidth`~~ — **hết hiệu lực** từ
  khi bỏ bộ chọn. Giữ lại vì số đo còn dùng được nếu gắn bộ chọn trở lại:
  `fullWidth` chia đều bốn ô nên "Niên khoá" (cần 58px) chỉ được 43px ở 320px và
  57px ở 375px — cắt chữ ở cả hai mốc; để ô tự co theo chữ thì cụm rộng 310px,
  không cắt ở mốc nào, riêng 320px rãnh cuộn 22px trong chính nó.

### Số đo responsive thật — 2026-11-11, Chromium, `localhost:4201/onluyenv4/lms-hanoi-report`

| bề ngang | tràn ngang | dòng | ô hiện mỗi dòng | phần tử ra ngoài khung |
| -------- | ---------- | ---- | --------------- | ---------------------- |
| 320px    | 0px        | 23   | 2               | không                  |
| 375px    | 0px        | 23   | 2               | không                  |
| 768px    | 0px        | 23   | 2               | không                  |
| 1024px   | 0px        | 23   | 4               | không                  |
| 1280px   | 0px        | 23   | 4               | không                  |
| 1440px   | 0px        | 23   | 4               | không                  |
| 1920px   | 0px        | 23   | 4               | không                  |

Lỗi console: **không có**. Đếm "ra ngoài khung" bỏ qua phần tử nằm trong khối
cuộn ngang — cùng cách đo `onluyenv4-homeroom.spec.ts`.

**Bẫy khi đo lại:** phải đặt viewport **trước** `goto` và nạp lại từng mốc. Thu
nhỏ cửa sổ rồi đo ngay trên trang đang mở thì truy vấn khối (`@container`) chưa
kịp tính lại — đo ra 101px tràn ảo ở 320px, trong khi nạp mới cùng bề ngang ra 0px.

## 6. Còn nợ

1. **Bỏ so sánh kỳ trước.** Bộ cột mới không còn chỗ cho "Kỳ trước" và "Biến
   động". Nếu vẫn cần nhìn xu hướng thì cách rẻ nhất là nhét vào cột _Ghi chú_
   ("so kỳ trước +14") — cần người dùng xác nhận.
2. **Cửa sổ tích luỹ không hiện ở đâu trên màn** — khoản nợ này XONG rồi lại MỞ
   trong cùng ngày 2026-11-11: hàng phụ từng hiện "Tích luỹ 30 ngày gần nhất",
   nhưng người dùng bỏ hàng phụ. Hiện **14/23 diễn giải nói "trong kỳ"** mà màn
   không nói kỳ là bao lâu. Dữ liệu vẫn có sẵn (`snapshot.windowDays`), chỉ cần
   chỗ để hiện. Ba lối rẻ nhất, chờ người dùng chọn:
   - thêm một mẩu vào chính dải cập nhật, cạnh mốc giờ;
   - đổi chữ "trong kỳ" trong 14 diễn giải thành "trong 30 ngày";
   - thêm một dòng chú thích nhỏ dưới bảng.
3. **Thành phần ngoài bảng chưa chốt.** Người dùng chọn "Other" cho câu hỏi về thẻ
   KPI / xuất Excel / biểu đồ mà chưa kèm nội dung → bản này **chỉ có bảng**. Thẻ
   KPI (`app-report-kpi-card` đã có), xuất Excel (`shared/utils/xlsx.ts` đã có
   `buildXlsx`), biểu đồ (`ol-chart`) đều làm thêm được.
4. **"HS trực tuyến theo giờ"** là chuỗi 24 điểm, không gọn trong một ô bảng. Bản
   này hiện đỉnh + giờ đỉnh. Muốn thấy đường 24h thì cần `ol-chart` trong
   `ol-modal` mở từ dòng đó, hoặc một khối biểu đồ riêng → chốt sau.
5. **Thứ tự 23 chỉ số**: gom 7 nhóm làm 2 dòng đổi chỗ (xem mục 3). Giữ đúng thứ
   tự gốc, hay gom nhóm?
   4b. **Chưa tách nhánh.** `structure.md` mục 7 bước 1 đòi nhánh
   `future/onluyenv4/lms-hanoi-report`; màn này dựng thẳng trên `hungth-dev` vì
   hai thay đổi trước (mục menu + route) đã nằm sẵn ở đó chưa commit.
   4c. **Nút "Tạo mã QR" của khung app đè lên bảng** ở cửa sổ 768–1024px: nó neo
   cứng `left: 1200px` nên ở 768px nằm ngoài khung nhìn, ở 1024–1280px đè lên
   vùng bảng. Lỗi CÓ SẴN, hiện y hệt trên `/onluyenv4/home-students`; nguồn ở
   `src/app/components/qr-floating-button/`, ngoài module onluyenv4 nên không
   sửa ở đây (`structure.md` mục 1).
6. **Nội dung cột _Diễn giải_** ở mục 3 là bản tôi soạn theo cách hiểu thông
   thường — cần người nắm nghiệp vụ Trục LMS Hà Nội soát lại cách tính từng chỉ số.
7. **"Cam kết chia sẻ học liệu"**: có/không, hay còn cần ngày cam kết?
8. **Nguồn số thật**: Trục LMS Hà Nội có API không, trường đẩy hay Trục kéo? Hiện
   dùng JSON mẫu như mọi màn khác.
9. **Chưa có Figma** — dựng theo mẫu bảng `/onluyenv4/reports`.

## 7. Test

**67 ca unit + 14 ca e2e, chạy 2026-11-11 đều xanh.**

| file                                              | gác gì                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core/data/lms-hanoi-report-builder.spec.ts`      | đủ 23 chỉ số, id không trùng, xếp liền nhau theo nhóm; `label` + `description` không rỗng; đủ 6 kiểu; cả hai nhánh Có/Không; **KHÔNG còn ghi chú mẫu nào trong JSON**; **lấy thẳng số trong JSON, không nhân hệ số nào**; tỷ lệ giữ cả tử lẫn mẫu; chuỗi 24 giờ đủ 24 số có đỉnh ở 20:00; tử số không vượt mẫu số; không số âm; cùng mốc đồng hồ ra cùng ảnh. `lmsSnapshot`: **mốc chụp suy từ đồng hồ, không ghim ngày** (đổi đồng hồ thì mốc trôi theo); ảnh mới hơn nhịp chụp                                                                                                                                                                    |
| `shared/utils/lms-hanoi-report-format.spec.ts`    | định dạng 6 kiểu; `metricFigure` bỏ đơn vị, tỷ lệ ra tử số, **thời lượng để nguyên phút**; `formatMinutesValue` không quy ra giờ và 0 phút vẫn ra "0 phút"; `formatSnapshotTime` có GIỜ và đệm số 0; `metricBadge` trả badge cho MỌI kiểu, nhãn lấy từ `metricFigure`, phần trăm tô theo ngưỡng còn số đếm để `gray`, không kiểu nào trả `null`; mẫu số 0 không chia cho 0; `0 phút` không thành "—"; `hourly` ra đúng đỉnh + giờ đỉnh, chuỗi toàn 0 thì báo "Chưa có HS trực tuyến"; 4 tông và điểm ngay tại ngưỡng; `isLmsConnected` cả hai nhánh + khi thiếu chỉ số                                                                              |
| `pages/lms-hanoi-report/metric-table.spec.ts`     | 23 dòng + 7 hàng tiêu đề nhóm đúng thứ tự; mỗi dòng đủ **4 ô**; nhóm rỗng không để lại hàng tiêu đề; KHÔNG còn `ol-progress`; `ol-badge` ĐÚNG 23 cái — mỗi ô dữ liệu đúng một badge, không ô nào chữ trần; ruột badge là một con số, không mẫu số không đơn vị; đầu bảng nền brand đậm chữ trắng; ô dữ liệu canh phải + `tabular-nums`; `aria-label` vẫn giữ đơn vị; giờ đỉnh nằm ở Ghi chú; hàng tiêu đề nhóm có nền brand, chữ to và đậm hơn; Diễn giải vừa ở cột 2 vừa lặp trong ô đầu; cột _Ghi chú_ trắng cả 23 dòng; thời lượng ra phút; giờ đỉnh chỉ còn ở `aria-label`; lớp `@[680px]` và `@container` còn nguyên; không có `ol-pagination` |
| `pages/lms-hanoi-report/lms-hanoi-report.spec.ts` | tiêu đề + 23 dòng; dải cập nhật có tên trường, **mốc cập nhật kèm giờ**, không hiện quận; KHÔNG còn hàng phụ (độ cũ · tích luỹ · nhịp chụp); **không còn `ol-segmented` và chữ "Số liệu tính theo"**; số trên bảng đúng bằng số trong ảnh chụp; mục menu Quản trị trường còn trỏ đúng màn                                                                                                                                                                                                                                                                                                                                                                      |
| `e2e/onluyenv4-lms-hanoi-report.spec.ts`          | 23 dòng chia 7 nhóm; đầu trang KHÔNG còn nhãn BETA; 4 tiêu đề cột; dải cập nhật chỉ có trường và mốc cập nhật kèm giờ, không còn hàng phụ; không còn bộ chọn kỳ và số đúng của kỳ 30 ngày (303 tiết); cột Dữ liệu toàn badge (23 cái) và ruột badge là một con số (120 chứ không 120 / 128); ba bậc nổi đầu bảng › tiêu đề nhóm › hàng dữ liệu sáng dần; 4 cột ở 1440 ↔ 2 cột ở 768 mà Diễn giải không mất; **tràn ngang bằng 0 ở cả 7 bề ngang**                                                                                                                                                                                                   |

Hai chỗ **không** kiểm được như dự tính ban đầu, đã đổi cách:

- `lms-operating = false` → `app-page-state`: dữ liệu mẫu luôn là "Có" và màn tự
  đọc builder nên không ép được giá trị. Tách thành hàm thuần `isLmsConnected()`
  và kiểm cả hai nhánh ở `lms-hanoi-report-format.spec.ts`.
- "Vào được từ menu" bằng e2e: vai chỉ là signal trong bộ nhớ
  (`AuthService.setRole`), chưa lưu đâu cả, nên trang mở bằng URL luôn hiện menu
  học sinh. Chuyển thành ca unit đọc thẳng `SCHOOL_ADMIN_MENU`.

## 8. Luật khi sửa trang này

- Bảng có đúng **4 cột: Tên chỉ số · Diễn giải · Dữ liệu · Ghi chú** — không thêm cột so sánh kỳ trước.
- Mỗi dòng bảng là **một chỉ số**, không phải một trường — màn báo cáo số liệu của riêng trường đang đăng nhập.
- _Diễn giải_ là **cột thật**, không phải `ol-tooltip`: mọi chỉ số bắt buộc có `description` không rỗng.
- _Ghi chú_ không bắt buộc; không có thì để **ô trống**, không điền "—".
- **JSON không có ghi chú mẫu** (người dùng xoá hết 2026-11-11). Thêm lại thì phải sửa ca "KHÔNG còn ghi chú mẫu nào trong JSON" ở builder spec và ca "cột Ghi chú trống trừ đúng một ô giờ đỉnh" ở bảng — đừng xoá ca, hãy đổi nó.
- **Không có hàm nào tự sinh ghi chú.** Cột _Ghi chú_ chỉ lấy từ `note` trong JSON; mẫu để trống nên cột trắng cả 23 dòng.
- **Thời lượng tính bằng PHÚT**, không quy ra giờ — cả trên màn lẫn trong `aria-label`. Đổi lại thì sửa `formatMinutesValue()` và hai ca thời lượng ở format spec + bảng spec.
- Cột _Dữ liệu_ là **badge ở cả 23 dòng** — không `ol-progress`, không ô chữ trần. Ruột badge vẫn là MỘT con số: không mẫu số, không đơn vị lặp lại tên chỉ số; tỷ lệ ra tử số, thời lượng để nguyên phút, giữ `%`.
- `metricBadge()` **không bao giờ trả `null`** — trả `null` là template rơi về nhánh chữ trần đã xoá, ô sẽ trống. Thêm kiểu giá trị mới thì thêm nhánh ở đây.
- **Màu badge chỉ mang nghĩa ở hai chỗ**: cờ Có/Không và `percent` (theo `percentTone()`). Số đếm trần để `gray` — tô màu cho chúng là bịa ra ngưỡng tốt/xấu không có. Riêng `ratio` hiện TỬ SỐ nên không tô theo phần trăm ẩn phía sau.
- Mọi thứ bỏ khỏi màn (mẫu số, đơn vị, phút lẻ) **phải còn ở `aria-label`** qua `metricValueText()`. Thêm kiểu giá trị mới thì sửa cả `metricFigure()`, `metricBadge()` lẫn `metricValueText()`.
- **Ba bậc nổi, từ đậm xuống nhạt: đầu bảng › tiêu đề nhóm › hàng dữ liệu.** Đầu bảng `bg-brand-strong` + chữ trắng, tiêu đề nhóm `bg-brand-soft` + `text-fg-brand-strong`, hàng dữ liệu nền trung tính. Đổi bậc nào thì giữ nguyên thứ tự này.
- Thêm chỉ số thì thêm vào `core/data/lms-hanoi-report.json` **và** nhóm tương ứng trong `shared/models/lms-hanoi-report.types.ts`; `metric-table.spec.ts` đếm số dòng nên phải sửa cùng lượt.
- Dữ liệu có 6 kiểu (`flag · count · ratio · percent · duration · hourly`) — thêm kiểu mới thì sửa cả union `LmsMetricValue`, `@switch` trong `metric-table.html`, và `lms-hanoi-report-format.ts`.
- Số liệu mẫu sinh theo **chỉ số thứ tự**, không `Math.random()` — tải lại phải ra cùng số.
- Mốc thời gian ghi **độ lệch** (`syncedMinutesAgo`), không ghim ngày.
- Bảng này **không có `ol-pagination`** — 23 dòng cố định chia 7 nhóm.
- Dữ liệu là **một ảnh chụp**: JSON ghi giá trị THẬT, builder KHÔNG nhân hệ số, không nội suy, không `Math.random()`. Sửa số thì sửa thẳng trong JSON.
- Mốc thời gian trong JSON luôn là **độ lệch** (`snapshot.takenMinutesAgo`), không ghim ngày — đổi ra mốc thật lúc đọc bằng `shared/utils/date.ts`.
- **Dải cập nhật là MỘT hàng**: trường · quận · "Cập nhật HH:MM · DD/MM/YYYY". Mốc phải có **GIỜ** — Trục chụp mỗi giờ, chỉ ghi ngày thì không biết đang xem ảnh nào.
- Gắn lại hàng phụ (độ cũ · cửa sổ tích luỹ · nhịp chụp) thì phải sửa hai ca đang gác việc nó vắng mặt (`lms-hanoi-report.spec.ts` và e2e) — đừng xoá ca, hãy đổi nó.
- Để mẫu **mới hơn nhịp chụp** (`takenMinutesAgo < everyMinutes`): bày ra ảnh đã quá hạn thì không ai biết màn đang đúng hay hỏng.
- Màn **không có bộ lọc nào**: chỉ tiêu đề · dải trường · bảng. Kỳ cố định 30 ngày ở hằng `REPORT_PERIOD`; đổi kỳ thì sửa hằng đó, đồng thời sửa ca "số của kỳ 30 ngày" ở hai spec.
- Gắn lại bộ chọn kỳ thì phải sửa cả hai ca đang gác việc nó vắng mặt (`lms-hanoi-report.spec.ts` và e2e) — đừng xoá ca, hãy đổi nó.
- Màn **không dùng `signal()`/`computed()`**: không còn nguồn thay đổi nào, dữ liệu tính một lần lúc khởi tạo. Thêm thứ đổi được thì mới thêm signal.
- Dưới `@[680px]` bảng còn 2 cột, Diễn giải + Ghi chú xếp dưới tên chỉ số; ngưỡng theo `@container`, không `sm:`/`md:`.

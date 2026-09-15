# Plan — đồng bộ olkit với Figma, gọn theme, dùng lại cho nhiều dự án

Ngày ghi: 2026-09-15 · Trạng thái: **đề xuất, chưa thực hiện**
Nền đo: `npx ng test olkit --watch=false` → **102 file, 1343 test xanh**.
Docs app chạy cổng **4201**, theme mặc định.

Tài liệu này trả lời bốn yêu cầu: (A) đồng bộ docs app theo lib, (B) rà Figma
xem chỗ nào thiếu/thừa, (C) gọn theme còn sáng/tối, (D) chỗ tự kiểm.
Lỗi cụ thể của 18 trang nằm ở [BUG-012](bugs/BUG-012-ra-soat-18-trang.md).

---

## A. Docs app đã dùng lib tới đâu

### Đo được

| | số | ghi chú |
|---|---|---|
| thẻ HTML trần (`button/input/select/textarea`) trong **template thật** | **18** | tất cả ở `icons-doc.component.ts` |
| thẻ trần trong **chuỗi mã mẫu** | 198 | không phải lỗi — là code minh hoạ cho người đọc |
| thẻ trần trong `.html` rời | 7 | `bottom-nav-doc` 4, `sidebar-doc` 2, `doc-example` 1 |
| `<ol-*>` trên một trang | 116 – 690 | |

Con số **506 thẻ trần** ghi ở [BUG-006 §5](bugs/BUG-006-playground-va-autocomplete.md)
nay **đã lạc hậu** — quét lại còn 18 trong template thật. Phần lớn đã dọn.

> Bài học phương pháp: quét `.html` thôi thì ra 7, tưởng sạch. Markup docs nằm
> trong `template:` của `.ts`. Và phải **tách** chuỗi mã mẫu ra khỏi template
> thật, không thì ra 216 và tưởng hỏng nặng.

### Việc

1. Đổi 18 thẻ trần trong `icons-doc` sang `ol-*` tương ứng.
2. `doc-playground` sinh mã mẫu **kèm nội dung chiếu** — hiện `ol-carousel`
   sinh ra thẻ tự đóng rỗng, `ol-dropdown` thiếu phần ruột
   (BUG-012 mục 9, 13). Đây là lỗi **chung của bộ sinh mã**, sửa một lần.
3. Bảy trang component thật còn thiếu playground: chart, collapse, **datepicker**,
   footer, kbd, range-slider, utilities.

---

## B. Đối chiếu Figma — chỗ nào thiếu, chỗ nào thừa

### B1. Token: ĐẠT

`node scripts/check-figma-token.js` → **ĐẠT**, ba tầng khớp:
155 primitive · 97 token ngữ nghĩa × 2 mode · 210 màu trong `primitives.css`.

Guard này dùng dữ liệu Figma **đóng băng** đọc thật ngày 2026-09-15 qua Plugin
API (file `lip4g3PkcupVurtCxXCkEz`, collection `Primitives` 257 biến và `Themes`
176 biến). Không phải mock — cảnh báo "chạy trên mock data" trong `CLAUDE.md`
là nói về `scripts/verify-design-system.js`, một script **khác**.

### B2. Component: 54 thứ trong code KHÔNG có node Figma

| | số |
|---|---|
| selector trong `projects/olkit/src/lib` | **104** |
| khớp 28 node Figma đã map trong tài liệu | 50 |
| **không có node Figma** | **54** |

Danh sách 54 (cần bạn quyết từng dòng — "Figma phải vẽ thêm" hay "code bỏ đi"):

**Nền tảng, gần như chắc chắn Figma PHẢI có mà tài liệu chưa map:**
`ol-button` · `ol-button-group` · `ol-card` · `ol-alert` · `ol-modal` ·
`ol-drawer` · `ol-avatar` · `ol-avatar-group` · `ol-badge` · `ol-accordion` ·
`ol-toast` · `ol-banner` · `ol-select` · `ol-input` · `ol-textarea` ·
`ol-icon` · `ol-spinner` · `ol-skeleton` · `ol-popover` · `ol-tooltip-internal`

> `ol-button` **có** node Figma (`1149:31694`, ghi trong `button-group.component.ts`
> và trong memory). Nghĩa là vấn đề là **tài liệu map thiếu**, không phải Figma
> thiếu. Phải rà lại toàn bộ 54 cái theo cách này trước khi kết luận.

**Bộ phận con của component lớn — thường không cần node riêng:**
`ol-accordion-item` · `ol-modal-header` · `ol-modal-footer` ·
`ol-drawer-header` · `ol-drawer-footer` · `ol-popover-content` ·
`ol-speed-dial-item` · `ol-step-item` · `ol-tab-item` ·
`ol-day-view` · `ol-month-view` · `ol-year-view` · `ol-toast-container`

**Tiện ích / kỹ thuật — nhiều khả năng KHÔNG cần vẽ Figma:**
`ol-backdrop` · `ol-clipboard` · `ol-command` · `ol-empty` · `ol-helper` ·
`ol-kbd` · `ol-label` · `ol-scroll-area` · `ol-separator` · `ol-icon-shape`

**Cần bạn quyết rõ (code có, Figma chưa rõ):**
`ol-collapse` · `ol-download-app-button` · `ol-file-input` · `ol-footer` ·
`ol-input-counter` · `ol-otp-input` · `ol-rich-text-editor` · `ol-speed-dial` ·
`ol-tag-input` · `ol-chat-container`

### B3. Việc

1. **Rà lại bảng map.** `.trae/skills/verify-figma-design-system/SKILL.md` chỉ
   liệt 28 node, thiếu hẳn button/card/alert/modal… trong khi những cái đó có
   node thật. Cập nhật bảng trước, rồi mới nói được cái nào Figma thiếu.
2. Sau khi bảng đủ, chạy đối chiếu **hai chiều** cho từng component: đủ ma trận
   variant, liệt kê cả "Figma thiếu" lẫn "code thiếu" (nguyên tắc đã ghi trong
   memory — đừng rút luật từ nửa danh sách).
3. Kết quả ghi thành `documents/FIGMA-THIEU-CODE-THUA.md` để bạn vẽ bổ sung.

---

## C. Gọn theme — bỏ 4 theme phụ, giữ Ôn Luyện sáng/tối

### Hiện trạng

| theme | dòng trong `tokens.css` | khối |
|---|---|---|
| `minimal` | 159 | 359-437 + 439-521 (dark) |
| `enterprise` | 159 | 523-601 + 603-685 |
| `playful` | 161 | 687-766 + 768-851 |
| `mono` | 161 | 853-932 + 934-1014 |
| **tổng** | **640** | trên tổng 1014 dòng của file |

Nghĩa là **63% `tokens.css` là theme sẽ bỏ**.

Điểm tham chiếu ngoài `tokens.css` rất ít:

| nơi | gì |
|---|---|
| [layout.ts:103-106](../src/app/modules/layout/layout.ts#L103) | 4 mục trong danh sách chọn theme |
| [layout.ts:367-369](../src/app/modules/layout/layout.ts#L367) | `setAttribute('data-theme', …)` — **giữ lại**, cần cho tiểu học sau này |
| [index.html:26](../src/index.html#L26) | đọc theme đã lưu — giữ |
| `bat-dau-doc.component.ts:61-62` | đoạn docs hướng dẫn `data-theme = 'minimal'` |

### Việc

1. Xoá 640 dòng bốn khối theme trong `tokens.css`.
2. Xoá 4 mục ở `layout.ts:103-106`; giữ nguyên cơ chế `data-theme` — **đây là
   đường vào cho theme tiểu học sau này**, đừng gỡ.
3. Sửa đoạn docs ở `bat-dau-doc` sang ví dụ khác.
4. Dọn localStorage cũ: người dùng đang lưu `theme = 'playful'` sẽ rơi vào
   trạng thái không có token. Thêm bước chuẩn hoá: giá trị lạ → xoá attribute.
5. Chạy `check:tokens` + `check-figma-token` lại sau khi xoá.

**Rủi ro cần đo trước khi xoá:** theme `minimal` đặt mọi radius = 0. Nếu có ai
đang xem ở theme đó, mọi phép đo bo góc trước đây đều sai lệch — đã ghi thành
bài học trong memory. Sau khi xoá thì rủi ro này biến mất.

### Chuẩn bị cho theme tiểu học

Giữ đúng cấu trúc hiện tại: một khối `[data-theme='tieu-hoc']` + một khối
`.dark[data-theme='tieu-hoc']`, override **token ngữ nghĩa**, không override
primitive. Đó là lý do giữ nguyên cơ chế `data-theme` ở mục 2.

---

## D. Chỗ tự kiểm

### Đã tạo trong đợt này

[`scripts/check-dong-bo-lib.js`](../scripts/check-dong-bo-lib.js) — gác 4 nhóm
lỗi tĩnh, hiện báo **25 chỗ**:

| nhóm | bắt gì | số |
|---|---|---|
| A | nút đóng dùng icon có viền (`close-circle`) | 5 |
| B | hai nút đóng chồng nhau (drawer) | 1 |
| C | `<ol-icon size="...">` hằng số trong component có input `size` | 18 |
| D | binding vị trí thiếu một trục (avatar `top-right`) | 1 |

Guard có **đối chứng dương**: quét 0 template thì `exit 2` kèm "LỖI GUARD",
không im lặng báo sạch. Hai sai dương đã loại trong lúc viết (nav-dropdown căn
một trục là đúng; icon phụ trợ cố định cỡ là đúng).

Chưa nối vào `package.json` — chờ bạn duyệt rồi thêm `check:dong-bo`.

### Guard đã có (18 cái)

`check:tokens` · `check:tokens:docs` · `check:api` · `check:icons` ·
`check:radius:docs` · `check:api:days` · `check:binding` · `check:thu-tu` ·
`check:playground` · `check:goi` · `check:input-chet` · `check:nut-nhan` ·
`check:input-undefined` · `check:bang-api` · `check:mac-dinh` ·
`check:figma-token` · `check:kich-thuoc-nut` · `check:chuoi-viet` · `check:thang-co`

### Còn thiếu — đề xuất thêm

1. **Guard responsive.** Ba lỗi tràn trong BUG-012 (datepicker 768px, rating,
   carousel, bottom-nav) **không guard nào bắt** vì tất cả guard hiện tại đều
   đọc mã tĩnh. Cần một script chạy trình duyệt thật, quét tràn ngang ở 360 /
   768 / 1280 trên mọi route.

   > Cạm bẫy đã mắc ngay trong đợt này: `agent-browser resize` **không tồn tại**
   > (đúng cú pháp là `set viewport`). Lệnh sai không báo lỗi rõ, và cả 36 phép
   > đo đầu tiên chạy ở 1265px trong khi tôi tưởng đang đo 360px — kết quả
   > "0 tràn" là giả. Guard responsive **bắt buộc** phải in
   > `document.documentElement.clientWidth` trong từng dòng kết quả.

2. **Guard mã mẫu khớp preview.** Bắt ca `ol-carousel` sinh thẻ tự đóng rỗng
   trong khi preview có 3 slide.

3. **Guard SVG thô trong lib.** `ol-rating` còn vẽ `<svg>` tay thay vì `ol-icon`.

4. **Một lệnh gom.** `npm run check:all` chạy tuần tự, in bảng tổng kết. Hiện
   phải nhớ 19 lệnh rời.

---

## E. Dùng lib cho nhiều dự án — rào cản hiện tại

Yêu cầu "áp dụng lib cho nhiều project mà không bị lỗi". Các rào cản đo được:

1. **CSS phải nhập đúng thứ tự 5 lớp.** `primitives` → `layout` → `tokens` →
   `theme` → `isolation`. Consumer nhập sai thứ tự là hỏng token. Đã từng phát
   hành 1.0.14 **không có file CSS nào** vì đặt nhầm chỗ.
   → Đề xuất: một file `olkit.css` gộp sẵn đúng thứ tự, tài liệu chỉ nói nhập
   một dòng.

2. **`isolation.css` chỉ gác 4 nhóm** (`ol-button` 44 luật, `ol-icon` 7,
   `ol-download-app-button` 6, `.sr-only` 1 — tổng 59). Component **ngoài** danh
   sách đó sẽ vỡ hình học khi consumer có CSS reset kiểu `* { padding: 0 }`.
   → Cần quyết: mở rộng gác cho các component hay dùng (card, alert, modal,
   input), hay đổi hẳn sang `@layer` để không phụ thuộc `!important`.

3. **Icon 13.179 khoá, 4 chunk lazy** (solar 10,7 MB). Consumer chỉ dùng 20 icon
   vẫn tải cả bộ nếu chạm tới registry đó.
   → Đề xuất cơ chế đăng ký icon theo nhu cầu cho consumer.

4. **Tên file không nhất quán** — `ol-*.component.ts` và `*.component.ts` cùng
   tồn tại; `speed-dial/` chứa `OlSpeedDial` trong `speed-dial.component.ts`.
   Không phải lỗi chạy, nhưng gây nhầm khi tra cứu. `public-api.ts` là nguồn
   chuẩn duy nhất.

---

## F. Thứ tự đề xuất

| đợt | việc | vì sao trước |
|---|---|---|
| 1 | Sửa lỗi một dòng: avatar `right-0`, drawer 2 nút X | rủi ro gần bằng 0, guard đã bắt |
| 2 | Xoá 4 theme (mục C) | gỡ 640 dòng, loại luôn rủi ro đo sai radius |
| 3 | Guard responsive (mục D1) | phải có trước khi sửa 4 lỗi tràn, nếu không sửa xong không biết đã hết |
| 4 | Bốn lỗi tràn: datepicker, rating, carousel, bottom-nav | datepicker 768px hỏng nặng nhất |
| 5 | Rà lại bảng map Figma (mục B3) | cần trước khi kết luận "Figma thiếu" |
| 6 | Bộ sinh mã playground (mục A2) | sửa một lần, khỏi 2 trang |
| 7 | Rating tương tác, autocomplete gộp icon | tính năng mới, cần chốt Figma |
| 8 | Đóng gói cho consumer (mục E) | sau khi lib đã ổn định |

Mỗi đợt: test Vitest cùng lượt với code, chạy thật, báo số runner **thực sự tìm
thấy** — không báo xanh khi runner không tìm thấy gì.

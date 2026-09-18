# Plan — đồng bộ olkit với Figma, gọn theme, dùng lại cho nhiều dự án

Ngày ghi: 2026-09-15 · Cập nhật 2026-09-16 · Trạng thái: **đợt 1 xong, còn lại
là đề xuất** — xem bảng ở mục F.
Nền đo: `npx ng test olkit --watch=false` → **102 file, 1356 test xanh**
(1343 lúc mở tài liệu).
Docs app chạy cổng **4201**, theme mặc định.

Tài liệu này trả lời bốn yêu cầu: (A) đồng bộ docs app theo lib, (B) rà Figma
xem chỗ nào thiếu/thừa, (C) gọn theme còn sáng/tối, (D) chỗ tự kiểm.
Lỗi cụ thể của 18 trang nằm ở [BUG-012](bugs/BUG-012-ra-soat-18-trang.md).

---

## A. Docs app đã dùng lib tới đâu

### Đo được

|                                                                        | số        | ghi chú                                              |
| ---------------------------------------------------------------------- | --------- | ---------------------------------------------------- |
| thẻ HTML trần (`button/input/select/textarea`) trong **template thật** | **18**    | tất cả ở `icons-doc.component.ts`                    |
| thẻ trần trong **chuỗi mã mẫu**                                        | 198       | không phải lỗi — là code minh hoạ cho người đọc      |
| thẻ trần trong `.html` rời                                             | 7         | `bottom-nav-doc` 4, `sidebar-doc` 2, `doc-example` 1 |
| `<ol-*>` trên một trang                                                | 116 – 690 |                                                      |

Con số **506 thẻ trần** ghi ở [BUG-006 §5](bugs/BUG-006-playground-va-autocomplete.md)
nay **đã lạc hậu** — quét lại còn 18 trong template thật. Phần lớn đã dọn.

> Bài học phương pháp: quét `.html` thôi thì ra 7, tưởng sạch. Markup docs nằm
> trong `template:` của `.ts`. Và phải **tách** chuỗi mã mẫu ra khỏi template
> thật, không thì ra 216 và tưởng hỏng nặng.

### Việc

1. Đổi 18 thẻ trần trong `icons-doc` sang `ol-*` tương ứng. **Chưa làm.**
2. ⚠️ **LÀM ĐƯỢC 6/20** — `doc-playground` sinh mã mẫu kèm nội dung chiếu.
   Gốc rễ không phải bộ sinh mã hỏng: input `slotContent` **đã có sẵn**, chỉ
   ít trang dùng nó. Đã bù 6 trang (accordion · banner · button-group ·
   carousel · chat-bubble · tooltip) và sửa thụt lề cho nội dung nhiều dòng.

   **Quét lại 2026-09-16 phát hiện tôi đếm sót:** regex lần đầu bắt hụt, báo
   "12 component / 6 trang thiếu"; thực tế là **59 component** có `ng-content`
   và **14 trang nữa** vẫn sinh thẻ rỗng (bottom-nav · breadcrumb ·
   device-mockup · drawer · dropdown · list-group · modal · popover · sidebar ·
   speed-dial · stepper · table · tabs · timeline). Bốn trang khác
   (avatar · checkbox-radio · icon-shape · jumbotron) **không cần** — preview
   của chúng vốn là thẻ tự đóng. Chi tiết BUG-012 mục 9.

   → Làm **guard trước** (mục D3), rồi dùng danh sách guard in ra mà bù, đừng
   bù tay theo trí nhớ.

3. Bảy trang component thật còn thiếu playground: chart, collapse, **datepicker**,
   footer, kbd, range-slider, utilities. **Chưa làm.**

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

|                                          | số      |
| ---------------------------------------- | ------- |
| selector trong `projects/olkit/src/lib`  | **104** |
| khớp 28 node Figma đã map trong tài liệu | 50      |
| **không có node Figma**                  | **54**  |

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

| theme        | dòng trong `tokens.css` | khối                         |
| ------------ | ----------------------- | ---------------------------- |
| `minimal`    | 159                     | 359-437 + 439-521 (dark)     |
| `enterprise` | 159                     | 523-601 + 603-685            |
| `playful`    | 161                     | 687-766 + 768-851            |
| `mono`       | 161                     | 853-932 + 934-1014           |
| **tổng**     | **640**                 | trên tổng 1014 dòng của file |

Nghĩa là **63% `tokens.css` là theme sẽ bỏ**.

Điểm tham chiếu ngoài `tokens.css` rất ít:

| nơi                                                           | gì                                                                      |
| ------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [layout.ts:103-106](../src/app/modules/layout/layout.ts#L103) | 4 mục trong danh sách chọn theme                                        |
| [layout.ts:367-369](../src/app/modules/layout/layout.ts#L367) | `setAttribute('data-theme', …)` — **giữ lại**, cần cho tiểu học sau này |
| [index.html:26](../src/index.html#L26)                        | đọc theme đã lưu — giữ                                                  |
| `bat-dau-doc.component.ts:61-62`                              | đoạn docs hướng dẫn `data-theme = 'minimal'`                            |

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

[`scripts/check-dong-bo-lib.js`](../scripts/check-dong-bo-lib.js) — ban đầu 4
nhóm / 25 chỗ, **nay còn 2 nhóm, báo 0 chỗ** (cả hai lỗi đã sửa):

| nhóm  | bắt gì                                             | số ban đầu | nay               |
| ----- | -------------------------------------------------- | ---------- | ----------------- |
| B     | hai nút đóng chồng nhau (drawer)                   | 1          | 0 — đã sửa        |
| D     | binding vị trí thiếu một trục (avatar `top-right`) | 1          | 0 — đã sửa        |
| ~~A~~ | nút đóng dùng icon `close-circle`                  | 5          | **GỠ — luật sai** |
| ~~C~~ | `<ol-icon size>` hằng số                           | 18         | **GỠ — luật sai** |

**Hai nhóm bị gỡ là bài học đắt nhất đợt này.** Guard chạy đúng, nhưng _luật_
sai:

- **A** đòi đổi sang icon `close` trần. Tra registry: **13.064 khoá, không có
  `close`**. Làm theo là tạo icon ma — đúng thứ `check:icons` đang gác.
- **C** đòi icon bám cỡ vật chứa. Đọc Figma: icon chính đi qua
  `<ng-content select="[leftIcon]">`, nơi **gọi** tự đặt cỡ; mấy icon còn hằng
  số là biểu tượng phụ trợ, Figma cũng vẽ cố định.

Viết guard xong phải hỏi _"luật này có đúng không"_, không chỉ _"guard có chạy
không"_ — một guard viết vội mã hoá luôn cái sai của người viết và biến nó
thành quy tắc cho cả repo.

Guard có **đối chứng dương**: quét 0 template thì `exit 2` kèm "LỖI GUARD",
không im lặng báo sạch. Hai nhóm còn lại đều đã kiểm **hai chiều** bằng mẫu
thử: dựng lại lỗi thì guard báo, trả nguyên trạng thì im.

Đã nối vào `package.json`: `npm run check:dong-bo`.

### Guard đã có (18 cái)

`check:tokens` · `check:tokens:docs` · `check:api` · `check:icons` ·
`check:radius:docs` · `check:api:days` · `check:binding` · `check:thu-tu` ·
`check:playground` · `check:goi` · `check:input-chet` · `check:nut-nhan` ·
`check:input-undefined` · `check:bang-api` · `check:mac-dinh` ·
`check:figma-token` · `check:kich-thuoc-nut` · `check:chuoi-viet` · `check:thang-co`

### Còn thiếu — đề xuất thêm

1. **Guard responsive.** Hai lỗi thật trong BUG-012 (datepicker 768px mục 5,
   rating 360px mục 4) **không guard nào bắt** vì mọi guard hiện tại đọc mã
   tĩnh. Cần script chạy trình duyệt thật trên mọi route ở 360 / 768 / 1280.

   **Tiêu chí phải đúng — đây là phần khó, không phải phần chạy trình duyệt.**
   Đợt rà này thử ba tiêu chí, hai cái sai:

   | tiêu chí                       | kết quả                                | vì sao sai                                              |
   | ------------------------------ | -------------------------------------- | ------------------------------------------------------- |
   | `rect.right > clientWidth`     | **2 sai dương** (carousel, bottom-nav) | phần tử trong `overflow:hidden` bị xén, không đẩy trang |
   | lọc thêm "có tổ tiên overflow" | **1 sai âm** (datepicker)              | lọc thô bỏ luôn popup `absolute` đang hỏng thật         |
   | `scrollWidth > clientWidth`    | **sai âm**                             | popup `absolute` không tính vào chiều rộng cuộn         |
   | **tâm phần tử trong viewport** | đúng cả 4 ca                           | = "người dùng bấm tới được không"                       |

   Nếu vẫn muốn dùng phép cắt, phải kiểm tổ tiên đó **thực sự hẹp hơn** phần tử
   (`ancestor.right < el.right`), không chỉ "có overflow".

   > Cạm bẫy thứ hai: `agent-browser resize` **không tồn tại** (đúng là
   > `set viewport`). Lệnh sai in một dòng lỗi rồi **chạy tiếp**, nên 36 phép đo
   > đầu tiên chạy ở 1265px trong khi tưởng đang đo 360px — ra "0 tràn" rất
   > thuyết phục. Guard **bắt buộc** in `clientWidth` trong **từng dòng** kết quả.

2. **Guard tên icon khớp khoá chính xác.** Phát hiện nặng nhất đợt này:
   **13/32** tên icon tĩnh trong lib không có khoá chính xác trong registry nào,
   chỉ khớp nhờ `getIconFromAllCollections` duyệt vòng olkit → solar → mynaui →
   lucide. Một trong số đó (`check`) **đang render sai hình** — ra
   `OLKIT_CHECK_CIRCLE` có vòng tròn trong khi Figma vẽ dấu check trần
   (BUG-012 mục 12).

   `check:icons` không bắt vì icon _có_ render. Guard mới phải so tên gọi với
   **khoá chính xác**, coi "khớp nhờ duyệt vòng" là cảnh báo.

3. **Guard mã mẫu khớp preview** — ⬆️ **ưu tiên cao, làm TRƯỚC khi bù tay.**

   Luật: nếu khối `<app-doc-playground>` có thẻ component chính **kèm ruột**,
   thì trang phải truyền `slotContent`. Bỏ qua trang mà preview cũng tự đóng.

   Guard này tự chứng minh giá trị ngay khi khảo sát: đếm tay lần đầu ra
   "6 trang thiếu", quét bằng máy ra **14 trang** (và 4 trang không cần đụng).
   Sửa tay 6 trang xong vẫn còn 14 trang hỏng mà không ai biết.

   Đối chứng dương bắt buộc: in **tổng số trang playground quét được** — ra 0
   nghĩa là regex hỏng, không phải "mọi trang đều đúng". Chính lỗi đó làm lần
   quét đầu báo thiếu số.

4. **Một lệnh gom.** `npm run check:all` chạy tuần tự, in bảng tổng kết. Hiện
   phải nhớ 22 lệnh rời.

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

Cập nhật 2026-09-16 — đợt 1 và một phần đợt 6 **đã xong**.

| đợt   | việc                                                    | trạng thái · vì sao trước                                                                          |
| ----- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| ~~1~~ | avatar `right-0`, avatar icon bám cỡ, drawer 2 nút X    | ✅ **xong**                                                                                        |
| ~~6~~ | `slotContent` cho 6 trang playground                    | ✅ **xong** (guard chặn tái phát thì chưa)                                                         |
| ~~2~~ | ~~Sửa `check` → dấu check trần~~ (BUG-012 mục 12)       | ✅ **xong** — alias `check: 'lucide:check'` + `minus: 'lucide:minus'` trong `icon.service.ts`. Đo /checkbox-radio 2026-09-16: `check` ra `M20 6L9 17l-5-5`, `minus` ra `M5 12h14`, **0 vòng tròn thừa** |
| 3     | Guard tên icon khớp khoá chính xác (mục D2)             | ngay sau (2) — 12 tên còn lại cùng lớp lỗi, cần danh sách đầy đủ trước khi sửa tiếp                |
| 4     | Guard responsive (mục D1)                               | **phải có trước** (5); không có nó thì sửa xong không biết đã hết, và tiêu chí sai sẽ báo xanh giả |
| 5     | Hai lỗi tràn thật: datepicker 768px, rating 360px       | datepicker nặng hơn (54/84 ngày mất)                                                               |
| 6     | Xoá 4 theme (mục C)                                     | gỡ 640 dòng, loại luôn rủi ro đo sai radius                                                        |
| 7     | Rà lại bảng map Figma (mục B3)                          | cần trước khi kết luận "Figma thiếu"                                                               |
| 8     | autocomplete gộp nút x + chevron, datepicker playground | cần chốt Figma                                                                                     |
| 9     | Đóng gói cho consumer (mục E)                           | sau khi lib đã ổn định                                                                             |

Xen vào giữa (2) và (3): **floating-label nhãn đè icon** (BUG-012 mục 14) —
cùng cỡ công với (2), cùng loại "sửa điều kiện", và người dùng nhìn thấy ngay.

### Ba khoảng cách LỚN với Figma — cần bạn chốt phạm vi trước khi code

Đo trong đợt này, đều vượt quá "sửa lỗi" và thành việc **làm thêm tính năng**:

| component            | Figma có                                                         | lib có                                 | tài liệu     |
| -------------------- | ---------------------------------------------------------------- | -------------------------------------- | ------------ |
| `ol-list-group-item` | 11 Type × 3 State, 12 thuộc tính nội dung                        | **3 input**, 0 thuộc tính nội dung     | BUG-012 §14c |
| `ol-table`           | 4 component (`table` · `row` 5 trạng thái · `loading` · `empty`) | **1** (`table`, 4 input trang trí)     | BUG-012 §14e |
| `ol-tree`            | 5 State + "Focus **bắt buộc** cho bàn phím"                      | 5 State ✅ nhưng **0 keydown, 0 ARIA** | BUG-012 §14d |

Đây là lý do các trang docs phải dựng bảng/danh sách bằng tay — đúng nhận xét
"cải tiến lib rồi dùng code vào trang" trong báo cáo gốc.

**`ol-table` đã chốt (2026-09-16): giữ "khung + tự đặt `<tr>`", KHÔNG data-grid.**
Bỏ hết `data`/`columns`/`sortBy`/`selectable`/phân trang tự động; chỉ làm ba
mảnh rời: trạng thái hàng (5 trạng thái) · `table-loading` · `table-empty`.
Chi tiết và **hai bẫy kỹ thuật đã đo** ở BUG-012 §14e — tóm tắt: thẻ tuỳ biến
trong `<tbody>` bị parser HTML đá ra (Angular thì không), và mặc định
`display: inline` làm ô bảng co sập; nên cân nhắc **directive `olTableRow` trên
`<tr>` thật** thay vì component.

Hai component còn lại (`list-group-item`, `tree`) vẫn cần bạn chốt phạm vi.

Hai việc **đã bác bỏ**, đừng làm: carousel tràn ngang (9b) và bottom-nav tràn
(10) — cả hai là sai dương của phép đo, xem BUG-012 §4.0.

Mỗi đợt: test Vitest cùng lượt với code, chạy thật, báo số runner **thực sự tìm
thấy** — không báo xanh khi runner không tìm thấy gì.

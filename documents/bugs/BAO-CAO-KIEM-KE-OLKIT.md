# Báo cáo kiểm kê: toàn app đã dùng đúng olkit chưa · olkit thiếu gì

Ngày: 2026-09-14 · Đo ở cổng **4202**, 1440×900, theme mặc định
Phạm vi: **62 trang docs** · **105 selector `ol-*`** · 3.483 icon · 41.421 phần tử · 61 route

> Phần **A** là số liệu. Phần **B** là danh sách **cần anh chốt** trước khi làm.
> Phần **C** là việc em tự làm được, không cần hỏi.

---

# A. TOÀN APP ĐÃ DÙNG ĐÚNG OLKIT CHƯA

## A1. Tỉ lệ dùng olkit — 88.8%

Tách riêng **markup thật** (render ra màn) và **chuỗi code mẫu** (người đọc copy về):

|                             | thẻ olkit | thẻ thô | % dùng olkit |
| --------------------------- | --------- | ------- | ------------ |
| **Markup thật**             | 1.847     | **234** | **88.8%**    |
| **Code mẫu** (copy về dùng) | 1.321     | **204** | **86.6%**    |

**43/62 trang sạch tuyệt đối** (0 thẻ thô). 19 trang còn lại:

| Trang                                                                       | ol thật | thô thật      | %       | thô trong code mẫu |
| --------------------------------------------------------------------------- | ------- | ------------- | ------- | ------------------ |
| **tooltip**                                                                 | 4       | 12            | **25%** | 12                 |
| **icons**                                                                   | 10      | 18            | **36%** | 0                  |
| **bottom-nav**                                                              | 50      | 41            | **55%** | 41                 |
| **navbar**                                                                  | 74      | 46            | **62%** | 46                 |
| rating                                                                      | 13      | 5             | 72%     | 5                  |
| button-group                                                                | 84      | 29            | 74%     | 39                 |
| sidebar                                                                     | 55      | 15            | 79%     | 14                 |
| timepicker                                                                  | 28      | 6             | 82%     | 6                  |
| table                                                                       | 32      | 6             | 84%     | 6                  |
| forms                                                                       | 61      | 11            | 85%     | 7                  |
| dropdown                                                                    | 184     | 31            | 86%     | 19                 |
| icon-shape, card, banner, chat-bubble, badge, list-group, avatar, dashboard |         | 1–4 mỗi trang | 89–99%  |                    |

### Nghiêm trọng: `navbar` và `bottom-nav` tự vẽ dù component ĐÃ CÓ

`ol-navbar-item` ([navbar-item.component.ts:7](../../projects/olkit/src/lib/navbar/navbar-item.component.ts#L7)) và `ol-bottom-nav-item` ([bottom-nav-item.component.ts:8](../../projects/olkit/src/lib/bottom-nav/bottom-nav-item.component.ts#L8)) **tồn tại và được export**, nhưng hai trang docs vẫn dựng tay 41 + 46 `<button class="…">`. Đây là kiểu lỗi tệ nhất: người đọc copy code mẫu về sẽ **nhân bản cách làm sai** ra sản phẩm thật.

`/tooltip` 25% là ngoại lệ hợp lệ một phần: tooltip là **directive** `[olTooltip]` gắn lên thẻ bất kỳ, nên `<button olTooltip="…">` là đúng cách dùng. Nhưng `class="px-3 py-2 …"` viết tay thì nên thay bằng `<ol-button olTooltip="…">`.

`/icons` 36%: ô tìm kiếm + bộ lọc dựng bằng `<input>`/`<select>` thô, trong khi có `ol-input`, `ol-select`.

## A2. Đã ĐẠT trên toàn bộ 61 route

| Kiểm tra                                    | Kết quả  |
| ------------------------------------------- | -------- |
| Bo góc ngoài thang token                    | **0**    |
| Tràn ngang @1440                            | **0/61** |
| Route lỗi / không tải                       | **0/61** |
| Icon ma (không render svg)                  | **0**    |
| Selector docs dùng mà lib không có          | **0**    |
| Selector lib không được `public-api` export | **0**    |

## A3. CHƯA ĐẠT

| Vấn đề                             | Số lượng                   | Chi tiết                                                          |
| ---------------------------------- | -------------------------- | ----------------------------------------------------------------- |
| Icon `check` tương phản < 2.5      | **46**                     | [BUG-007](BUG-007-dong-bo-toan-app-theo-olkit.md) mục 1           |
| Màu thô trong DOM                  | **2.700+**                 | [BUG-007](BUG-007-dong-bo-toan-app-theo-olkit.md) mục 3           |
| Thẻ thô thay component             | **234** thật + **204** mẫu | A1 trên                                                           |
| Playground thiếu control           | 31 input / 14 trang        | [BUG-006](BUG-006-playground-va-autocomplete.md) mục 3            |
| Trang component chưa có playground | 7                          | chart, collapse, datepicker, footer, kbd, range-slider, utilities |

---

# B. OLKIT THIẾU GÌ — CẦN ANH CHỐT

## B1. Component RỖNG trong thư viện — 1 cái, gây lỗi thật

### `ol-carousel-slide` — chỉ có comment, không có code

[carousel-slide.component.ts](../../projects/olkit/src/lib/carousel/carousel-slide.component.ts):

```ts
export class OlCarouselSlide {
  readonly active = input<boolean>(false);
  // Logic to be implemented        ← nguyên văn
}
```

Đây là **gốc rễ** lỗi carousel anh báo: `ol-carousel` không có track trượt vì slide lẽ ra phải là `ol-carousel-slide` nhưng component đó chưa làm, nên docs chiếu `<div>` thô vào và chúng xếp chồng dọc.

**✅ ĐÃ SỬA 2026-09-16.** `ol-carousel` nay CÓ track trượt (`translateX` +
`[&>*]:w-full`), nhưng `ol-carousel-slide` vẫn nằm ở kiểu cũ: template là
`<div class="absolute inset-0">` kèm `opacity-100/0`. Hai cơ chế xung khắc.
Đo /carousel, chiếu 3 slide vào track:

|             | slide 1 | slide 2 | slide 3 |
| ----------- | ------- | ------- | ------- |
| host `left` | 385     | 1439    | 2493    | (xếp ngang ĐÚNG) |
| ruột `left` | 385     | **385** | **385** | (CHỒNG NHAU)     |

`absolute inset-0` neo theo tổ tiên `position: relative` gần nhất — khung ngoài
của carousel, KHÔNG phải host.

Và lỗi nặng hơn ở docs: 2/3 carousel dùng `@if (index === i)` nên track chỉ có
**1 con** trong khi có **3 chỉ báo**. Bấm chỉ báo 1 hoặc 2 thì track trượt
`-768px`/`-1536px` đẩy slide duy nhất ra ngoài khung — **carousel trống trơn**,
nội dung đổi đúng nhưng người dùng không thấy gì.

Đã viết lại slide thành vỏ ngữ nghĩa (`host: block h-full`, không tự định vị),
sửa cả 3 demo dùng nó. Đo lại: 3/3 carousel mỗi bước đúng 1 slide trong khung.
6 spec mới; đối chứng âm khôi phục template cũ thì 2 test đỏ đúng chỗ.

**❓ CHỐT:** làm `ol-carousel-slide` cho hoàn chỉnh (mỗi slide `w-full shrink-0`, nhận `active`), rồi `ol-carousel` dùng `contentChildren` để đếm và trượt? Hay giữ API `<ng-content>` hiện tại và chỉ thêm track CSS (ít breaking hơn)?

### Hai cái có `// Logic to be implemented` nhưng THỰC RA CHẠY ĐƯỢC

`ol-timeline` và `ol-timeline-item` — comment gây hiểu nhầm, template thật có đủ nội dung. Chỉ cần **xoá comment sai**, không phải làm gì thêm. (Em tự làm, xem C.)

## B2. Component tài liệu đặc tả có mà thư viện KHÔNG có

`documents/bieu-mau.md` và `dieu-huong.md` viết code mẫu với các thẻ sau. Em đã tra từng cái:

### Nhóm 1 — chỉ là **tên cũ**, đã có tương đương (không cần làm gì)

| Tên trong tài liệu                                         | Tương đương đã có                                      |
| ---------------------------------------------------------- | ------------------------------------------------------ |
| `ol-range-slider`, `ol-slider`                             | `ol-range`                                             |
| `ol-number-stepper`                                        | `ol-input-counter`                                     |
| `ol-radio-group`                                           | `ol-checkbox-radio-group`                              |
| `ol-progress-bar`                                          | `ol-progress`                                          |
| `ol-nav-item`                                              | `ol-navbar-item`                                       |
| `ol-dropdown-menu`                                         | `ol-dropdown`                                          |
| `ol-tooltip`                                               | directive `[olTooltip]`                                |
| `ol-btn*`, `ol-input-group`, `ol-form-field`, `ol-addon-*` | `ol-button`, `ol-input` (có `prefixText`/`suffixText`) |

**❓ CHỐT:** em cập nhật lại tài liệu `documents/*.md` cho khớp tên thật chứ? Tài liệu đang dạy người đọc gọi tên không tồn tại.

### Nhóm 2 — **thật sự thiếu**, Figma/spec có mô tả

| Component                  | Spec ở đâu                                          | Mô tả                                                                                                                                   |
| -------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **`ol-card-checkbox`**     | [bieu-mau.md:231](../../documents/bieu-mau.md#L231) | Checkbox dạng thẻ chọn gói dịch vụ — cả khối card bấm được, chứa avatar + tiêu đề + badge. Hiện phải tự ghép `ol-card` + `ol-checkbox`. |
| **`ol-time-range-picker`** | [bieu-mau.md:404](../../documents/bieu-mau.md#L404) | Chọn khoảng giờ (từ–đến). Có `ol-timepicker` (một giờ) và `ol-date-range-picker` (khoảng ngày), thiếu đúng cặp giờ.                     |
| **`ol-table-row`**         | naming-convention.md                                | Hàng bảng có API riêng. `ol-table` hiện nhận nội dung thô.                                                                              |

**❓ CHỐT 3 cái này:** làm cái nào, bỏ cái nào? Em nghiêng về:

- `ol-card-checkbox` — **nên làm**, mẫu chọn gói dùng nhiều trong sản phẩm thật.
- `ol-time-range-picker` — **nên làm**, đối xứng với `ol-date-range-picker` đã có.
- `ol-table-row` — **khoan**, `ol-table` đang dùng được; thêm vào là breaking change cho consumer.

## B3. Component có trong lib nhưng docs KHÔNG dùng — 14 cái

Đa số là **thành phần con nội bộ**, không cần trang docs riêng: `ol-backdrop`, `ol-datepicker-header/footer/popup`, `ol-day-view`, `ol-month-view`, `ol-year-view`, `ol-tooltip-internal`, `ol-modal-header/footer`, `ol-dropdown-header`, `ol-tree-node`, `ol-toast`.

Nhưng 2 cái đáng chú ý:

- **`ol-carousel-slide`** — ✅ đã làm xong và docs đã dùng (2026-09-16, xem B1).
- **`ol-toast`** — trang `/toast` dùng service chứ không dùng thẻ. Hợp lý, nhưng bảng API nên ghi rõ.

**❓ CHỐT:** có cần trang docs cho các thành phần con (`ol-modal-header`, `ol-dropdown-header`…) không, hay chỉ ghi trong bảng API của component cha?

## B4. Giá trị API khai mà không chạy — 28 input

Đã liệt kê ở [RA-SOAT mục 12](RA-SOAT-TOAN-BO-DOCS.md). Ví dụ đã xác nhận là lỗi thật: `ol-input state="warning"` (không có nhánh nào), `ol-breadcrumb` 4 variant chết, `ol-badge type="icon"`, `ol-floating-label variant="standard"`.

**❓ CHỐT nguyên tắc chung:** với mỗi giá trị chết — (a) nối dây cho chạy, hay (b) xoá khỏi union? Xoá là **breaking change** cho consumer đã publish. Em đề nghị: Figma có variant → nối dây; Figma không có → xoá và ghi vào CHANGELOG.

## B5. Tên lệch quy ước

`ButtonGroupSize` dùng **`'l'`** thay vì `'lg'` như mọi component khác. Đổi là breaking change.

**❓ CHỐT:** giữ `'l'`, hay thêm `'lg'` làm bí danh rồi bỏ `'l'` ở bản sau?

---

# C. EM TỰ LÀM, KHÔNG CẦN HỎI

Những việc dưới đây rõ đúng/sai, không có lựa chọn kiến trúc:

1. **Icon `check` tàng hình 46 chỗ** — thêm `color` vào `<ol-icon>` trong checkbox/stepper/tree. `ol-icon` đã có input `color`, stepper đã làm đúng, chỉ 3 chỗ quên.
2. **Xoá comment `// Logic to be implemented`** sai ở `ol-timeline`, `ol-timeline-item`.
3. **Màu thô `dark:bg-gray-900` + `dark:border-gray-700` + `dark:text-gray-200`** — xuất hiện đều ở gần như mọi trang → nằm trong một component dùng chung. Tìm và sửa một chỗ, sạch hàng trăm lượt.
4. **Thay thẻ thô bằng component đã có**: `navbar` (46), `bottom-nav` (41), `icons` (18) — dùng `ol-navbar-item`, `ol-bottom-nav-item`, `ol-input`, `ol-select`. **Sửa cả code mẫu**, vì người đọc copy về.
5. **Playground**: bổ sung 31 control thiếu; thêm playground cho 7 trang component; đổi `hienMacDinh` mặc định thành `true`.
6. **`iconOnly` vẫn hiện chữ** — bọc `sr-only` ([BUG-006](BUG-006-playground-va-autocomplete.md) mục 1).
7. **`ol-autocomplete` / `ol-carousel` phình rộng** — host thiếu `width: 100%`.
8. **Alert solid warning** icon trắng trên nền vàng ([BUG-005](BUG-005-alert-solid-warning-icon-trang.md)).
9. Cập nhật `CLAUDE.md`: đoạn "two component generations" đã sai (0 selector trùng), đoạn icon "ba bộ" thật ra bốn.

---

# D. HAI CHỖ ANH BÁO MÀ ĐO KHÔNG RA LỖI

| Anh báo                         | Đo được                                            | Cần gì                                                                                                                              |
| ------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `/button-group` nút cách xa     | 58 cặp nút, **0 cặp có khe** (đều −1px, dính liền) | Ảnh chụp vùng lỗi. Em đoán anh nhìn khối demo có `gap-4` giữa **4 nhóm** cạnh nhau — [BUG-004](BUG-004-button-group-nut-cach-xa.md) |
| `/range-slider` chưa responsive | 390px và 768px đều **tràn = 0**                    | Ảnh chụp. Có thể lỗi là 2 nút kéo chồng nhau hoặc nhãn Min/Max đè nhau — phép đo tràn không bắt được                                |

---

# E. THỨ TỰ LÀM ĐỀ XUẤT

1. C3 (khối `dark:` dùng chung) — đòn bẩy cao nhất, 1 chỗ sạch hàng trăm lượt
2. C1 (icon check 46 chỗ) — anh nhìn thấy ngay
3. B1 carousel — sau khi anh chốt hướng
4. C4 (navbar/bottom-nav/icons) — chặn lan lỗi qua code mẫu
5. C5, C6, C7, C8
6. B2 (component mới) — sau khi anh chốt
7. B4 (API chết) — sau khi anh chốt nguyên tắc

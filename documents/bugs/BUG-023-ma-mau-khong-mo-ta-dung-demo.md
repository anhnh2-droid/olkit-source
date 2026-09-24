# BUG-023 — Mã mẫu không mô tả đúng demo đang hiển thị

Trạng thái: ✅ **ĐÃ SỬA** (kiểm 2026-09-24) — Có guard `npm run check:ma-mau`, đang ĐẠT.

> Dòng trạng thái cũ: _**CHƯA SỬA** — tài liệu nghiên cứu._
> Ngày ghi: 2026-09-21 · Đo ở **cổng 4200** (đã in `location.port` mọi phép đo).

Tiếp BUG-022. BUG-022 đếm ví dụ **thiếu** `tsCode`; tài liệu này soi ví dụ **có
đủ mã nhưng mã đó không khớp với thứ đang render** — nguy hiểm hơn, vì trang
trông hoàn chỉnh và người đọc không có lý do nghi ngờ.

---

## 1. Bốn ví dụ dùng chung `htmlCode` với ví dụ khác

`tsCode` dùng chung (`commonTs`, `buttonTs`…) là **quy ước hợp lý** — các ví dụ
cạnh nhau chung một component class. Nhưng `htmlCode` **phải tả đúng** khối
đang hiện, nên dùng chung là sai.

| trang                | biến                       | ví dụ A                        | ví dụ B                                  |
| -------------------- | -------------------------- | ------------------------------ | ---------------------------------------- |
| `checkbox-radio-doc` | `checkboxHtml`             | d99 "1. Checkbox"              | **d146 "2. Kích Thước sm/md/lg"**        |
| `collapse-doc`       | `basicHtml`                | d83 "1. Dùng cơ bản"           | **d114 "2. Mở sẵn từ đầu"**              |
| `breadcrumb-doc`     | `defaultAndBackgroundCode` | d95 "1. Type: Default"         | **d234 "6. Mục Đường Dẫn Đơn"**          |
| `button-group-doc`   | `defaultExampleCode`       | d95 "1. Bảng Kích Thước & Màu" | **d169 "1. Default (Bộ lọc thời gian)"** |

### Kiểm chứng ca rõ nhất — `checkbox-radio-doc` d146

Ví dụ tên **"2. Kích Thước (Sizes Scale sm / md / lg)"**.

Demo thật sự render (đếm trong thân thẻ):

```
size="sm"   2 lượt
size="base" 1 lượt
size="lg"   1 lượt
```

Mã mẫu `checkboxHtml` mà nó hiển thị:

```html
<!-- Checkbox cơ bản, có mô tả & trạng thái Indeterminate -->
<ol-checkbox label="Nhận thông báo bài học mới" [(checked)]="cbValue1" />
<ol-checkbox label="Đồng ý với điều khoản" description="…" [(checked)]="cbValue2" />
<ol-checkbox label="Chọn tất cả danh sách" [indeterminate]="true" />
```

**Đếm `size=` trong mã mẫu: 0.** Người đọc mở mục "Kích Thước" ra và được xem
đoạn mã **không có một chữ `size` nào**.

### `collapse-doc` d114 — "Mở sẵn từ đầu"

Mã mẫu `basicHtml` dùng `[(collapsed)]="collapsed"`, mà `collapsed` mặc định là
`true` → **gập sẵn**, đúng ngược với tiêu đề "Mở sẵn từ đầu". Biến đúng phải là
`controlledCollapsed` (khởi tạo `false`) — đây cũng là ví dụ BUG-022 ghi là
thiếu `tsCode`.

---

## 2. `carousel-doc` — mã mẫu dạy API cũ, playground dùng thẻ thô

Ba `ol-carousel` trên `/carousel` dùng **ba kiểu khác nhau**:

| #   | vị trí           | dùng gì             |
| --- | ---------------- | ------------------- |
| 0   | playground (d25) | `<div>` thô         |
| 1   | ví dụ 1 (d99)    | `ol-carousel-slide` |
| 2   | ví dụ 2 (d135)   | `ol-carousel-slide` |

Nhưng **mã mẫu của ví dụ 1** (`heroCarouselHtml`) lại dạy kiểu thứ tư:

```html
@for (slide of heroSlides(); track slide.id; let i = $index) { @if (heroIndex() === i) { ← tự quản
lý slide nào hiện
<div class="… rounded-lg …">← demo thật dùng ol-carousel-slide + rounded-md</div>
```

Demo thật:

```html
@for (slide of heroSlides(); track slide.id) {
<ol-carousel-slide> <div class="… rounded-md …"></div></ol-carousel-slide>
```

Tức mã mẫu bảo người dùng **tự viết `@if` chọn slide**, trong khi `ol-carousel`
đã dựng **track trượt `translateX`** và tự lo việc đó.

### Đo trên DOM thật — cả hai kiểu đều chạy, nên không ai phát hiện

```
carousel 0: 0 thẻ ol-carousel-slide · 3 con · left 385 / 919 / 1453 · rộng 534
carousel 1: 3 thẻ ol-carousel-slide · 3 con · left 377 / 1145 / 1913 · rộng 768
carousel 2: 3 thẻ ol-carousel-slide · 3 con · left 377 / 1049 / 1721 · rộng 672
```

Con xếp **cạnh nhau đúng** ở cả ba. Vì vậy đây là **lệch quy ước**, không phải
vỡ giao diện — và chính vì không vỡ nên nó sống lâu.

> Chú thích trong [`carousel-slide.component.ts`](../../projects/olkit/src/lib/carousel/carousel-slide.component.ts)
> ghi rõ bản cũ của component này từng sai (`absolute inset-0` làm 3 slide chồng
> nhau) nên "docs phải chiếu `<div>` thô vào và component này chưa bao giờ được
> dùng (0 lượt)". Component **đã được sửa** và hai ví dụ đã chuyển sang dùng nó;
> chỉ còn **playground** và **mã mẫu** kẹt lại ở cách cũ.

---

## 3. Vì sao phép đo "so selector" không đủ để kết luận

Quét thô "selector trong demo" vs "selector trong mã mẫu" ra **50** chỗ lệch.
Soát tay thì phần lớn **không phải lỗi**:

| loại                                                   |  số | có phải lỗi?                               |
| ------------------------------------------------------ | --: | ------------------------------------------ |
| demo dựng qua `ng-template` / `app-doc-variant-matrix` |   8 | ❌ sai dương — selector nằm ngoài thân thẻ |
| mã mẫu rút gọn có chủ ý (bỏ `ol-icon` trang trí)       | ~30 | ❌ chấp nhận được                          |
| **dùng chung `htmlCode` + dạy API cũ**                 |   5 | ✅ **lỗi thật**                            |

Ví dụ `buttons-doc` bị báo "thừa `ol-button`" ở 7 ví dụ: demo dựng nút qua
`<ng-container [ngTemplateOutlet]="nutMau">`, nên thân thẻ **không có** chuỗi
`<ol-button` — mã mẫu ghi `ol-button` là **đúng**, phép quét sai.

Rút ra: **đếm selector chỉ để khoanh vùng**; kết luận phải mở từng file đọc.

---

## 4. Nghiệm thu

```js
// 1) không biến htmlCode nào được dùng cho 2 ví dụ khác chủ đề
// 2) mã mẫu mục "Kích Thước" PHẢI chứa size=
// đối chứng dương: in số ví dụ quét được — ra 0 nghĩa là bộ cắt thẻ hỏng
```

Khi soát, nhớ bộ cắt thẻ mở phải **bỏ qua `>` nằm trong dấu nháy** — xem
BUG-022 mục 3, regex `[^>]*` đứt giữa `description="…<ol-toast-container />…"`.

---

## 5. Đề nghị

1. `checkbox-radio-doc` d146 — viết `sizesHtml` mới **có `size=`**.
2. `collapse-doc` d114 — viết mã mẫu dùng `controlledCollapsed` (khởi tạo `false`).
3. `carousel-doc` — sửa `heroCarouselHtml` sang `ol-carousel-slide`, bỏ `@if`,
   đổi `rounded-lg` → `rounded-md`; chuyển playground d25 sang `ol-carousel-slide`.
4. `breadcrumb-doc` d234 và `button-group-doc` d169 — tách `htmlCode` riêng.

# Đánh giá mức hoàn thiện toàn bộ component

Ngày đo: 2026-09-21 · Nhánh `future/vinhnm` · Đo bằng mã nguồn + bản build
`dist/olkit` + chạy thật bộ test.

> Tài liệu **đánh giá**, không sửa mã. `git diff` vùng `projects/ src/ scripts/`
> rỗng sau khi viết tài liệu này.

## 0. Số liệu nền — đã chạy thật

| phép đo                        | kết quả                                    |
| ------------------------------ | ------------------------------------------ |
| selector `ol-*`                | **108** (107 file, 1 file khai 2 selector) |
| thư mục component              | 51                                         |
| `npx ng test olkit`            | ✅ **135 file spec · 1697 test xanh**      |
| tổng `it()` đếm tĩnh           | 1526 (chênh 171 do `it.each`/vòng lặp)     |
| class có mặt trong `.d.ts` gói | **107/108**                                |

Con số test là **số runner thật sự trả về**, không phải đếm tĩnh.

---

## 1. Xếp hạng mức hoàn thiện

Thang dựa trên 5 trục đo được: có export ra gói · mật độ test · dấu hiệu a11y ·
`OnPush` · số bug đã ghi nhận.

### 🟢 Hoàn thiện cao (test dày, không có bug treo)

`alert` (81 test) · `tooltip` (68) · `pagination` (46) · `spinner` (44) ·
`banner` (42) · `accordion` (83) · `skeleton` (33) · `toast` (64) ·
`button-group` (28) · `rating` (24) · `command` (24)

Đây là nhóm dùng lại ở dự án khác an toàn nhất.

### 🟡 Khá — dùng được, còn nợ test hoặc còn bug đã ghi

`forms` (21 selector · 371 test) · `datepicker` (8 · 119) · `tree` (36) ·
`button` (39) · `badge` (19) · `stepper` (27) · `table` (25) · `tabs` (17)

Nhóm này **API lớn nhất** nên cũng gánh nhiều bug nhất — xem mục 3.

### 🔴 Mỏng — mã nhiều, test ít nhất

| nhóm          |  loc |  it | test/100 dòng |
| ------------- | ---: | --: | ------------: |
| **`chart`**   | 1968 |  15 |       **0.8** |
| `speed-dial`  |  404 |   4 |           1.0 |
| `jumbotron`   |  153 |   3 |           2.0 |
| `modal`       |  370 |   8 |           2.2 |
| `drawer`      |  306 |   7 |           2.3 |
| `chat-bubble` |  204 |   5 |           2.5 |

`modal` và `drawer` mỏng là đáng lo nhất vì chúng là **vật chứa** — bug
datepicker-trong-modal (BUG-019) rơi đúng vào vùng không có test.

---

## 2. Ba lỗ hổng cụ thể, đã xác minh

### 2.1 🔴 `ol-chart` — 19 kiểu biểu đồ, test chỉ chạm 3

`chart.types.ts` khai **19** giá trị `ChartType`; template rẽ nhánh đủ 19. Nhưng
test "mỗi kiểu dựng được mà không nổ" chỉ duyệt:

```ts
const TYPES: ChartType[] = ['bar', 'line', 'pie'];
```

**16 kiểu chưa từng được dựng trong test**: `smooth-line`, `area`, `smooth-area`,
`step-line`, `stacked-bar`, `horizontal-bar`, `stacked-horizontal-bar`,
`diverging-bar`, `donut`, `rose`, `radar`, `gauge`, `radial`, `scatter`,
`heatmap`, `boxplot`.

Đây là **mảng mã không được gác lớn nhất thư viện** (1968 dòng). Sửa rẻ: đổi
`TYPES` thành cả union rồi chạy lại.

### 2.2 ✅ `ol-toast-container` thiếu `OnPush` — ĐÃ SỬA 2026-09-21

> Đã thêm `ChangeDetectionStrategy.OnPush`. Đếm lại: **108/108**.
>
> An toàn vì template gọi `toastService.toasts$()` TRỰC TIẾP qua
> `getToastsByPosition`, tức signal đọc trong ngữ cảnh phản ứng.
>
> Khoá bằng `toast-onpush.spec.ts` (5 test) — kiểm **HÀNH VI**, không kiểm chuỗi
> `changeDetection`: nếu ai đổi sang lưu signal vào biến thường rồi đọc biến đó,
> `OnPush` sẽ làm toast KHÔNG HIỆN mà không có lỗi nào, và phép kiểm sự tồn tại
> của `OnPush` vẫn xanh. Đối chứng âm (tiêm đúng lỗi đó) đỏ 4/5 test.

### 2.2b (gốc) Nội dung nghiên cứu

107/108 component có `ChangeDetectionStrategy.OnPush`; riêng
[`toast-container.component.ts`](../projects/olkit/src/lib/toast/toast-container.component.ts)
không có. Nó đọc `toastService.toasts$()` (signal) nên vẫn chạy đúng, nhưng lệch
quy ước repo và chịu kiểm tra thay đổi mỗi chu kỳ.

**Không phải lỗi a11y** — kiểm lại thấy con `ol-toast` đã có `role="alert"` +
`aria-live` và **đã được test** (`toast.component.spec.ts`). Giả định ban đầu
của tôi rằng toast không được trình đọc màn hình đọc là **sai**.

### 2.3 🟠 `ol-collapse` — component mỏng nhất có trạng thái

23 dòng, 1 `model()`, template chỉ `[class.hidden]`. Không `aria-expanded`,
không `role`, không liên kết nút bấm ↔ vùng nội dung. Docs app dùng **9 chỗ**.

Chú thích trong mã cho thấy `toggle()` **từng có thân rỗng** (gọi không gập được
gì) và mới được vá. Mức test hiện tại: 4 `it()`.

---

## 3. Việc đang dở của phiên khác — chưa tính điểm

`git status` có **3 file chưa commit** trong `progress/`:

| file                            | dòng | export | test | docs |
| ------------------------------- | ---: | ------ | ---- | ---- |
| `progress-bar-top.component.ts` |   65 | ✅     | ❌   | ❌   |
| `loading-overlay.component.ts`  |   93 | ✅     | ❌   | ❌   |
| `progress-bar.service.ts`       |  100 | ✅     | ❌   | ❌   |

Đây là hạng mục tôi ghi ở BUG-019 (progress top bar + loading overlay), đang
được làm. **Không nên đụng vào.**

> **Cập nhật 2026-09-21**: ba file đó nay ĐÃ XONG — có 20 test
> (`progress-bar-loading.spec.ts`), demo trên `/progress`, và đều vào gói
> publish. Bảng trên là ảnh chụp giữa lúc làm. Kỳ vọng "110/110" ở ghi chú bên
> dưới đã đạt.

> ⚠️ **Cột `export` đổi GIỮA LÚC đo.** Lúc quét lần đầu, cả ba chưa có trong
> `public-api.ts`, và `OlProgressBarTop` là class duy nhất vắng mặt trong
> `.d.ts`. Ít phút sau, phiên kia thêm 3 dòng `export * from './lib/progress/…'`.
> Nên:
>
> - con số **107/108** ở mục 0 là ảnh chụp **trước** thay đổi đó;
> - sau khi phiên kia build lại, kỳ vọng là **110/110**.
>
> Ghi lại vì đây đúng cái bẫy "đọc lại file trước khi mô tả nó": bảng đo đã sai
> ngay lúc viết. Ba file vẫn **chưa có test và chưa có trang docs** — phần đó
> không đổi.

---

## 4. Những trục ĐẠT toàn bộ — không cần làm gì

| trục                           | kết quả           |
| ------------------------------ | ----------------- |
| class xuất được từ gói publish | 107/107 công khai |
| `OnPush`                       | 107/108           |
| bộ test chạy xanh              | 1697/1697         |
| selector trùng nhau            | **0**             |

### Một phép đo tôi đã bỏ vì nó vô nghĩa

Ban đầu tôi đếm "component không có nhánh `dark:`" → ra 83/108, nghe như lỗ hổng
lớn. **Sai.** `tokens.css` định nghĩa lại chính biến đó dưới `.dark`
(ví dụ `--text-body` ở dòng 47 và dòng 230), nên component dùng token ngữ nghĩa
**tự đổi màu mà không cần `dark:`**. Không có `dark:` là **đúng thiết kế**.

Ghi lại đây để không ai đo lại rồi kết luận nhầm lần nữa.

---

## 5. Đề nghị ưu tiên

1. **`ol-chart`: mở `TYPES` ra đủ 19 kiểu** — rẻ nhất, bịt lỗ hổng lớn nhất.
2. **Test cho `modal` + `drawer`** — chúng là vật chứa, bug BUG-019 nằm đúng đây.
3. **Thêm `OnPush` cho `ol-toast-container`** — một dòng.
4. **`ol-collapse`: thêm `aria-expanded` + liên kết nút↔vùng** — đang dùng 9 chỗ.
5. `speed-dial` (404 dòng / 4 test) — nâng test trước khi có người dùng lại.

# BUG-022 — Docs còn 210 thẻ thô thay vì component lib · 27 mã mẫu thiếu TypeScript

Trạng thái: ✅ **ĐÃ SỬA** (kiểm 2026-09-24) — Không còn `<button>` thô mang class `bg-brand`/`px-4 py-2` trong docs.

> Dòng trạng thái cũ: _**CHƯA SỬA** — tài liệu nghiên cứu._
> Ngày ghi: 2026-09-21 · Đo ở **cổng 4200** (đã in `location.port` mọi phép đo),
> viewport mặc định, theme mặc định.

Hai việc người dùng yêu cầu, đo riêng:

1. chỗ nào trong docs **chưa dùng thẻ trong lib** → mục 1-2
2. mã mẫu **hiển thị đủ HTML + TypeScript** chưa → mục 3
3. component **đã đồng bộ chưa** → mục 4

---

## 1. Còn 210 `<button>` thô trong phần RENDER của docs

Đã **loại trừ** mã mẫu (template literal `…Html`/`…Ts`, `<pre>`) — đây là thẻ
thật sự render ra màn hình, không phải chuỗi minh hoạ.

| thẻ thô   | số lượng | lẽ ra dùng                 |
| --------- | -------: | -------------------------- |
| `<button` |  **210** | `ol-button`                |
| `<input`  |       14 | `ol-input` / `ol-checkbox` |
| `<table`  |        8 | `ol-table`                 |
| `<select` |        3 | `ol-select`                |

Trải trên **25 trang**. Tập trung nhất:

| trang              | `<button>` thô |
| ------------------ | -------------: |
| `navbar-doc`       |             44 |
| `bottom-nav-doc`   |             41 |
| `dropdown-doc`     |             29 |
| `button-group-doc` |             29 |
| `sidebar-doc`      |             14 |
| `icons-doc`        |             13 |

## 2. Hậu quả đo được: hình học lệch khỏi design system

Không phải góp ý thẩm mỹ — đo `getComputedStyle` trên DOM thật:

| trang         | chiều cao `ol-button` | chiều cao nút thô                                  |
| ------------- | --------------------- | -------------------------------------------------- |
| `/navbar`     | 28, 36                | 28, 36, **42**                                     |
| `/bottom-nav` | 28, 36                | **20, 22, 24, 28, 30, 32, 36, 40, 42, 44, 46, 54** |
| `/dropdown`   | 28, 36                | 20, 22, 26, 28, 30, 32, 38, 40, **42**             |
| `/sidebar`    | 28, 36                | 20, 22, 28, 30, 36, 40, **42, 44**                 |

`ol-button` chỉ sinh ra **4 chiều cao** (28/36/40/48). Nút thô ở `/bottom-nav`
sinh ra **12 chiều cao khác nhau**, có cả 20/22/30/46/54px — những giá trị
**design system không bao giờ tạo ra**.

### Bo góc: hai token khác nhau bị dùng lẫn

```
--radius-md: 12px   ← ol-button dùng (class rounded-md)
--radius-lg: 16px   ← nút thô dùng (class rounded-lg)
```

Đếm trong docs: **36 nút thô dùng `rounded-lg`** (16px) và **33 nút dùng
`rounded-md`** (12px). Tức nút thô **không thống nhất với nhau**, chứ chưa nói
tới việc lệch `ol-button`.

Đo được trên `/navbar`: ba nút cùng là "nút icon trong thanh điều hướng" nhưng
ra `42px/12px`, `28px/16px`, `36px/16px` — ba hình học khác nhau.

### `ol-button` thừa sức thay

`ol-button` đã có đủ `color="ghost"`, `iconOnly`, `ariaLabel`, `size` — đúng ca
"nút icon nền trong suốt" mà docs đang tự vẽ tay.

**Đối chứng dương:** `blocks-doc` và `breadcrumb-doc` **đã làm đúng**:

```html
<ol-button trigger color="ghost" ariaLabel="Thêm tuỳ chọn"></ol-button>
```

Nên đây là việc đổi theo mẫu có sẵn, không phải thêm tính năng mới.

> ⚠️ Không đổi mù. Một số `<button>` nằm **bên trong** `ol-dropdown`,
> `ol-navbar` như phần tử được chiếu (`ng-content`) — chỗ đó thẻ thô có thể là
> đúng. Phải xem từng chỗ; con số 210 là **vùng cần soát**, không phải 210 lỗi.

---

## 3. Mã mẫu: 27/360 thiếu TypeScript mà demo lại cần

Tổng **360** thẻ `<app-doc-example>`:

| tình trạng                  | số lượng |
| --------------------------- | -------: |
| có cả `htmlCode` + `tsCode` |      317 |
| chỉ có `htmlCode`           |       40 |
| **không có mã nào**         |    **2** |

Trong 40 cái thiếu `tsCode`, **27 cái demo có tham chiếu thành viên TypeScript**
— tức người dùng copy mã mẫu về sẽ thiếu biến/hàm và **không chạy được**:

| trang            | dòng | ví dụ                         | thành viên TS bị thiếu                      |
| ---------------- | ---: | ----------------------------- | ------------------------------------------- |
| **`select-doc`** |  428 | 15. Bảy sự kiện               | `ghiNhatKy('opened')`, `nhatKy()`           |
| `select-doc`     |  106 | 2. Chọn nhiều — chip, trần    | `nhieuMon`, `pgOptions`                     |
| `select-doc`     |  142 | 4. Danh sách nghìn mục        | `dsLon`, `lopDaChon`                        |
| `select-doc`     |  184 | 6. Đặt trong modal — appendTo | `monTrongModal`, `moModal`                  |
| `select-doc`     |  211 | 7. Tự vẽ từng dòng            | `dsGiaoVienDayDu`, `gvPhuTrach`             |
| `select-doc`     |  280 | 10. Đường ngăn giữa nhóm      | `dsTheoNhom`, `monCoNgan`                   |
| `select-doc`     |  322 | 12. Ô tìm trong danh sách     | `dsCoIcon`, `monTimPanel`, `monLocIcon`     |
| `select-doc`     |  398 | 14. Nhãn cố định + ô tìm      | `dsKhoiDai`, `khoiCoTim`, `dsNguoi`         |
| `forms-doc`      |  222 | 3. Tiền tố & hậu tố           | `websiteVal`, `priceVal`, `showPassword`    |
| `forms-doc`      |  489 | 8. Chữ gợi ý (`ol-helper`)    | `demoPassword`, `passwordProgress`          |
| `forms-doc`      |  583 | Hàng công tắc                 | `demoNewsletter`, `demoCommunity`           |
| `forms-doc`      |  754 | Ô chọn (`ol-select`)          | `khoiThi` — **và không có `htmlCode` luôn** |
| `modal-doc`      |  238 | Hộp thoại bắt buộc trả lời    | `moAlertDialog('danger')`                   |
| `modal-doc`      |  307 | Datepicker trong modal        | `datepickerModalOpen`, `ngayTrongModal`     |
| `progress-doc`   |  314 | Lớp phủ chặn thao tác         | `thuPhuVung()`, `dangTaiVung`               |
| `drawer-doc`     |  110 | 2. Bốn hướng mở               | `huong`, `currentPlacement`                 |
| `speed-dial-doc` |  116 | 2. Bốn hướng bung             | `standardActions`                           |
| `tabs-doc`       |  393 | Ba biến thể còn lại           | `activeUnderlineTab`, `activeBoxedTab`      |
| `utilities-doc`  |  160 | Bảng lệnh ⌘K                  | `commandOpen`, `commandChosen`              |
| …                |      | (còn 8 mục nữa, xem script)   |                                             |

### Kiểm chứng một ca

`select-doc` dòng 428 — demo gắn 7 handler `(opened)="ghiNhatKy('opened')"` …
và render `@for (dong of nhatKy(); …)`. Thẻ chỉ khai `[htmlCode]="sukienHtml"`,
**không có `[tsCode]`**. Người copy sẽ thiếu cả `ghiNhatKy()` lẫn signal
`nhatKy`.

Ngay ví dụ **kế bên** (mục 16) lại làm đúng: `[htmlCode]="raceHtml"` +
`[tsCode]="raceTs"`. Nên đây là **bỏ sót**, không phải quy ước.

`select-doc` là trang nặng nhất: **8/16** ví dụ thiếu TS.

### Hai ví dụ không có mã nào

- `forms-doc` d754 — "Ô chọn (`ol-select`)"
- `toast-doc` d80 — _(sai dương của lần đo đầu, xem dưới)_

### ⚠️ Một sai dương tôi đã tự bắt

Lần quét đầu tôi báo **29** ca và có `toast-doc`, `dropdown-doc`, `icon-shape-doc`
trong danh sách. **Sai.** Regex cắt thẻ mở dừng ở dấu `>` đầu tiên, mà `>` này
nằm **bên trong chuỗi** `description="…<ol-toast-container />…"`, nên phần
`[tsCode]="setupTs"` phía sau bị cắt mất.

Sửa: viết bộ cắt **quét từng ký tự, bỏ qua `>` nằm trong dấu nháy**. Sau khi sửa
còn **27** ca. `toast-doc` thực tế **có đủ** `[htmlCode]="setupHtml"` +
`[tsCode]="setupTs"`.

Đây đúng bẫy đã ghi ở [regex-quet-the-html-bo-sot-dau-lon-hon]: `[^>]*` đứt giữa
chuỗi binding.

---

## 4. Đồng bộ component — ĐẠT

| phép đo                                               | kết quả                      |
| ----------------------------------------------------- | ---------------------------- |
| component công khai **không** có mặt ở trang docs nào | **0**                        |
| selector trùng nhau                                   | **0**                        |
| class có trong `.d.ts` gói publish                    | 107/107 công khai            |
| `npx ng test olkit`                                   | ✅ 135 file · 1697 test xanh |

Tức **không có component nào bị bỏ quên khỏi docs**. Vấn đề ngược lại: docs có
chỗ **tự vẽ tay thay vì gọi component đã có**.

---

## 5. Nghiệm thu

```bash
# 1) đếm thẻ thô trong phần render (bỏ mã mẫu)
#    PHẢI giảm dần về 0 ở các trang đã sửa
# 2) mọi app-doc-example mà demo cần TS thì phải có [tsCode]
```

```js
// đối chứng dương BẮT BUỘC in ra: không có nút nào = selector hỏng
console.log(location.port, location.pathname);
const ol = [...document.querySelectorAll('ol-button button')].filter(
  (b) => b.getBoundingClientRect().height > 0,
);
const tho = [...document.querySelectorAll('button')].filter(
  (b) => !b.closest('ol-button') && b.getBoundingClientRect().height > 0,
);
console.log('ol-button:', ol.length, '| nút thô:', tho.length);
const cao = (ds) =>
  [...new Set(ds.map((b) => Math.round(b.getBoundingClientRect().height)))].sort((a, b) => a - b);
console.log('cao ol :', cao(ol)); // kỳ vọng ⊂ [28,36,40,48]
console.log('cao thô:', cao(tho)); // PHẢI tiến về cùng tập trên
```

Chỉ đếm `classList` là **không đủ** — `rounded-lg` vs `rounded-md` đều "có class
bo góc", chỉ `getComputedStyle` mới lộ 16px vs 12px.

# BUG-028 — Bảng: thiếu `scope`/tên · icon sắp xếp **giả**, bấm không có gì

Trạng thái: ✅ **ĐÃ SỬA HẾT** (2026-09-24) — Mục 3 (sort giả) đã sửa từ trước — spec `table-sort.spec.ts` 8/8 xanh. Mục 1-2 (`scope`) sửa 2026-09-24: thêm `scope="col"` cho **34 thẻ `<th>`** trên 7 file, nay 64/64 có scope. Mục `caption` đo lại thì **2/2 demo `<ol-table>` đã có** — con số "0/7" trong tài liệu đếm nhầm cả `ol-table-row` và `ol-table-loading`. Thêm guard `npm run check:th-scope` (mẫu thử 6/6, tiêm lỗi bắt đúng dòng).

> Dòng trạng thái cũ: _**CHƯA SỬA** — tài liệu nghiên cứu._
> Ngày ghi: 2026-09-21 · Đo ở **cổng 4200**, viewport 1280×900, trang `/table`.

Hai việc khác nhau, gom một tài liệu vì cùng ở trang bảng:

1. mục 1-2: **tài liệu dạy thiếu** ngữ nghĩa bảng (lỗi docs, `ol-table` không sai)
2. mục 3: **icon sắp xếp giả** — mô tả hứa có, thực tế bấm không phản ứng

---

## 1. `ol-table` là KHUNG — ngữ nghĩa do người dùng tự viết

Đọc [`table.component.html`](../../projects/olkit/src/lib/table/table.component.html):
component chỉ dựng `<div class="overflow-x-auto"><table>` + `<caption>` (nếu có)

- `<ng-content />`. Toàn bộ `<thead>`, `<th>` do **nơi gọi** viết.

Input công khai: `striped` · `stripedColumns` · `hoverable` · `caption`.

Nên **thiếu `scope` KHÔNG phải lỗi component** — mà là lỗi của mã mẫu và demo
trong docs, vì người dùng sẽ chép đúng cái đang thấy.

### Đo

| phép đo                                                         | kết quả |
| --------------------------------------------------------------- | ------: |
| bảng dựng bằng `ol-table` trên `/table`                         |       2 |
| trong đó **không có tên** (không `caption`, không `aria-label`) | **2/2** |
| `<th>` trong các bảng đó                                        |       5 |
| `<th>` **không có `scope`**                                     | **5/5** |
| demo `<ol-table>` trong toàn bộ docs                            |       7 |
| demo có dùng `caption=`                                         | **0/7** |
| mã mẫu trang table dạy `scope=`                                 |   **0** |

**Đối chứng dương:** chính docs app có bảng làm ĐÚNG — `doc-api-table` đặt
`<th scope="col">` cho cả 4 cột (3 bảng, 12/12 `th` có `scope`). Nên đây không
phải "repo không biết `scope`", mà là **bảng API biết còn demo `ol-table` thì
không**.

### Xác nhận bằng cây trợ năng

`agent-browser snapshot -i` trên `/table` (328 dòng) cho ra:

```
- columnheader "Học sinh"
- columnheader "Điểm"
- cell "Nguyễn An"
- cell "9,0"
```

Có `columnheader` và `cell`, nhưng **không có node `table` mang tên nào** —
khớp với phép đo "2/2 bảng không có tên".

### Vì sao đáng sửa

Không có `scope`, trình đọc màn hình không ghép được ô dữ liệu với tiêu đề cột:
người dùng nghe "Nguyễn Văn A · 8.5 · Đã nộp" mà không biết 8.5 là cột nào.
Không có `<caption>`, bảng không có tên để nhảy tới trong danh sách bảng.

### Cách sửa

1. Thêm `scope="col"` cho mọi `<th>` trong **demo** và **mã mẫu** của
   `table-doc` (và mọi trang khác có `<ol-table>`).
2. Dùng `caption` cho ít nhất vài demo — input **đã có sẵn và đã được tả** ở
   bảng API (`table-doc.component.ts:374`), chỉ là chưa demo nào dùng.
3. Cân nhắc: ghi một dòng trong trang table nhắc người dùng rằng `ol-table` là
   khung, ngữ nghĩa `<th scope>` là **trách nhiệm của nơi gọi**.

---

## 2. Không có checkbox chọn hàng nào bị mất tên

Đo: **0** checkbox trong bảng thư viện → không có lỗi ở nhánh này. Ghi lại để
không phải đo lại.

---

## 3. 🔴 Icon sắp xếp GIẢ — mô tả hứa "Hỗ trợ sorting", bấm không có gì

Demo _"Bảng đầy đủ chức năng"_ ở
[`table-doc.component.html:113`](../../src/app/modules/docs/table-doc/table-doc.component.html#L113)
mô tả:

> "… Hỗ trợ **sorting**, hover effects và responsive trên mobile."

Nhưng markup chỉ là icon trang trí:

```html
<th class="py-3 px-4">
  <div class="flex items-center gap-1.5">
    <span>Bài tập &amp; Học sinh</span>
    <ol-icon name="sort" size="xs" class="text-fg-disabled"></ol-icon>
  </div>
</th>
```

### Đo trên DOM thật

| phép đo                                                                  | kết quả |
| ------------------------------------------------------------------------ | ------: |
| `<th>` có icon sắp xếp                                                   |       4 |
| trong đó **bấm được** (có `button`/`[role=button]`/`tabindex`/`onclick`) |   **0** |
| trong đó có **`aria-sort`**                                              |   **0** |
| `aria-sort` trong **toàn repo**                                          |   **0** |

Không một chỗ nào trong `projects/` lẫn `src/` dùng `aria-sort`.

### Vì sao nặng hơn "thiếu tính năng"

- người dùng **chuột**: thấy icon sắp xếp → bấm → không có gì xảy ra, tưởng hỏng
- người dùng **bàn phím**: không tab tới được, nên không biết có tồn tại
- người dùng **trình đọc màn hình**: nghe tên cột kèm một icon vô nghĩa

Icon `text-fg-disabled` có thể ngụ ý "chưa sắp xếp", nhưng **không có trạng thái
nào khác để chuyển sang** — bấm mãi vẫn thế.

### Cách sửa — chọn một, đừng để nửa vời

**Hướng A — bỏ icon** _(rẻ nhất, thật thà nhất)_

Xoá 4 `<ol-icon name="sort">` và sửa mô tả, bỏ chữ "Hỗ trợ sorting". Trang vẫn
đúng với những gì nó làm được.

**Hướng B — làm sắp xếp thật**

```html
<th
  scope="col"
  [attr.aria-sort]="cot === cotSapXep() ? (chieu() === 'asc' ? 'ascending' : 'descending') : 'none'"
>
  <button type="button" (click)="doiSapXep(cot)" class="flex items-center gap-1.5">
    <span>Bài tập &amp; Học sinh</span>
    <ol-icon [name]="iconSapXep(cot)" size="xs" />
  </button>
</th>
```

Ba điều bắt buộc nếu theo hướng B:

1. `aria-sort` chỉ đặt trên **đúng một** `<th>` tại một thời điểm; các cột còn
   lại để `none` hoặc bỏ hẳn thuộc tính.
2. Nút bấm phải là `<button>` thật (tab tới được), không phải `<div (click)>`.
3. Icon phải **đổi theo trạng thái** (`sort` → `sort-asc` → `sort-desc`), nếu
   không thì vẫn là icon giả, chỉ khác là bấm được.

> **Đây là quyết định của người sửa, không phải của tôi**: nếu `ol-table` cố ý
> chỉ là khung thì sắp xếp thuộc về nơi gọi, và hướng A là đúng. Nếu muốn lib
> lo luôn thì cần thêm component `ol-table-sort-header` — việc lớn hơn nhiều.

---

## 4. Nghiệm thu

```js
console.log(location.port, location.pathname); // phải /table

// (a) bảng thư viện phải có tên và scope
const olt = [...document.querySelectorAll('ol-table table')];
console.log('bảng lib:', olt.length); // ĐỐI CHỨNG DƯƠNG: 0 = selector hỏng
console.log(
  'không tên:',
  olt.filter((t) => !t.querySelector('caption') && !t.getAttribute('aria-label')).length,
); // PHẢI = 0
console.log(
  'th thiếu scope:',
  olt.reduce(
    (s, t) => s + [...t.querySelectorAll('th')].filter((x) => !x.getAttribute('scope')).length,
    0,
  ),
); // PHẢI = 0

// (b) icon sắp xếp: hoặc bấm được, hoặc không tồn tại
const th = [...document.querySelectorAll('th')].filter((x) =>
  x.querySelector('ol-icon[name^=sort]'),
);
const bamDuoc = th.filter((x) => x.querySelector('button,[role=button]') || x.tabIndex >= 0);
console.log('th có icon sort:', th.length, '| bấm được:', bamDuoc.length);
// PHẢI: th.length === bamDuoc.length  (hướng B)  HOẶC  th.length === 0 (hướng A)
```

Điều kiện `th.length === bamDuoc.length` quan trọng hơn `bamDuoc.length > 0`:
nó bắt được cả ca "sửa một cột quên ba cột".

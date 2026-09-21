# BUG-014 — Playground: cột thuộc tính chỉ hiện 31-81% · 99 lượt màu thô vì Figma thiếu trục màu

Trạng thái: **MỤC 1 ĐÃ SỬA** (2026-09-21) — mục 4 (99 lượt màu thô) chờ Figma vẽ trục màu.
Ngày ghi: 2026-09-16 · Đo ở cổng **4311**, theme mặc định
(`data-theme = null`, không `.dark`), viewport 1280×900.

Người dùng báo: _"playground bị đè và hiển thị so với code mẫu đang không đúng
không chuẩn"_. Đo ra **một lỗi thật** (cột thuộc tính bị cắt), **hai báo động
giả** (mã mẫu, đè nhau), và **một phát hiện phụ** (màu thô trong lib).

| #   | việc                            | kết quả                                                  |
| --- | ------------------------------- | -------------------------------------------------------- |
| 1   | cột thuộc tính bị cắt           | 🔴 **LỖI** — 11/15 trang chỉ thấy 31-81% control         |
| 2   | phần tử đè lên nhau             | ✅ **không có** — 0 cặp chồng lấn thật                   |
| 3   | mã mẫu khớp preview             | ✅ **khớp** — 3 ca nghi ngờ đều là sai dương             |
| 4   | màu thô trong lib               | 🟡 **104 lượt**, trong đó **99 vì Figma thiếu trục màu** |
| 4b  | khung xem trước theo breakpoint | ✅ **đúng** — iframe 375/768px, có nội dung thật         |
| —   | playground đủ control           | ✅ `check:playground` ĐẠT — 49 playground, 107 selector  |

---

## 1. ✅ Cột thuộc tính cao cố định 352px — ĐÃ SỬA

> **ĐÃ SỬA 2026-09-21 — hướng (1) như mục này khuyên, có điều chỉnh.**
>
> `lg:h-[22rem]` (cố định 352px) → `lg:max-h-160` (trần 640px). Đo lại
> `/autocomplete`: **24% → 44%**, che mất 1095px → 807px.
>
> Số đo của mục này hơi lạc quan: đo lại thấy `/autocomplete` có **21 control**
> và nội dung **1447px**, chỉ thấy **24%** (mục này ghi 17 control / 1130px /
> 31%).
>
> **Điều chỉnh so với đề xuất:** không bỏ hẳn chiều cao mà dùng TRẦN. Bỏ hẳn
> thì trang 21 control kéo khung playground cao 1447px — dài hơn một màn hình.
>
> Khung xem trước bên cạnh phải đổi `lg:h-[22rem]` → `lg:min-h-88` (cùng 352px):
> hai cột là ô grid nên tự `stretch`; giữ `h-` cứng ở đó sẽ khoá chiều cao
> chung và cột thuộc tính lại bị xén như cũ. Đo xác nhận `haiCotBangNhau: true`.
>
> **Dấu hiệu còn nội dung bên dưới** — mục này yêu cầu đúng. Dùng
> `overflow-y-scroll` (thanh cuộn luôn hiện). Đã thử `mask-image` mờ mép dưới
> và **BỎ**: CSS thuần không biết có cuộn được hay không nên trang 4 control
> (`/tree`) cũng bị mờ vô cớ — đo `moVoCo: true`.

### Nội dung nghiên cứu gốc

### Đo

Cột thuộc tính khai
`space-y-3.5 bg-neutral-secondary p-4 lg:h-[22rem] lg:overflow-y-auto`
([doc-playground.component.html](../../src/app/common/doc-playground/doc-playground.component.html))
— cao **cố định 22rem = 352px**, cuộn dọc.

| trang                            | control | thấy ngay | nội dung | **tỷ lệ thấy** |
| -------------------------------- | ------- | --------- | -------- | -------------- |
| `/autocomplete`                  | 17      | 5         | 1130px   | **31%**        |
| `/timepicker`                    | 17      | 5         | 1126px   | **31%**        |
| `/badge`                         | 15      | 5         | 1041px   | **34%**        |
| `/avatar`                        | 13      | 5         | 882px    | 40%            |
| `/buttons`                       | 11      | 4         | 849px    | 41%            |
| `/card`                          | 11      | 5         | 730px    | 48%            |
| `/alerts`                        | 9       | 5         | 614px    | 57%            |
| `/modal`                         | 8       | 5         | 586px    | 60%            |
| `/dropdown`                      | 8       | 5         | 560px    | 63%            |
| `/rating`                        | 7       | 5         | 495px    | 71%            |
| `/toggle`                        | 7       | 5         | 478px    | 74%            |
| `/tabs`                          | 6       | 5         | 432px    | 81%            |
| `/table` · `/tree` · `/carousel` | 4       | 4         | 352px    | 100% ✅        |

**11/15 trang** phải cuộn. Trang nhiều control nhất phải cuộn **3 lần** mới xem
hết — mà khung chỉ cao bằng 1/3 nội dung nên rất dễ tưởng đó là toàn bộ API.

### Vì sao người dùng thấy như "bị đè"

Chụp `/badge` ở 1280px: control `rightIcon` **bị cắt ngang giữa chừng** ngay
mép dưới cột, khối mã nền đen bắt đầu ngay bên dưới. Nhìn như hai khối chồng
lên nhau, thực chất là **một khối bị xén**.

Đo chính xác: cột kết thúc ở `y=504`, khối mã bắt đầu ở `y=504` — **chồng lấn
0px**. Không phải lỗi z-index hay position.

### Sửa thế nào

Vấn đề là **chiều cao cố định không liên quan tới số control**. Ba hướng:

1. **Bỏ chiều cao cố định, cho cột cao theo nội dung** — `lg:max-h-[…]` thay
   `lg:h-[22rem]`, và bỏ `overflow-y-auto` khi nội dung ngắn. Khung playground
   cao lên nhưng người đọc thấy hết API. **Khuyên dùng.**
2. **Giữ cuộn nhưng nâng trần** — `lg:h-[32rem]` (512px) cho ~8 control thấy
   ngay. Vẫn cắt ở trang 17 control.
3. **Hai cột control khi nhiều** — `lg:grid-cols-2` bên trong cột khi
   `controls.length > 8`. Giữ chiều cao, tăng mật độ.

Hướng (1) đơn giản nhất và hợp với việc trang docs vốn cuộn dọc — không có lý
do gì bắt người đọc cuộn **trong** một khung đã nằm trong trang cuộn.

Nếu giữ cuộn (hướng 2 hoặc 3) thì **phải có dấu hiệu nhìn thấy được** rằng còn
nội dung bên dưới: bóng mờ ở mép, hoặc thanh cuộn luôn hiện. Hiện tại không có
gì báo, nên người đọc không biết mình đang xem thiếu.

### Nghiệm thu

```js
console.log(location.port, location.pathname, document.documentElement.clientWidth);
const pg = document.querySelector('app-doc-playground');
const cot = [...pg.querySelectorAll('div')].find(
  (d) =>
    /auto|scroll/.test(getComputedStyle(d).overflowY) && d.querySelectorAll('label').length > 0,
);
if (!cot) {
  console.log('không có cột cuộn → đã sửa theo hướng (1)');
} else {
  const cr = cot.getBoundingClientRect();
  const lbl = [...cot.querySelectorAll('label.block')];
  const hien = lbl.filter((l) => {
    const r = l.getBoundingClientRect();
    return r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1;
  }).length;
  console.log(
    'control:',
    lbl.length,
    '| thấy ngay:',
    hien,
    '| tỷ lệ:',
    Math.round((cr.height / cot.scrollHeight) * 100) + '%',
  );
  // đối chứng dương: lbl.length phải > 0 — ra 0 nghĩa là selector hỏng
}
```

Đo ở `/autocomplete` hoặc `/timepicker` (17 control — ca xấu nhất), **không**
đo ở `/table` (4 control, vốn đã 100%).

> **Bẫy khi đo:** có **hai** div mang class `lg:h-[22rem]` trong playground —
> một là khung xem trước (rỗng, 0 label), một là cột thuộc tính. Bắt theo class
> sẽ lấy nhầm cái đầu và ra `control=0` ở mọi trang. Phải lọc theo
> `overflowY` **và** có label.

---

## 2. ✅ Không có phần tử đè lên nhau

Quét mọi cặp anh-em trong playground, tính diện tích giao nhau > 25% diện tích
phần tử nhỏ hơn, trên 10 trang:

| kết quả              |                |
| -------------------- | -------------- |
| cặp chồng lấn báo về | 2 mỗi trang    |
| sau khi lọc          | **0 lỗi thật** |

Hai cặp đó luôn là `rect` và `path` **bên trong cùng một SVG** — hình vẽ chồng
nhau là bình thường, không phải lỗi bố cục.

Cột thuộc tính và khối mã **không** chồng lấn (đo: cột `bottom=504`, mã
`top=504`, `position: static`, `z-index: auto` cả hai).

---

## 3. ✅ Mã mẫu khớp preview

Ba trang ban đầu báo _"mã tự đóng nhưng preview có ruột"_ — kiểm từng cái thì
đều **đúng**:

| trang       | mã mẫu                                     | "ruột" preview      | kết luận                         |
| ----------- | ------------------------------------------ | ------------------- | -------------------------------- |
| `/toggle`   | `<ol-toggle label="Nhận thông báo" … />`   | `Nhận thông báo`    | chữ do **input `label`** sinh ra |
| `/rating`   | `<ol-rating score="4,2" … />`              | `4,2`               | chữ do **input `score`** sinh ra |
| `/progress` | `<ol-progress label="Tiến độ ôn tập" … />` | `Tiến độ ôn tập65%` | chữ do **input `label`** sinh    |

Không trang nào cần `slotContent`. Thẻ tự đóng là **chuẩn** cho component nhận
nội dung qua input thay vì `ng-content`.

> Bài học đo: "preview có `textContent`" **không** đồng nghĩa "có nội dung
> chiếu". Phải phân biệt chữ do component tự sinh từ input với chữ người dùng
> truyền vào. Kiểm bằng cách so chữ đó với giá trị của các input trong mã mẫu.

---

## 4. 🟡 104 lượt màu bậc số trong lib — 99 lượt vì FIGMA THIẾU trục màu

### Đo

Quét class màu bậc số (`bg-gray-900`, `text-purple-600`…) thay vì token ngữ
nghĩa, phân theo **nguồn là lib hay docs**:

| trang        | trong lib | trong docs |
| ------------ | --------- | ---------- |
| `/chart`     | **78**    | 0          |
| `/carousel`  | 20        | 0          |
| `/progress`  | 15        | 0          |
| `/banner`    | 15        | 0          |
| `/jumbotron` | 11        | 0          |
| `/avatar`    | 0         | 10         |
| `/buttons`   | 2         | 6          |

Gần như toàn bộ nằm **trong thư viện**, viết cứng trong mã — không phải dữ liệu
mẫu của trang docs.

### `check:tokens` báo ĐẠT là ĐÚNG, không phải lỗ hổng

Guard **thấy đủ 104 lượt** và liệt kê từng chỗ (`--chi-tiet`). Nó dùng **ngưỡng
theo thư mục**, mỗi ngưỡng kèm lý do:

| thư mục                            | ngưỡng    | lý do ghi trong guard                                                |
| ---------------------------------- | --------- | -------------------------------------------------------------------- |
| `chart`                            | 56        | SVG vẽ tay; Figma trang Charts **không bind biến nào** (0/1710 fill) |
| `speed-dial`                       | 21        | **Figma không có trục màu** cho component này                        |
| `button`                           | 8         | nhánh outline dark/light — **chưa bind token trong Figma**           |
| `jumbotron`                        | 5         | gradient và biến thể light/dark **ngoài Figma**                      |
| `device-mockup`                    | 3         | ba chấm giả lập cửa sổ macOS                                         |
| `spinner`                          | 3         | bốn màu trạng thái; **Figma chỉ có trục Size và Track**              |
| `banner` · `carousel` · `progress` | 2 mỗi cái | **ngoài Figma**                                                      |
| `forms` · `tooltip`                | 1 mỗi cái | **ngoài Figma**                                                      |

Phân loại theo lý do:

| nhóm                                      | lượt   |
| ----------------------------------------- | ------ |
| **Figma thiếu trục màu / chưa bind biến** | **99** |
| lý do khác (hình minh hoạ macOS…)         | 5      |

### Đây là danh sách "Figma cần vẽ thêm"

95% màu thô tồn tại vì **thiết kế chưa quy định màu cho ca đó**, không phải vì
code làm ẩu. Muốn xoá màu thô thì Figma phải vẽ trước:

| cần Figma bổ sung                                                | ảnh hưởng           |
| ---------------------------------------------------------------- | ------------------- |
| **trục màu cho `ol-chart`** — 1710 fill hiện không bind biến nào | 56 lượt, nhiều nhất |
| **trục màu cho `ol-speed-dial`**                                 | 21 lượt             |
| **nhánh outline dark/light của `ol-button`**                     | 8 lượt              |
| gradient cho `ol-jumbotron` / `ol-banner`                        | 7 lượt              |
| bốn màu trạng thái `ol-spinner` (Figma chỉ có Size + Track)      | 3 lượt              |
| theme light/brand của `ol-tooltip`, nền disabled `tag-input`     | 2 lượt              |

Ghi vào tài liệu Figma-thiếu (plan mục B3) thay vì cố dọn trong code — dọn mà
không có token thì chỉ đổi màu thô này lấy màu thô khác.

### Việc trong code: 16 lượt trong docs app

`/avatar` 10 lượt `bg-neutral-800`, `/buttons` 6 lượt `purple-*`. Đây là docs
app tự viết, **không vướng Figma** — sửa được ngay bằng token có sẵn.

`check:tokens` **không gác `src/app`** (chỉ quét `projects/olkit/src/lib`), nên
số này sẽ còn tăng. Đáng mở rộng vùng quét — cùng loại việc với bài học "guard
chỉ gác cây mã nó quét".

---

## 4b. ✅ Khung xem trước theo breakpoint — hoạt động đúng

Kiểm `app-doc-example` (14 khung trên `/buttons`, 42 nút breakpoint):

| chế độ  | `style.width` | bề rộng đo được  | iframe có nội dung |
| ------- | ------------- | ---------------- | ------------------ |
| Mobile  | 375px         | **377px**        | ✅                 |
| Tablet  | 768px         | **770px**        | ✅                 |
| Desktop | —             | iframe **bị gỡ** | —                  |

Chênh 2px là **đúng thiết kế**: khung dùng `box-content` + viền 1px mỗi bên, và
chính chú thích trong mã đã ghi lý do (_"viền ăn vào bề rộng, viewport bên
trong chỉ còn 766px — thiếu 2px"_).

Cơ chế: mobile/tablet dựng một `<iframe>` riêng có viewport thật, nên breakpoint
`md:`/`lg:` bên trong chạy đúng — không phải chỉ thu hẹp bề rộng khung.

> **Sai dương đã tránh:** khối gốc **vẫn nằm trong DOM** khi ở chế độ mobile
> (iframe đọc `innerHTML` của nó) nhưng co về **34px**. Đo nhầm khối đó sẽ kết
> luận "breakpoint hỏng". Phải đo `<iframe>`, không đo khối `@container`.

---

## 5. Thứ tự đề xuất

| #   | việc                                                                  | mức                                     |
| --- | --------------------------------------------------------------------- | --------------------------------------- |
| 1   | Bỏ `lg:h-[22rem]` của cột thuộc tính (hướng 1 mục 1)                  | 🔴 ảnh hưởng **11/15 trang playground** |
| 2   | Dọn 16 lượt màu thô trong `src/app`                                   | 🟡 sửa được ngay, không vướng Figma     |
| 3   | Mở rộng `check:tokens` quét cả `src/app`                              | 🟡 chặn tái phát                        |
| 4   | Ghi danh sách "Figma thiếu trục màu" (99 lượt) vào tài liệu đối chiếu | 🟡 việc thiết kế, không phải code       |

Việc (1) chỉ sửa một class nhưng cần đo lại **cả 15 trang** vì nó đổi chiều cao
khung playground — kiểm khối mã bên dưới không bị đẩy sai chỗ.

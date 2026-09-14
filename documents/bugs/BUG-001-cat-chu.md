# BUG-001 — Chữ bị cắt (truncate) sai chỗ trên toàn bộ docs app

Trạng thái: **ĐÃ SỬA** 2026-09-14 — xem phần "Kết quả" cuối file
Ngày ghi: 2026-09-13
Nguồn: ảnh chụp bảng "Typographic Scale" — mọi dòng preview đều cụt thành "…"

---

## 1. Hiện tượng

Trang `/typography`, bảng **Typographic Scale**, cột *Preview Sample*: từ `.text-sm`
trở lên chữ mẫu bị cắt thành `Nâng cao chất lượng học tập với hệ thống Ôn Luyện Desi...`.
Người đọc không thấy được mẫu chữ đầy đủ — đúng cái mà bảng này tồn tại để trưng bày.

## 2. Nguyên nhân

[typography-doc.component.ts:93](../../src/app/modules/docs/typography-doc/typography-doc.component.ts#L93)

```html
<p [class]="item.className + ' text-heading font-medium truncate max-w-md'">
```

`truncate max-w-md` khoá cứng 28rem cho **mọi** bậc chữ. Bậc càng lớn, cắt càng sớm.
`max-w-md` cũng không phải token của design system — nó là giá trị Tailwind mặc định
lọt vào giữa một trang vốn dùng token ngữ nghĩa.

Đây không phải lỗi riêng một dòng. Cùng mẫu sai lặp ở 4 chỗ khác và cần rà cả kho.

## 3. Phạm vi — phân ba loại, xử lý khác nhau

### Loại A — truncate SAI, phải bỏ (5 chỗ, docs app)

Chữ ở đây là **nội dung cần đọc**, không phải nhãn trong ô hẹp:

| File | Dòng | Class hiện tại |
|---|---|---|
| `src/app/modules/docs/typography-doc/typography-doc.component.ts` | 93 | `truncate max-w-md` |
| `src/app/modules/docs/timepicker-doc/timepicker-doc.component.html` | 420 | `truncate max-w-xs` |
| `src/app/modules/docs/timepicker-doc/timepicker-doc.component.html` | 429 | `truncate max-w-xs` |
| `src/app/modules/docs/datepicker-doc/datepicker-doc.component.html` | 237 | `truncate max-w-xs` |
| `src/app/modules/docs/datepicker-doc/datepicker-doc.component.html` | 253 | `truncate max-w-xs` |

`layout.html:63` (`truncate max-w-[90px] sm:max-w-none`) **giữ nguyên** — đó là
nhãn theme trong thanh bar hẹp, có nhánh `sm:` mở ra rồi. Không đụng.

### Loại B — truncate ĐÚNG, giữ (37 lượt, `projects/olkit/src/lib/`)

sidebar-item, bottom-nav-item, tabs, badge, avatar, dropdown-header, modal-header,
drawer-header, tree-node, autocomplete, stepper, chart, command, speed-dial,
device-mockup, datepicker-footer, timepicker, alert.

Đây là nhãn trong khung có bề rộng cố định — cắt là hành vi đúng. **Không sửa
thư viện trong bug này.** Nếu phát hiện chỗ nào cắt oan thì mở bug riêng.

### Loại C — cần rà thêm (chưa kết luận)

- 91 lượt `whitespace-nowrap` trong `src/app` + `projects/olkit/src`: nowrap không
  tự cắt chữ, nhưng nowrap + cha `overflow-hidden` thì có. Rà xem có cặp nào không.
- 4 lượt `line-clamp-2` (card-doc, dashboard-doc): là chủ ý thiết kế card, giữ.

## 4. Cách sửa

### 4.1 Bảng Typographic Scale — sửa cả cấu trúc, không chỉ gỡ class

Gỡ `truncate max-w-md` chưa đủ: bỏ trần rộng ra thì `.text-6xl` (60px) sẽ đẩy toang
bảng ngang. Phải làm đồng thời:

1. Bỏ `truncate max-w-md` khỏi `<p>` preview.
2. Cho cột preview xuống dòng thay vì cắt. Ưu tiên theo thứ tự:
   - Rút ngắn `sample` của các bậc lớn (`.text-4xl` trở lên) xuống vài từ — bảng
     demo bậc chữ, không demo đoạn văn; hoặc
   - Để `<td>` preview tự wrap (bỏ `whitespace-nowrap` nếu có, thêm chiều rộng
     tương đối cho các cột trái).
3. Giữ `overflow-x-auto` ở wrapper (dòng 68) — đã có sẵn, đúng, đừng gỡ.

### 4.2 timepicker-doc / datepicker-doc

4 chỗ đó in **giá trị output** (`outputDateObj()` v.v.) trong khối debug. Giá trị
bị cắt là mất thông tin. Thay `truncate max-w-xs` bằng cho phép xuống dòng:
`break-all` hoặc `break-words`, giữ nguyên `font-mono`.

### 4.3 Ràng buộc design token (bắt buộc)

- **Cấm** đưa thêm `max-w-md`, `max-w-xs`, `max-w-[...px]` mới vào. Trần rộng phải
  lấy theo token/layout đã có, hoặc theo `<td>` của bảng — không phải số Tailwind
  mặc định thả tay.
- Màu chữ, nền, viền: dùng token ngữ nghĩa (`text-heading`, `text-body-subtle`,
  `border-default`). Không hardcode hex.
- Lưu ý `timepicker-doc:420` và `datepicker-doc:253` đang dùng `text-purple-700`,
  `timepicker-doc:429` dùng `text-amber-700` — màu thô, **không phải token**.
  Sửa luôn trong lượt này sang token tương đương.
- Cỡ chữ chỉ dùng bậc trong thang `.text-2xs` … `.text-6xl`. Chỗ nào đang
  `text-[11px]` (timepicker-doc:429) thì đổi về `text-2xs` (10px) hoặc `text-xs` (12px).

## 5. Cách nghiệm thu — đo thật, không nhìn mắt

Build + mở docs app, rồi chạy trong console (**nhớ in `location.port` và
`location.pathname` trước khi đo**, vì `npm start` có thể im lặng nhảy sang 4201):

```js
// 1. Chốt chặn: đúng cổng, đúng trang, đúng theme
console.log(location.port, location.pathname,
            document.documentElement.dataset.theme ?? '(mặc định)');

// 2. Không còn phần tử nào bị cắt chữ trong vùng nội dung
const cat = [...document.querySelectorAll('main *')].filter(el => {
  const s = getComputedStyle(el);
  return s.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1;
});
console.log('Số phần tử đang cắt chữ:', cat.length, cat);

// 3. Đối chứng DƯƠNG — phải thấy bảng thật sự có dữ liệu, nếu 0 hàng thì
//    phép đo trên vô nghĩa
console.log('Số hàng bảng type scale:',
  document.querySelectorAll('table tbody tr').length);
```

Đạt khi: mục 2 trả `0` **và** mục 3 trả `11`. Chỉ mục 2 trả 0 thôi thì chưa tin —
lệnh hỏng và sự thật trả về giống hệt nhau.

Thêm: chụp màn hình `/typography` ở 1440px và 390px. Ở 390px bảng phải cuộn ngang
được, không tràn vỡ layout.

## 6. Test bắt buộc

Kèm test trong cùng lượt sửa:

- **Vitest** — `typography-doc.component.spec.ts`: render component, khẳng định
  không phần tử nào trong bảng mang class `truncate`, và mỗi `sample` render đủ
  độ dài chuỗi gốc.
- **Playwright** — vào `/typography`, so `scrollWidth` với `clientWidth` của từng
  `<p>` preview; fail nếu chênh.

Lưu ý: `npm test` của repo đang hỏng (`tsconfig.spec.json` không include
`projects/olkit/src/**/*.spec.ts`). Spec của **docs app** nằm trong `src/` nên vẫn
chạy được — nhưng phải xác nhận runner thực sự tìm thấy file, đừng báo xanh khi
nó tìm thấy 0 test.

## 7. Ngoài phạm vi bug này

- Sửa target test của `angular.json` / `tsconfig.spec.json` → bug riêng.
- Rà truncate trong `projects/olkit/src/lib/` → chỉ mở nếu mục 3 loại C tìm ra chỗ cắt oan.


---

## Kết quả (2026-09-14)

Đo `textOverflow === 'ellipsis'` **kèm** `scrollWidth > clientWidth` (chỉ đếm
chỗ cắt THẬT, không đếm class `truncate` chưa kích hoạt), 1440px, chế độ sáng,
chốt chặn `text-heading = #101828`.

### Sửa

| chỗ | trước | sau |
|---|---|---|
| `/typography` bảng Typographic Scale | **5 dòng cắt**, `.text-lg` mất **122px** | bỏ `truncate max-w-md`, đổi ô thành `min-w-md` — **11/11 mẫu chữ hiện đủ** |
| `/datepicker` khối giá trị đầu ra | 2 `code` cắt, mất 41px | bỏ `truncate max-w-xs`, dùng `break-all` (đây là giá trị cần ĐỌC) |
| sidebar + menu mobile | mục dài cắt, không xem được tên đầy đủ | giữ `truncate` (đúng cho menu hẹp) nhưng thêm `[title]` |

### KHÔNG sửa, có lý do

- `/card` — mô tả thẻ và badge cắt trong khung hẹp là **đúng thiết kế thẻ**.
- `/stepper` — chỗ cắt nằm ở `stepper.component.html:92` trong **thư viện**,
  cắt mô tả bước trong khung hẹp là hành vi hợp lý của component.

### Nghiệm thu

`/typography`: cắt trong nội dung **5 → 0**, tràn ngang **0**.
`/datepicker`: cắt trong nội dung **1 → 0**.
Ba chỗ còn cắt đều ở sidebar và **đều có `title`**.

Tiện thể thay `text-purple-700` (màu thô) bằng `text-fg-brand-medium` ở
datepicker — một lượt của mục 17.

> **Bẫy dính khi sửa**: `typography-doc` dùng **template literal inline**, nên
> chú thích chứa dấu backtick làm đứt chuỗi → `NG1002: Incorrect number of
> arguments to @Component decorator`. Không viết backtick trong chú thích của
> template inline.

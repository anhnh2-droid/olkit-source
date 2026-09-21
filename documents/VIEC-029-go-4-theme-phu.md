# VIỆC-029 — Gỡ 4 theme phụ, giữ Ôn Luyện sáng/tối

Trạng thái: **CHƯA LÀM** — bản kê chi tiết để thực hiện.
Ngày đo: 2026-09-21 · Nhánh `docs/bug-plan`.

Đây là yêu cầu của người dùng:

> "về theme thì ở trên code có nhiều theme figma có ít theme thì xoá theme ở
> trên code đi dùng 1 cái ôn luyện giao diện sáng tối thôi, sau này tao phát
> triển thêm giao diện tiểu học trên lib này nữa thì làm sau"

**Quan trọng:** giữ nguyên **cơ chế** `data-theme` — chỉ gỡ 4 bộ giá trị.
Theme "tiểu học" sau này sẽ cắm vào đúng cơ chế đó.

---

## 1. Hiện trạng đo được

Bộ chọn theme trên thanh đầu trang có **5 mục**:

```
default · minimal · enterprise · playful · mono
```

Cả 4 theme phụ **đã cài đặt đầy đủ**, không phải khung rỗng — đo
`getComputedStyle` trên `<html>` sau khi đổi `data-theme`:

| theme       | `--radius-md` | `--radius-lg` | `--bg-brand` | `--text-body` |
| ----------- | ------------- | ------------- | ------------ | ------------- |
| **default** | **12px**      | **16px**      | **#2b4182**  | **#4a5565**   |
| minimal     | 0px           | 0px           | #0f172a      | #475569       |
| enterprise  | 6px           | 8px           | #1e3a8a      | #52525b       |
| playful     | 18px          | 24px          | #9333ea      | #6b21a8       |
| mono        | 10px          | 14px          | #09090b      | #27272a       |

`default` **không đặt** `data-theme` (thuộc tính vắng mặt) — đó là Ôn Luyện.

---

## 2. Khối lượng: 640/1015 dòng `tokens.css` = **63% file**

Đếm bằng cân ngoặc từng khối:

| theme                         | số dòng |
| ----------------------------- | ------: |
| `minimal`                     |     159 |
| `enterprise`                  |     159 |
| `playful`                     |     161 |
| `mono`                        |     161 |
| **tổng**                      | **640** |
| còn lại (Ôn Luyện sáng + tối) | **375** |

Mỗi theme có **hai** khối, đúng như CLAUDE.md mô tả:

```
dòng 359  [data-theme='minimal']            ← sáng
dòng 439  .dark[data-theme='minimal'],
dòng 440  [data-theme='minimal'].dark       ← tối
dòng 523  [data-theme='enterprise']
dòng 603  .dark[data-theme='enterprise'], …
dòng 687  [data-theme='playful']
dòng 768  .dark[data-theme='playful'], …
dòng 853  [data-theme='mono']
dòng 934  .dark[data-theme='mono'], …
```

Tức **vùng cần xoá là dòng 359 → hết file**, và phần Ôn Luyện nằm trọn ở
dòng 1–358. Gỡ xong `tokens.css` còn **375 dòng**.

---

## 3. Ngoài CSS chỉ còn **2 file** phải sửa

Quét `src/` và `projects/` (đã loại `font-mono`, `monospace` — hai chuỗi này
gây sai dương nặng, danh sách thô có 10 file):

### 3.1 `src/app/modules/layout/layout.ts`

```ts
// dòng 120-123 — xoá 4 mục
{ id: 'minimal',    name: 'Minimal (0px radius)',   icon: 'minimize' },
{ id: 'enterprise', name: 'Enterprise (Compact)',   icon: 'case' },
{ id: 'playful',    name: 'Playful (Rounded)',      icon: 'star' },
{ id: 'mono',       name: 'Mono (High Contrast)',   icon: 'sun' },
```

**GIỮ NGUYÊN** dòng 399-401 — đây là cơ chế, không phải dữ liệu:

```ts
document.documentElement.removeAttribute('data-theme'); // ← giữ
document.documentElement.setAttribute('data-theme', themeId); // ← giữ
```

Sau khi xoá, danh sách còn mỗi `default`. Cân nhắc: bộ chọn chỉ còn 1 mục thì
**ẩn hẳn bộ chọn** hay giữ để sau cắm "tiểu học"? — Người dùng đã nói sẽ thêm
theme mới, nên **giữ bộ chọn**, chỉ còn 1 mục là chấp nhận được; hoặc ẩn bằng
`@if (themes.length > 1)`.

### 3.2 `src/app/modules/docs/bat-dau-doc/bat-dau-doc.component.ts`

```ts
// dòng 61-62 — mã MẪU dạy người dùng
// Theme thay thế: đặt data-theme trên <html>
document.documentElement.dataset['theme'] = 'minimal';
```

Đây là **chuỗi mã mẫu** trong trang "Bắt đầu". Sau khi gỡ `minimal`, mã mẫu này
dạy một theme không còn tồn tại. Đổi sang ví dụ trung tính hoặc bỏ đoạn.

---

## 4. Thứ tự làm

1. Xoá dòng **359 → hết file** trong `projects/olkit/src/styles/tokens.css`.
2. Xoá 4 mục ở `layout.ts:120-123`.
3. Sửa mã mẫu `bat-dau-doc.component.ts:61-62`.
4. Chạy `npm test -- --watch=false` và `npm run build`.
5. Mở `/` kiểm mắt: bo góc nút vẫn 12px, màu thương hiệu vẫn `#2b4182`.

**Đừng đụng** `theme.css`, `primitives.css`, `layout.css`, `isolation.css` —
chúng không khai theme phụ.

---

## 5. Nghiệm thu

```js
console.log(location.port, location.pathname);
// (a) bộ chọn theme không còn 4 mục phụ
const sel = document.querySelector('select');
console.log(
  'option:',
  [...sel.options].map((x) => x.value),
);
// PHẢI: không chứa minimal / enterprise / playful / mono

// (b) đặt data-theme cũ KHÔNG còn tác dụng — token về giá trị Ôn Luyện
document.documentElement.setAttribute('data-theme', 'playful');
await new Promise((r) => setTimeout(r, 250));
const r = getComputedStyle(document.documentElement).getPropertyValue('--radius-md').trim();
document.documentElement.removeAttribute('data-theme');
console.log('--radius-md khi ép playful:', r); // PHẢI = 12px (không còn 18px)
```

Phép (b) quan trọng hơn (a): xoá mục trong bộ chọn mà quên xoá CSS thì người
dùng vẫn ép được theme cũ bằng devtools hoặc bằng chính mã mẫu ở mục 3.2.

---

## 6. Bẫy đã gặp khi đo

Script đếm dòng đầu tiên trả về **0 dòng cho cả 4 theme** — nghe như "không có
theme phụ nào". Sai: file dùng nháy **đơn** `[data-theme='minimal']`, script
tìm nháy **kép**.

Lệnh hỏng và sự thật ("không có theme") trả về **giống hệt nhau**. Chỉ lộ ra khi
in đối chứng dương:

```
ĐỐI CHỨNG DƯƠNG — lượt data-theme tìm được: 12  (phải = 12)
```

Cùng họ với bẫy đã ghi ở `phep-do-tra-0-phai-co-doi-chung-duong`.

Bẫy thứ hai: danh sách "file nhắc tới theme" thô ra **10 file**, nhưng 8 trong
số đó chỉ chứa `font-mono` / `monospace`. Phải lọc trước khi báo khối lượng.

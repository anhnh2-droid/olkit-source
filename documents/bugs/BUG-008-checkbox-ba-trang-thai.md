# BUG-008 — Checkbox ba trạng thái: icon chồng nhau, cờ trợ năng không xuống, cây không có "một phần"

Trạng thái: **ĐÃ SỬA** — `619a428` (lib checkbox + /table) · `8b107f0` (ol-tree)

Tìm ra khi rà 216 thẻ HTML thô trong docs (BUG-007 §3): trang `/table` dùng
`<input type="checkbox">` thô, thay sang `ol-checkbox` thì lộ ba lỗi nằm sâu
hơn — hai trong số đó ở **thư viện**, không phải docs.

## 1. `ol-checkbox` vẽ hai icon chồng nhau

Cả ba nhánh template (standalone / card / standard) render `check` **vô điều
kiện** rồi chồng `minus` khi indeterminate:

```html
<ol-icon name="check" size="xs" color="white" />
@if (indeterminate()) {
<ol-icon name="minus" size="xs" color="white" />
}
```

Đo `/checkbox-radio`: ô "Chọn tất cả lớp học" chứa **hai icon 14px nằm cạnh
nhau** (x=371 và x=385) trong ô rộng **16px** — hiện cả tick lẫn gạch, tràn
ra ngoài. Ô **chưa chọn** cũng luôn có tick trắng, chỉ tình cờ trùng màu nền
trắng nên không ai thấy; đổi nền một cái là lộ ngay.

Sửa thành `@if (indeterminate()) … @else if (checked()) …`.

**1258 test cũ không cái nào bắt được**: spec có kiểm _màu_ icon nhưng không
ai kiểm _số lượng_.

## 2. Cờ `indeterminate` không xuống input gốc

```ts
@ViewChild('nativeInput') nativeInput?: ElementRef<HTMLInputElement>;
constructor() {
  effect(() => { if (this.nativeInput?.nativeElement) { … } });   // không bao giờ chạy
}
```

`effect` chạy lần đầu **trước** `ngAfterViewInit` nên phần tử còn `undefined`,
nhánh `if` trượt; `indeterminate()` không đổi về sau nên effect **không chạy
lại** — cờ mất vĩnh viễn. Hậu quả: ô vẽ dấu gạch mà `input.indeterminate ===
false`, tức **trình đọc màn hình đọc là "chưa chọn"**. Người nhìn được thấy
đúng, người khiếm thị nhận thông tin sai.

Sửa: `viewChild()` dạng signal — là phụ thuộc của effect nên effect chạy lại
đúng lúc phần tử xuất hiện.

Quét phần còn lại của lib: 6 component khác dùng `viewChild()` signal trong
effect (`popover`, `drawer`, `command`, `modal`, `dropdown`) — **không ca nào
cùng bệnh**. Bốn chỗ còn dùng `@ViewChild`/`@ContentChild` (`otp-input`,
`autocomplete`, `tag-input`, `rich-text-editor`) đều **không đọc trong
effect**, nên an toàn.

## 3. `ol-tree` không có trạng thái "một phần"

`tree.component.ts`:

```ts
n.selected = n.children.every((c) => c.selected);
```

Chọn 1/3 con thì cha về `false` — hiện **y như chưa chọn gì**. `ol-tree-node`
dựng `ol-checkbox` mà không truyền `indeterminate`, dù component có sẵn.

Đo `/tree`: nút "Toán học 12 — Học kỳ I" trống trong khi con "Chuyên đề 1" đã
chọn.

Sửa bằng `computed()` tính tại chỗ từ `children` — không thêm trường vào
`OlTreeNode` (một trường nữa là một trường nữa có thể lệch với sự thật). Đếm
**đệ quy**: cháu chọn mà con chưa thì con vẫn phải là gạch.

## 4. `/table` — ô "chọn tất cả" so nhầm phạm vi

Ngoài việc dùng input thô (12–13px, bo 0, accent hệ điều hành — class `rounded
text-fg-brand` **không tô được** checkbox gốc), logic còn sai: `selectAll` so
với `assignments()` — **toàn bộ 10 bản ghi** — trong khi người dùng chỉ thấy
**5 hàng** của trang hiện tại. Chọn hết những gì nhìn thấy mà đầu bảng không
bao giờ thành "đã chọn".

Nay tính theo trang, và `toggleSelectAll` chỉ đụng hàng đang hiện (hàng ở
trang khác giữ nguyên lựa chọn). Mã mẫu hiển thị đồng bộ theo — để nguyên bản
cũ là truyền lại đúng hai lỗi cho người chép.

Đo tương tác 5 bước: trống → 1/5 gạch → 5/5 tick → bấm đầu bảng bỏ chọn cả 5
→ bấm lại chọn cả 5.

## Ghi chú về phép đo trong test

Một mục spec phải đổi từ kiểm `input.checked` sang kiểm **icon đang vẽ**:
`ol-checkbox` đẩy giá trị xuống input `sr-only` qua `[ngModel]`, và trong
TestBed nó **chưa kịp đồng bộ** sau `detectChanges()` (đo ra `false` dù icon
đã là `check`). Ở trình duyệt thật thì khớp — đo `/checkbox-radio`: **14/14 ô
không lệch**. Đừng "sửa" chỗ này theo số đo của TestBed.

## Kết quả

|                                                      | trước     | sau           |
| ---------------------------------------------------- | --------- | ------------- |
| lib                                                  | 1258 test | **1269**      |
| docs                                                 | 85 test   | **97**        |
| ô hai icon / thừa tick / lệch cờ (`/checkbox-radio`) | 1 / 5 / 1 | **0 / 0 / 0** |
| guard                                                | 11/11     | 11/11         |

Mẫu thử cho từng bản sửa: bản lỗi icon → 3 đỏ · bản lỗi cờ → 2 đỏ · gỡ
`[indeterminate]` ở cây → 2 đỏ · đếm nông thay đệ quy → đúng 1 đỏ · logic
`/table` cũ → 2 đỏ.

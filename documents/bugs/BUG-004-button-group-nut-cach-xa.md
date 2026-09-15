# BUG-004 — `/button-group`: "nút đang cách xa nhau"

Trạng thái: **ĐÃ SỬA** — tìm ra nguyên nhân thật, không cần hỏi lại
Ngày ghi: 2026-09-14 · Đo ở cổng **4202** (4311 đã tắt giữa lượt đo)
Nguồn: người dùng báo "http://localhost:4311/button-group nút đang cách xa nhau"

---

## 1. Đo trước, vì kết quả KHÔNG khớp mô tả

Duyệt **28** `ol-button-group`, **58** cặp nút liền kề, đo `getBoundingClientRect` theo đúng trục của từng nhóm (ngang đo `left − right`, dọc đo `top − bottom`):

```
Số cặp có khe > 0.5px:  0
Số cặp đã đo (đối chứng dương):  58
Khe đo được ở mọi cặp:  -1px   (chồng viền, đúng ý đồ -space-x-px)
```

`margin` của con: `0px -1px 0px 0px`. Class host có `-space-x-px` (ngang) / `-space-y-px` (dọc). **Các nút đang dính liền nhau, không cách xa.**

Lượt đo đầu tưởng bắt được 2 nhóm lỗi (#22, #23 — con nằm 2 hàng). Kiểm lại: chúng là `orientation="vertical"` thật, `flex-direction: column`, khe dọc vẫn −1px. **Không phải lỗi** — đây là ví dụ sai dương do đo nhầm trục, ghi lại để người sau không mắc.

## ✅ KẾT LUẬN — nguyên nhân là `fullWidth`, đã sửa

Đo hết ba giả thuyết ở mục 2 thì **(b) đúng một nửa**, và lộ ra lỗi thật:

`fullWidth` chỉ đặt `flex w-full` trên NHÓM mà **không cho con giãn**. Đo
`/button-group` ở 768px, bật công tắc `fullWidth`:

| | nhóm | từng nút | tổng con |
|---|---|---|---|
| tắt | 259px | 85/83/93 | 261px |
| bật (trước sửa) | **303px** | 85/83/93 | **261px** — dư **43px** |
| bật (sau sửa) | 303px | **102/102/102** | 305px — dư −2px (chồng viền) |

Nhóm rộng ra 44px mà nút giữ nguyên, chừa một khoảng trống bên phải. Nhìn
nhanh đúng là "nút cách xa" — dù khe giữa các nút luôn là −1px.

**Cách sửa** ([button-group.component.ts](../../projects/olkit/src/lib/button-group/button-group.component.ts)):
khi `fullWidth` thì thêm `[&>*]:flex-1` và `[&>ol-button]:flex-1` để con chia
đều phần dư. Hai đường như `SIZE_CLASSES`: nút trần và nút bọc trong
`ol-button`.

Bảng API vốn công bố *"Dãn rộng toàn bộ 100% chiều ngang thẻ cha"* — nay mới
đúng. Figma #1149:31694 **không có** trục full-width (mọi con `HUG`,
`layoutGrow: 0`, `primaryAxisSizingMode: AUTO`), nên đây là API riêng của code:
mã là nguồn, Figma chép lại sau nếu cần.

**Ba giả thuyết cũ, kết quả đo:**

- **(a) khoảng cách giữa các NHÓM** — đúng là 16px (`gap-4`) nhưng đó là bố cục
  demo có chủ đích, không sửa.
- **(b) playground + fullWidth** — **ĐÚNG**, xem trên.
- **(c) màn hình hẹp** — **LOẠI TRỪ**. Đo ở 390px (mobile, touch) và 768px:
  58/58 cặp khe −1px, 0 nhóm xuống dòng, 0 tràn ngang.

Nghiệm thu sau sửa: 28 nhóm · 58 cặp · **0 khe xấu**, và 4/4 nhãn kích thước
khớp chiều cao thật. Test 1207 -> 1210.

---

## 2. Ba giả thuyết ban đầu (giữ lại làm biên bản)

Phải hỏi lại người báo hoặc chụp đúng vùng họ nhìn. Ba khả năng, kèm cách kiểm:

### (a) Khoảng cách giữa các NHÓM, không phải giữa các nút

Khối demo kích thước ([button-group-doc.component.html:102](../../src/app/modules/docs/button-group-doc/button-group-doc.component.html#L102) và dòng 138) bọc bằng `flex flex-wrap items-center gap-4` — **4 nhóm nằm cạnh nhau cách nhau 16px**. Nhìn nhanh rất dễ tưởng là "một hàng nút bị rời ra", nhất là khi cả 4 nhóm cùng màu `tertiary`.

Đây là giả thuyết **khả dĩ nhất**. Nếu đúng: không sửa `gap`, mà **phân tách thị giác** cho rõ từng nhóm — mỗi nhóm xuống dòng riêng (`flex-col gap-4` / `space-y-4`), hoặc thêm nhãn size ngay trên từng nhóm thay vì nhét vào chữ trong nút.

### (b) Nút trong playground ở đầu trang

Playground dựng `ol-button-group` với `fullWidth` bind từ state. Khi `fullWidth=true` các nút giãn đều chiếm hết bề ngang → trông thưa. Kiểm: mở `/button-group`, bật/tắt `fullWidth` trong bảng thuộc tính, đo lại 3 cặp đầu.

### (c) Màn hình hẹp làm nhóm xuống dòng

Ở 1440px không nhóm nào tràn hay xuống dòng (`soHang: 1` cho mọi nhóm ngang). **Chưa đo ở 390px / 768px** — phải đo trước khi loại trừ. `-space-x-px` gặp `flex-wrap` là hỏng: dòng thứ hai vẫn bị kéo âm 1px nhưng bo góc thì tính theo `:first-child`/`:last-child` của cả nhóm, ra hình sai.

## 3. Việc phải làm — theo thứ tự

1. **Hỏi lại người báo**: chụp màn hình vùng bị lỗi, hoặc nói rõ ở mục nào trên trang (`Thử nhanh`, `Kích thước`, `Mẫu dùng sẵn`, hay trang khác). Không sửa mù — component hiện đang đúng, sửa hú hoạ sẽ làm hỏng 58 cặp đang tốt.
2. Trong lúc chờ, **đo ở 390px và 768px** (giả thuyết c), kèm đối chứng dương:
   ```js
   console.log(location.port, location.pathname, innerWidth);
   const g = [...document.querySelectorAll('ol-button-group')];
   const xau = [];
   g.forEach((n, i) => {
     const doc = getComputedStyle(n).flexDirection === 'column';
     const con = [...n.children];
     for (let k = 1; k < con.length; k++) {
       const a = con[k-1].getBoundingClientRect(), b = con[k].getBoundingClientRect();
       const khe = doc ? b.top - a.bottom : b.left - a.right;
       if (khe > 0.5) xau.push({ i, k, khe: +khe.toFixed(1) });
     }
   });
   console.log('khe xấu:', xau.length, xau,
               '| số cặp đã đo:', g.reduce((s,n) => s + Math.max(0, n.children.length-1), 0)); // phải = 58
   ```
   Đồng thời kiểm `flex-wrap` của host: nếu ở hẹp mà nhóm bị wrap thì phải xử lý bo góc theo dòng (hoặc ép `flex-nowrap` + cho nhóm cuộn ngang).
3. Nếu xác nhận là (a): sửa bố cục khối demo, **không** động vào component.

## 4. ✅ Lỗi nhãn kích thước — ĐÃ SỬA

Nhãn trong docs ghi sai chiều cao so với thực tế — chú thích trong [button-group.component.ts:11-16](../../projects/olkit/src/lib/button-group/button-group.component.ts#L11) mới là số đúng (đo từ Figma `#1149:31694`):

| Nhãn trong docs | Class thật | Chiều cao thật | Figma |
|---|---|---|---|
| `xs (28px)` | `h-7` | 28px | 28 ✓ |
| **`sm (32px)`** | `h-9` | **36px** | 36 ✗ nhãn sai |
| **`base (36px)`** | `h-10` | **40px** | 40 ✗ nhãn sai |
| **`l (44px)`** | `h-12` | **48px** | 48 ✗ nhãn sai |

**Đã sửa 11 lượt** (10 nhãn nút + 1 `description`) trong [button-group-doc.component.html](../../src/app/modules/docs/button-group-doc/button-group-doc.component.html) (dòng 105, 111-112, 118-119, 125-126, 140, 147) cho khớp 28/36/40/48. Nhãn `Màu Gray (Nền xám nhạt #F9FAFB)` ở dòng 136 hardcode hex — **đã đổi** sang `Màu Gray (nền bg-neutral-secondary-medium)`, đúng token mà `COLOR_CLASSES.gray` dùng.

## 5. Ràng buộc chung

- `ButtonGroupSize` có giá trị **`'l'`** (không phải `'lg'`) — lệch quy ước với mọi component khác trong kho. Đây là API đã publish, đổi tên là breaking change; ghi thành mục riêng trong đợt rà API chết ([RA-SOAT mục 12](RA-SOAT-TOAN-BO-DOCS.md)), đừng đổi lẻ ở bug này.
- `ButtonGroupColor` có `'brand'` mà chú thích dòng 66-69 tự nhận "không có nguồn thiết kế". Cũng thuộc mục 12.
- Mọi sửa kèm test Vitest khẳng định khe giữa con là −1px cho cả hai trục, và Playwright chạy phép đo mục 3.2 ở 3 bề rộng.

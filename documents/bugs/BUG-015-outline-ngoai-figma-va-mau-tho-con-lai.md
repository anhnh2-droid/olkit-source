# BUG-015 — 2 màu outline ngoài spec Figma · rà nốt 19 lượt màu thô

Trạng thái: **MỤC 3 ĐÃ SỬA** (2026-09-21) — mục 1, 2, 4 chờ Figma chốt.
Ngày ghi: 2026-09-17 · Đo ở cổng **4311**, theme mặc định, viewport 1280×900.
Nối tiếp [FIGMA-CAN-VE-THEM.md](../FIGMA-CAN-VE-THEM.md) mục 4 — rà 19 lượt màu
thô còn lại theo đúng quy trình 4 bước ghi ở đó.

| #   | phát hiện                                                                  | mức             |
| --- | -------------------------------------------------------------------------- | --------------- |
| 1   | **2 màu outline ngoài spec** — `brand` (10 chỗ) và `secondary` (8 chỗ)     | 🔴 lệch ma trận |
| 2   | `ol-button` — 6/8 lượt màu thô **đã có chú thích đúng**, không phải nợ mới | ✅              |
| 3   | `ol-spinner` — `text-rose-600` ≡ `text-fg-danger`, thay được ngay          | 🟢              |
| 4   | `ol-jumbotron` · `carousel` · `tooltip` — 8 lượt, cần Figma chốt           | 🟡              |

---

## 1. 🔴 Ma trận Outline: Figma vẽ 3 màu, code cho phép 9

### Cấu trúc Figma `ol-button` (node `1146:24616`)

Đọc đủ **700 biến thể**:

| Color                                | số biến thể | có `Outline=True` |
| ------------------------------------ | ----------- | ----------------- |
| Success · Danger · Warning           | 100 mỗi     | ✅ **50 mỗi**     |
| Secondary · Tertiary · Light · Ghost | 75 mỗi      | ❌ **0**          |
| Brand · Dark                         | 50 mỗi      | ❌ **0**          |

`Outline=True` **chỉ tồn tại ở 3 màu trạng thái**. Sáu màu còn lại Figma không
vẽ biến thể viền.

### Code cho phép outline ở MỌI màu

[button.component.ts:233](../../projects/olkit/src/lib/button/button.component.ts#L233)
— nhánh `if (isOutline)` có `case` cho:

```
green/success · red/danger · yellow/warning   ← Figma CÓ
dark · alternative/secondary · light          ← Figma KHÔNG vẽ
```

### Đo thực tế trên `/buttons`

Định nghĩa outline dùng để đếm: **nền trong suốt** _và_ **có viền màu**
(`backgroundColor === rgba(0,0,0,0)` + `borderTopWidth ≠ 0` +
`borderTopColor ≠ trong suốt`).

Phân loại đủ 251 `ol-button` trên trang:

| loại                                    | số nút |
| --------------------------------------- | ------ |
| **outline thật** (nền trong + viền màu) | **52** |
| nền đặc, có viền (nút thường)           | 82     |
| không viền                              | 117    |

Trong 52 nút outline:

| màu viền         | số nút | Figma có vẽ `Outline=True`? |
| ---------------- | ------ | --------------------------- |
| `border-brand`   | **34** | ❌ **không**                |
| `border-success` | 6      | ✅                          |
| `border-danger`  | 6      | ✅                          |
| `border-warning` | 6      | ✅                          |

**34/52 nút outline (65%) dùng `Color=Brand + Outline=True` — biến thể Figma
không vẽ.**

> **Phép đo đầu của tôi ra 134/116 — SAI.** Nó đếm theo class `border-*` nên
> gom cả 82 nút **nền đặc có viền** (`border-default`, `border-default-medium`)
> vào nhóm outline. Nút có viền không đồng nghĩa nút outline. Phải đo bằng
> `getComputedStyle` với **cả hai** điều kiện nền + viền. Hai phép đo độc lập
> sau đó đều ra 52/34.

### Đây là "Figma thiếu" hay "code thừa"?

Cần bạn quyết. Hai khả năng, hệ quả trái ngược:

| giả thiết                                                           | việc phải làm                                                  |
| ------------------------------------------------------------------- | -------------------------------------------------------------- |
| **Figma thiếu** — sản phẩm thật sự cần nút viền màu brand/secondary | Figma vẽ thêm `Outline=True` cho 6 màu còn lại (+300 biến thể) |
| **Code thừa** — chỉ 3 màu trạng thái được phép viền                 | Thu hẹp `outline` xuống 3 màu, sửa 34 chỗ dùng trong docs      |

Nghiêng về **Figma thiếu**: nút viền màu brand (nút phụ, nút huỷ) là mẫu rất
phổ biến, và 34 chỗ dùng trên docs cho thấy nó có nhu cầu thật. Khó tin design
system cố ý cấm.

Nhưng **không suy đoán** — Figma là nguồn chuẩn, phải hỏi người vẽ.

### Đếm theo mã nguồn docs — màu nào thực sự đi kèm `outline`

```
grep '<ol-button …outline…' src/app → lọc color=
```

| color kèm outline | số chỗ | Figma vẽ Outline? |
| ----------------- | ------ | ----------------- |
| `danger`          | 12     | ✅                |
| **`brand`**       | **10** | ❌                |
| `success`         | 9      | ✅                |
| **`secondary`**   | **8**  | ❌                |
| `warning`         | 6      | ✅                |

**Hai màu ngoài spec đều có người dùng thật**: `brand` (10 chỗ) và `secondary`
(8 chỗ). Bốn màu còn lại (`tertiary`, `light`, `ghost`, `dark`) có nhánh trong
code nhưng **0 chỗ dùng** — gỡ được mà không ảnh hưởng gì.

> Con số ở đây (10 chỗ `brand`) khác con số DOM (34 nút `border-brand`) vì một
> chỗ trong mã có thể sinh nhiều nút (vòng `@for` duyệt size/state). Cả hai đều
> đúng, đo hai thứ khác nhau: **chỗ viết** và **nút hiển thị**.

### Ghi chú: chú thích trong mã đã cảnh báo đúng

[button.component.ts:289-292](../../projects/olkit/src/lib/button/button.component.ts#L289)
ghi sẵn:

> _"Nhánh này còn là mã chết — Figma không vẽ `Color=Dark` + `Outline=True`
> (chỉ Success/Danger/Warning có Outline), và 0 nút nào trên docs dùng nó."_

Đo lại xác nhận: 50 biến thể `Color=Dark` trong Figma **đều** `Outline=False`.
Người viết chú thích đã kiểm đúng. Tài liệu này mở rộng phát hiện đó ra **cả 6
màu**, không riêng `dark`.

---

## 2. ✅ `ol-button` — 8 lượt màu thô đều đã có lý do ghi trong mã

Khác với giả định "nợ chưa dọn", cả 8 lượt đều có chú thích giải thích:

| chỗ                                                         | lý do đã ghi                                        | kiểm lại                              |
| ----------------------------------------------------------- | --------------------------------------------------- | ------------------------------------- |
| `dark:text-gray-200`                                        | _"không token nào khớp hex `#e5e7eb` ở chế độ tối"_ | ✅ hợp lý                             |
| `dark:border-gray-600` (đã bỏ)                              | _"đo ra `#000000`, Tailwind KHÔNG sinh CSS"_        | ✅ đúng — cùng bẫy tree-shake ở mục 5 |
| `text-gray-800` · `border-gray-800` · `focus:ring-gray-400` | nhánh `Color=Dark`                                  | ⚠️ thuộc mục 1                        |
| 3 lượt `focus:ring-gray-*` ở `download-app-button`          | nút cửa hàng, ngoài design system                   | ✅ hợp lý                             |

**Vòng focus mặc định đã dùng token.** Đo nút thật khi focus:

```
focus:ring-brand-subtle  →  --tw-ring-color = #d2dcfa
```

và `--color-focus-ring` = `#d2dcfa` = `--color-brand-subtle` — trùng nhau, token
tồn tại. Không phải nợ.

> **Bẫy đo:** `--tw-ring-color` **rỗng** khi phần tử chưa focus. Phải gọi
> `.focus()` rồi mới đọc. Dựng div thử ngoài DOM luôn trả `(không sinh)`.

---

## 3. ✅ `ol-spinner` — một màu thay được ngay — ĐÃ SỬA

> **ĐÃ SỬA 2026-09-21.** `text-rose-600` → `text-fg-danger` trong
> `spinner.component.ts`.
>
> **Đo thêm được một điều mục này KHÔNG nêu:** hai màu chỉ trùng ở chế độ
> SÁNG. Ở chế độ TỐI chúng **lệch** — `rose-600` đứng yên `rgb(236,0,63)` còn
> `fg-danger` sáng lên `rgb(255,32,86)`. Tức thay không chỉ dọn màu thô mà còn
> **sửa một lỗi**: spinner danger trước đây không sáng lên trên nền tối.
> (Đo có sentinel `.text-heading` ra trắng để chắc chế độ tối đã bật thật.)
>
> `success` và `warning` **GIỮ NGUYÊN** bậc số như mục này kết luận — đo lại
> khớp từng số: `emerald-600` (0,153,102) vs `fg-success` (0,122,85);
> `yellow-500` (255,176,0) vs `fg-warning` (143,95,0). Vẫn cần Figma chốt sắc
> độ cho nét đồ hoạ.
>
> Spec cũ khoá đúng `text-rose-600` ở **hai** chỗ (dòng 217 và 345) — đã đổi cả
> hai và thêm đối chứng "màu thô cũ phải biến mất".

### Nội dung nghiên cứu gốc

| màu thô            | token             | giá trị                             | khớp             |
| ------------------ | ----------------- | ----------------------------------- | ---------------- |
| `text-rose-600`    | `text-fg-danger`  | cùng `rgb(236, 0, 63)`              | ✅ **thay ngay** |
| `text-emerald-600` | `text-fg-success` | `rgb(0,153,102)` vs `rgb(0,122,85)` | ❌ lệch          |
| `text-yellow-500`  | `text-fg-warning` | `rgb(255,176,0)` vs `rgb(143,95,0)` | ❌ lệch xa       |

Guard ghi lý do _"Figma chỉ có trục Size và Track"_ — đúng, spinner không có
trục màu trong Figma. Nhưng **token trạng thái đã có**, nên câu hỏi là: spinner
màu success/warning nên dùng sắc độ nào?

`text-fg-warning` (`#8f5f00`) là màu **chữ** nâu sẫm — dùng cho spinner (nét vẽ)
sẽ tối và khó thấy. Có thể cần token riêng cho nét đồ hoạ, giống việc chart cần
`fill-*`/`stroke-*`.

**Cần Figma chốt:** spinner có 4 màu trạng thái thì lấy sắc độ nào — `*-surface`
(nền đặc) hay `fg-*` (chữ)?

---

## 4. 🟡 Ba nhóm nhỏ còn lại

| nhóm        | lượt | chỗ                                                                     | nhận xét                               |
| ----------- | ---- | ----------------------------------------------------------------------- | -------------------------------------- |
| `jumbotron` | 5    | `to-indigo-900`, `bg-gray-900`, `border-gray-800`, `dark:text-gray-300` | gradient + biến thể tối; Figma chưa vẽ |
| `carousel`  | 2    | `dark:group-focus:ring-gray-800` ×2                                     | vòng focus nút điều hướng ở chế độ tối |
| `tooltip`   | 1    | theme light/brand                                                       | ngoài Figma                            |

Cả ba đều là **biến thể chế độ tối hoặc gradient** — cùng một khoảng trống:
Figma vẽ chế độ sáng kỹ, chế độ tối và gradient thì để code tự xoay.

Đáng gộp thành một câu hỏi cho thiết kế: **chế độ tối có được vẽ đủ không, hay
code tự suy?** Nếu tự suy thì các lượt màu thô này là **hợp lệ vĩnh viễn**, nên
ghi rõ trong ngưỡng guard thay vì để "ngoài Figma" mơ hồ.

---

## 5. Bẫy đo đã gặp trong đợt này — ghi để không lặp

| bẫy                           | biểu hiện                                                       | cách tránh                                                                                   |
| ----------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **Tailwind tree-shake**       | `bg-emerald-700` dựng thử ra `rgba(0,0,0,0)` → tưởng class chết | kiểm **biến gốc**: `--color-emerald-700` = `#007a55` (có) → chỉ tree-shake; rỗng → chết thật |
| **`--tw-ring-color` rỗng**    | đo ring khi chưa focus luôn ra rỗng                             | gọi `.focus()` rồi mới đọc                                                                   |
| **số dòng guard lệch mã**     | `--chi-tiet` báo dòng 246, mã thật ở dòng 277                   | guard đếm sau khi lọc chú thích — **grep nội dung**, đừng tin số dòng                        |
| **`includes` trên `cssText`** | mọi class đều "có" vì nằm chung một khối `@layer utilities`     | dò theo `selectorText` từng luật, hoặc đo `getComputedStyle`                                 |

---

## 6. Thứ tự đề xuất

| #   | việc                                                                | phía          | mức                       |
| --- | ------------------------------------------------------------------- | ------------- | ------------------------- |
| 1   | **Chốt ma trận Outline** — Figma vẽ thêm 6 màu, hay code thu về 3?  | **bạn quyết** | 🔴 34 nút đang ngoài spec |
| 2   | Thay `text-rose-600` → `text-fg-danger` ở spinner                   | code          | 🟢 khớp chính xác         |
| 3   | Chốt sắc độ spinner success/warning                                 | **Figma**     | 🟡                        |
| 4   | Chốt: chế độ tối có vẽ đủ trong Figma không                         | **Figma**     | 🟡 gỡ mơ hồ cho 8 lượt    |
| 5   | Ghi lại lý do ngưỡng `check:tokens` cho đúng sau khi (1)(3)(4) chốt | code          | 🟡                        |

Việc (2) làm được ngay. Bốn việc còn lại **chờ quyết định thiết kế** — đúng thứ
tự bạn yêu cầu: kiểm cấu trúc Figma trước, rồi mới vẽ thêm theo design token.

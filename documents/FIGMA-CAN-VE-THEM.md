# Figma cần vẽ thêm gì — kiểm cấu trúc hiện tại trước

Ngày ghi: 2026-09-16 · Đo ở cổng **4311**, theme mặc định.
Nguồn: Figma `lip4g3PkcupVurtCxXCkEz` đọc qua `get_metadata` và
`get_variable_defs`; token đo bằng `getComputedStyle` trên DOM thật.

Xuất phát từ [BUG-014 §4](bugs/BUG-014-playground-cot-thuoc-tinh-bi-cat.md):
`check:tokens` ghi **99/104 lượt màu thô** là do "Figma thiếu trục màu". Tài
liệu này **kiểm lại từng lý do đó** trước khi đề nghị vẽ thêm.

## Kết luận ngược với giả định ban đầu

| nhóm                                 | lượt | lý do guard ghi             | **kiểm lại**                                                                                                     |
| ------------------------------------ | ---- | --------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `chart`                              | 56   | Figma không bind biến nào   | 🔴 **ĐÚNG, và tệ hơn** — Figma dùng biến **tiếng Trung ngoài design system**, giá trị `#000000`                  |
| `speed-dial`                         | 21   | Figma không có trục màu     | 🟢 **SAI** — token trạng thái **đã có đủ**, 2/3 khớp chính xác; không cần Figma                                  |
| `button`                             | 8    | chưa bind token trong Figma | 🟢 **SAI** — 8 lượt đều đã có chú thích đúng; vòng focus dùng token. Nhưng lộ lỗi KHÁC: **ma trận Outline lệch** |
| `spinner`                            | 3    | Figma chỉ có Size + Track   | 🟡 1/3 khớp token; 2 màu cần Figma chốt sắc độ                                                                   |
| `jumbotron` · `carousel` · `tooltip` | 8    | ngoài Figma                 | 🟡 đều là **chế độ tối / gradient** — cần chốt một lần                                                           |

Chi tiết bốn nhóm cuối: [BUG-015](bugs/BUG-015-outline-ngoai-figma-va-mau-tho-con-lai.md).

**Chỉ `chart` thật sự cần Figma làm lại.** Phần lớn số còn lại có thể là nợ
trong code, không phải nợ thiết kế — phải kiểm từng cái như mục 2 dưới đây.

---

## 1. 🔴 `ol-chart` — Figma dùng biến NGOÀI design system

### Cấu trúc Figma hiện tại (node `3304:2282`)

Trang Charts **có đầy đủ về mặt bố cục**:

| component                                         | biến thể                       | có `Chế độ tối` |
| ------------------------------------------------- | ------------------------------ | --------------- |
| `ol-chart-line`                                   | 24                             | ✅ off/on       |
| `ol-chart-histogram`                              | 16                             | ✅              |
| `ol-chart-bar`                                    | 12                             | ✅              |
| `ol-chart-pie` · `ol-chart-scatter`               | 8 mỗi cái                      | ✅              |
| `ol-chart-boxplot`                                | 6                              | ✅              |
| `ol-chart-kline` · `radar` · `heatmap` · `sankey` | 4 mỗi cái                      | ✅              |
| **tổng**                                          | **90 biến thể / 10 component** |                 |

Không thiếu biến thể. Vấn đề nằm ở **biến màu**.

### Biến màu thật trong node `3307:32707` (`基础折线图`, chế độ sáng)

```
light/文字or线85     = #000000
light/文字or线20     = #000000
light/文字or线100    = #000000
dark/文字or线100(深) = #FFFFFF
```

Ba vấn đề cùng lúc:

1. **Không thuộc collection Ôn Luyện.** Design system có `Primitives` (155
   biến: `brand-100`…`gray-900`) và `Themes` (97 token ngữ nghĩa × 2 mode).
   Bốn biến trên **không nằm trong cả hai** — chúng là `light/…` và `dark/…`,
   một hệ đặt tên riêng.
2. **Tên tiếng Trung.** `文字or线85` = "chữ hoặc đường 85". Dấu hiệu bê nguyên
   từ thư viện ECharts, chưa Việt hoá và chưa ánh xạ vào design system.
3. **Giá trị `#000000`.** Cả ba biến light đều đen tuyệt đối — vi phạm quy ước
   "refined black `#1a1a1a`, không dùng `#000`". Token `text-heading` của Ôn
   Luyện là `rgb(16, 24, 40)`, không phải đen thuần.

### Token trong code ĐÃ CÓ — chart chỉ chưa dùng

Điểm quan trọng: lý do "Figma không bind biến nào" khiến người ta tưởng **code
không có token để dùng**. Đo thử thì ngược lại — Tailwind **có** emit class
`fill-*` / `stroke-*` từ token ngữ nghĩa:

| class token        | giá trị đo được      | có sinh CSS |
| ------------------ | -------------------- | ----------- |
| `fill-body`        | `rgb(74, 85, 101)`   | ✅          |
| `fill-body-subtle` | `rgb(107, 114, 128)` | ✅          |
| `fill-heading`     | `rgb(16, 24, 40)`    | ✅          |
| `stroke-default`   | `rgb(229, 231, 235)` | ✅          |

Và hai cặp **khớp chính xác** với màu thô đang dùng:

| màu thô trong chart            | token tương đương                | khớp                       |
| ------------------------------ | -------------------------------- | -------------------------- |
| `fill-gray-600`                | `fill-body`                      | ✅ **giống hệt**           |
| `fill-gray-500`                | `fill-body-subtle`               | ✅ **giống hệt**           |
| `fill-gray-400`                | `fill-body-subtle`               | ❌ lệch                    |
| `fill-gray-900` → `rgb(0,0,0)` | `fill-heading` → `rgb(16,24,40)` | ❌ **đen thuần, phải đổi** |
| `stroke-gray-300`              | `stroke-default`                 | ❌ lệch                    |

`stroke-light` trả `none` — **token này không tồn tại**, đừng dùng.

### Việc — chia hai phía

**Phía Figma (thiết kế):**

1. Bỏ bốn biến `light/文字or线*` và `dark/文字or线*`.
2. Bind lại fill/stroke của 90 biến thể chart vào **collection `Themes`** đã có:
   - chữ trục, nhãn → `text-body-subtle`
   - chữ tiêu đề, giá trị → `text-heading`
   - đường lưới, trục → `border-default` (hoặc `border-light` nếu cần nhạt hơn)
   - nền tooltip → `bg-neutral-inverse` — **token này chưa tồn tại**, xem mục 3
3. Bảng "Trục & thuộc tính" của trang Charts đang để `—` (trống). Ghi trục thật
   như các trang khác đã làm.
4. Việt hoá 90 tên biến thể (`基础折线图` → `Đường cơ bản`…).

**Phía code:** thay được **ngay 2 nhóm** không cần chờ Figma
(`fill-gray-600`→`fill-body`, `fill-gray-500`→`fill-body-subtle`) vì giá trị
giống hệt. Các nhóm còn lại chờ Figma chốt sắc độ.

---

## 2. 🟢 `ol-speed-dial` — KHÔNG cần Figma, token đã đủ

Guard ghi "Figma không có trục màu cho component này" (21 lượt). Kiểm lại thì
**token trạng thái đã có sẵn trong code**:

| màu thô đang dùng      | token tương đương    | giá trị                             | kết luận                        |
| ---------------------- | -------------------- | ----------------------------------- | ------------------------------- |
| `bg-rose-600`          | `bg-danger-surface`  | cùng `rgb(236, 0, 63)`              | ✅ **thay được ngay**           |
| `bg-yellow-400`        | `bg-warning-surface` | cùng `rgb(255, 192, 34)`            | ✅ **thay được ngay**           |
| `bg-emerald-600`       | `bg-success-surface` | `rgb(0,153,102)` vs `rgb(0,122,85)` | ⚠️ lệch sắc độ — chốt với Figma |
| `hover:bg-emerald-700` | `bg-success-strong`  | biến `#007a55` có thật              | ⚪ chạy đúng, chỉ là màu thô    |
| `hover:bg-rose-700`    | `bg-danger-strong`   | biến `#c70036` có thật              | ⚪ chạy đúng, chỉ là màu thô    |

> **Suýt báo sai — ghi lại để không lặp.** Dựng thử `bg-emerald-700` /
> `bg-rose-700` dạng **trần** trong DOM trả `rgba(0,0,0,0)`, tôi định kết luận
> "class chết, nhánh hover không có nền". **Sai.** Tailwind v4 chỉ sinh class
> **có trong mã nguồn**; hai màu này chỉ dùng ở dạng `hover:` nên bản trần
> không tồn tại. Dò stylesheet thật thì `hover:bg-emerald-700` và
> `hover:bg-rose-700` **đều có luật CSS**.
>
> Cách phân biệt class chết thật (như `bg-neutral-inverse`) với class chỉ
> tree-shake: **kiểm biến gốc**. `--color-emerald-700` = `#007a55` (có) →
> tree-shake; `--bg-neutral-inverse` = rỗng (không có) → chết thật.

**Đây là nợ trong code, không phải nợ thiết kế** — token trạng thái đã đủ.
Ngưỡng guard nên ghi lại lý do: hiện tại ghi "Figma không có trục màu", nhưng
`bg-danger-surface` và `bg-warning-surface` **khớp chính xác** màu đang dùng.

---

## 3. Token còn thiếu thật — cần bổ sung vào design system

Gộp từ các đợt rà:

| token                            | dùng ở đâu                         | hiện trạng                                                                                      |
| -------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| `--bg-neutral-inverse`           | tooltip nền tối, nền tooltip chart | **không tồn tại** — class `bg-neutral-inverse` chết, chữ trắng trên nền trong suốt (BUG-013 §3) |
| `--stroke-light` (hoặc tên khác) | đường lưới chart nhạt              | `stroke-light` trả `none`                                                                       |

Hai token này phải **vẽ trong Figma trước** rồi mới khai vào `tokens.css` —
đúng thứ tự bạn yêu cầu: kiểm cấu trúc → vẽ theo design system → code theo token.

---

## 4. Đã rà nốt — kết quả ở BUG-015

Cập nhật 2026-09-17: bốn nhóm còn lại **đã kiểm xong** theo quy trình dưới đây.
Chi tiết: [BUG-015](bugs/BUG-015-outline-ngoai-figma-va-mau-tho-con-lai.md).

| nhóm                                              | lượt    | kết quả rà                                                                                    |
| ------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| `button`                                          | 8       | ✅ cả 8 đã có chú thích đúng — nhưng lộ **lỗi khác**: ma trận Outline lệch (2 màu ngoài spec) |
| `spinner`                                         | 3       | 🟡 `text-rose-600` ≡ `text-fg-danger` (thay ngay); 2 màu cần Figma chốt sắc độ                |
| `jumbotron` · `carousel` · `tooltip`              | 8       | 🟡 đều là chế độ tối / gradient — cần chốt **một câu hỏi chung**                              |
| `device-mockup` · `banner` · `progress` · `forms` | còn lại | ⚪ chưa rà riêng                                                                              |

**Câu hỏi gộp cho thiết kế:** Figma vẽ chế độ sáng rất kỹ (700 biến thể cho
riêng `ol-button`), nhưng **chế độ tối và gradient** thì nhiều component không
có. Code đang tự suy. Cần chốt: tự suy là **đúng quy trình** hay là **nợ thiết
kế**? Trả lời xong thì ghi vào ngưỡng guard cho dứt khoát, thay vì để "ngoài
Figma" mơ hồ.

Cách kiểm (đã dùng cho chart và speed-dial):

1. `get_metadata` node component → xem có đủ biến thể không.
2. `get_variable_defs` một node cụ thể → xem **biến màu tên gì, thuộc collection
   nào, giá trị bao nhiêu**.
3. Trong DOM, `getComputedStyle` so **màu thô** với **token tương đương** →
   khớp thì thay được ngay, lệch thì cần Figma chốt.
4. Kiểm luôn class có sinh CSS không — vài class đang **chết** mà không ai biết.

Bước (3) là bước hay bị bỏ: guard chỉ đếm số lượt màu thô, không cho biết token
tương đương **có tồn tại** hay không. Hai component đã kiểm cho hai kết quả trái
ngược — nên **đừng suy từ lý do ghi sẵn trong guard**, phải đo từng cái.

---

## 5. Thứ tự đề xuất

| #   | việc                                                                 | phía      | mức                               |
| --- | -------------------------------------------------------------------- | --------- | --------------------------------- |
| 1   | Sửa 2 class chết `bg-emerald-700` · `bg-rose-700`                    | code      | 🔴 đang hiển thị sai              |
| 2   | Thay `fill-gray-600`→`fill-body`, `fill-gray-500`→`fill-body-subtle` | code      | 🟢 khớp chính xác, an toàn        |
| 3   | Sửa lý do ngưỡng `speed-dial` trong `check:tokens`                   | code      | 🟡 lý do sai đang che lỗi         |
| 4   | Vẽ token `--bg-neutral-inverse`                                      | **Figma** | 🔴 class chết đang dùng thật      |
| 5   | Bind lại 90 biến thể chart vào collection `Themes`                   | **Figma** | 🔴 56 lượt màu thô, biến ngoài hệ |
| 6   | Việt hoá tên biến thể chart, điền bảng "Trục & thuộc tính"           | **Figma** | 🟡                                |
| 7   | Kiểm 4 nhóm còn lại theo cách ở mục 4                                | cả hai    | 🟡                                |

Việc (1) và (2) làm được **ngay**, không chờ Figma.

---

## Thêm 2026-09-21 — hai component dựng trước khi Figma vẽ

| #   | component             | hiện trạng Figma                                  | đã dựng |
| --- | --------------------- | ------------------------------------------------- | ------- |
| 8   | `ol-progress-bar-top` | ❌ node `3283:24173` **chỉ có** thanh trong luồng | ✅ code |
| 9   | `ol-loading-overlay`  | ❌ Figma không có lớp phủ chặn thao tác           | ✅ code |

Người dùng chốt dựng trước, ghi lại để thiết kế vẽ sau (BUG-019 mục 4).

**Dựng theo gì**: thông lệ phổ biến (nprogress cho top bar) + token sẵn có của
lib, không tự đặt màu mới:

| chỗ                      | token dùng            | lý do                                                                     |
| ------------------------ | --------------------- | ------------------------------------------------------------------------- |
| nền thanh top bar        | `bg-brand`            | khớp `theme="brand"` mà Figma quy định cho `ol-progress`                  |
| nền lớp phủ              | `bg-overlay-backdrop` | đúng token `ol-modal` · `ol-drawer` · `ol-command` đang dùng              |
| z-index top bar          | `z-toast` (100)       | bậc cao nhất; thanh phải thấy được cả khi modal (80) mở                   |
| z-index overlay toàn màn | `z-modal` (80)        | ngang modal, chặn toàn bộ trang                                           |
| z-index overlay phủ vùng | `z-raised` (10)       | chỉ cần trên nội dung cùng khung; `z-modal` sẽ đè dropdown component khác |

**Cần thiết kế chốt khi vẽ**: độ dày thanh (đang 2px = `h-0.5`), có hiệu ứng
sọc động không, màu nền lớp phủ ở chế độ tối, và spinner trong overlay dùng cỡ
nào (đang `base` khi phủ vùng, `lg` khi toàn màn).

# BUG-011 — Đối chiếu Figma: thang cỡ không nhất quán trong cùng họ component

Trạng thái: **ĐÃ SỬA HẾT** (2026-09-15). Bốn mục xử lý như sau:

| mục                  | cách xử lý                                               | chốt bởi               |
| -------------------- | -------------------------------------------------------- | ---------------------- |
| 1. họ form hai thang | đồng bộ `base`, giữ `md` làm bí danh                     | `check:thang-co`       |
| 2. `lg` vs `l`       | `ButtonSize` đổi sang `l` theo Figma (14 lượt)           | `check:kich-thuoc-nut` |
| 3. 16 màu vs 8       | gỡ `purple` (0 lượt dùng); `light` **vẽ thêm vào Figma** | `check:tokens`         |
| 4. badge thừa `xs`   | `xs` thành cỡ THẬT 16px + **vẽ 42 biến thể vào Figma**   | `check:mac-dinh`       |

Hai phát hiện ngoài dự kiến khi làm:

- `ol-badge size="xs"` là **cỡ chết** — khai trong union mà không có nhánh
  nào xử lý, truyền vào rơi xuống `else` và render y hệt `sm`. 63 lượt docs
  đang gọi một cỡ không tồn tại.
- Ma trận biến thể Figma **thưa** (ol-badge đủ tổ hợp là 240, thực có 84) nên
  thêm một giá trị trục không bắt buộc vẽ đủ mọi tổ hợp.
  Ngày ghi: 2026-09-15 · Đo ở cổng **4311**, 1440×900, chế độ sáng.
  Nguồn: đọc trục `VARIANT` của component set trên Figma `lip4g3PkcupVurtCxXCkEz`.

---

## 1. Họ form: hai thang cỡ song song

Figma dùng **`sm | base | lg | xl`** nhất quán cho `ol-input`, `ol-tag-input`,
`ol-otp-input`. Code thì chia đôi:

| theo Figma (`sm base lg xl`)                                                         | lệch (`sm md lg`)                                                                                   |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `ol-input` · `ol-tag-input` · `ol-otp-input` · `ol-timepicker` · `ol-floating-label` | `ol-select` · `ol-file-input` · `ol-autocomplete` · `ol-input-counter` · `ol-checkbox` · `ol-radio` |

`ol-toggle` lại khác cả hai: `'base' | 'lg'`.

**Hậu quả đo được**: `ol-input` mặc định (`base`) cao **50px**, `ol-select` mặc
định (`md`) cao **40px**. Hai ô nhập cạnh nhau trong cùng một form không thẳng
hàng, và người dùng phải nhớ component nào ăn `md`, component nào ăn `base`.

## 2. `ol-button` vs `ol-button-group`: `lg` và `l`

Cùng một trang Figma `⤷ Buttons`, trục `Size=xs|sm|base|l|xl`.

```
ButtonSize       = 'xs' | 'sm' | 'base' | 'lg' | 'xl'     ← 'lg'
ButtonGroupSize  = 'xs' | 'sm' | 'base' | 'l'             ← 'l'
```

`ol-button-group` theo đúng Figma, `ol-button` thì không. Cả hai ra **h-12**
nên hình dạng không sai — nhưng `<ol-button-group size="l">` bọc
`<ol-button size="lg">` là hai chữ khác nhau cho cùng một cỡ.

Docs hiện dùng: `size="lg"` 65 lượt · `size="l"` 1 lượt · `size="md"` 56 lượt.

## 3. `ol-button`: code có 16 màu, Figma có 8

Figma `Color=Brand|Secondary|Tertiary|Success|Danger|Warning|Dark|Ghost`.

Code thêm 8: `default`, `primary`, `alternative`, `green`, `red`, `yellow`,
`purple`, `light`. Phần lớn là **bí danh** (`primary`→brand, `green`→success,
`red`→danger, `yellow`→warning) nên không sai, nhưng `purple` và `light` không
có nguồn thiết kế.

## 4. `ol-badge`: thừa cỡ `xs`

Figma `Size=sm|lg`. Code `'sm' | 'lg' | 'xs'`. Docs dùng `size="xs"` cho badge
ở nhiều chỗ, nên không bỏ được nếu không sửa docs cùng lượt.

## 5. Đề xuất — cần chốt trước khi làm

Ba mức, từ nhẹ tới nặng:

1. **Chỉ thêm bí danh, không bỏ gì.** `ol-select` nhận thêm `'base'` (trỏ
   cùng chỗ với `md`), `ol-button` nhận thêm `'l'`. Không phá mã đang chạy,
   nhưng union dài hơn và vẫn hai lối viết.

2. **Đổi sang thang Figma, giữ bí danh cũ một thời gian.** Đổi `md`→`base`
   trong 6 component, `lg`→`l` cho `ol-button`, kèm chú thích "bí danh cũ còn
   nhận, sẽ bỏ ở bản sau". Phải sửa cả docs (56 lượt `size="md"`, 65 lượt
   `size="lg"`).

3. **Đổi thẳng, không bí danh.** Sạch nhất nhưng là breaking change thật cho
   `@edmicro/olkit` — mọi consumer phải sửa.

Chưa làm vì lựa chọn này thuộc về người chủ thư viện, không phải việc đo được.

## 6. Các trục đã đối chiếu, KHỚP

`ol-badge` Type (5 giá trị) · `ol-input` State (7) · `ol-otp-input` Size ·
`ol-tag-input` Size · `ol-button` Icon only / Outline · `ol-button-group`
Size+Color · `ol-list-group-item` Type+State.

---

# Đã sửa mục 1 — 2026-09-15

Người dùng chốt "đồng bộ với Figma". Chọn mức **giữ bí danh** để không phá mã
consumer: `base` là giá trị chuẩn, `md` vẫn nhận và quy về `base`.

## Cách làm

Không sửa từng chỗ so sánh — chúng rải khắp template (93 chỗ trên 6
component) và sửa tay là sót. Thay vào đó mỗi component có thêm:

```ts
/** Cỡ đã quy bí danh: `'md'` -> `'base'`. Template so với cái này. */
protected readonly resolvedSize = computed(() =>
  this.size() === 'md' ? 'base' : this.size(),
);
```

rồi mọi `size() === '…'` trong template đổi thành `resolvedSize() === '…'`.
`ol-file-input` dùng `switch` trong `.ts` chứ không phải template nên sửa
riêng.

| component          | union mới | so sánh đã đổi       |
| ------------------ | --------- | -------------------- |
| `ol-select`        | `sm       | base                 | lg  | md` | 6   |
| `ol-file-input`    | nt        | 1 (switch trong .ts) |
| `ol-autocomplete`  | nt        | 12                   |
| `ol-input-counter` | nt        | 21                   |
| `ol-checkbox`      | nt        | 24                   |
| `ol-radio`         | nt        | 30                   |

## Spec

`forms/host-w-full.spec.ts` thêm hai mục: đối chứng dương "đổi cỡ THẬT SỰ làm
đổi DOM" (thiếu nó thì một cài đặt bỏ qua `size` hoàn toàn cũng xanh), và
"`md` cho ra DOM y hệt `base`".

`input-counter.component.spec.ts` có bảng `Record<InputCounterSize, …>` — thêm
`base` vào bảng thì vòng `for` tự sinh kiểm luôn cả hai khoá.

**Phép so của tôi sai hai lần**: so nguyên `innerHTML` thì `id="ol-select-3"`
vs `-4` luôn khác (id tự sinh tăng dần mỗi `createComponent`); vá xong lại
dính `for="ol-file-input-4"` ở `<label>`. Nay chuẩn hoá cả `id`, `for` và họ
`aria-*` trỏ tới id.

Tiêm khuyết tật (bỏ `resolvedSize` ở một chỗ trong `ol-select`) → 1 đỏ.

## Ghi chú về tên biến

Bản đầu tôi đặt `sizeChuan` — tên tiếng Việt. Người dùng nhắc, đã đổi 144
lượt trên 23 file sang tiếng Anh (`resolvedSize`, `viewportModes`, `safeMax`,
`allOnPageSelected`, `partiallySelected`, `countedSlides`,
`solidHasLightBg`). Quy ước: **tên định danh tiếng Anh, chú thích tiếng
Việt** — đã ghi vào CLAUDE.md.

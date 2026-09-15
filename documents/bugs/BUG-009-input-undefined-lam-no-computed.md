# BUG-009 — Playground truyền `undefined` vào input, `computed()` không chặn → nổ runtime

Trạng thái: **ĐÃ SỬA** 2026-09-15 — cả hai nửa + guard `check:input-undefined`
Ngày ghi: 2026-09-15 · Đo ở cổng **4311**, 1440×900, theme mặc định, chế độ sáng
Tìm ra khi quét DOM 61 route sau khi BUG-001..008 đã đóng và 10/10 guard đều ĐẠT.

---

## 1. Hiện tượng

Mở `/badge`, console nổ **ngay lúc tải trang** (chưa cần chạm vào gì):

```
ERROR TypeError: Cannot read properties of undefined (reading 'toLowerCase')
    at OlBadge.normalizedTheme.ngDevMode.debugName [as computation]
```

Đây là **route duy nhất trong 61 route có lỗi console**. Các guard hiện có
không bắt được vì chúng quét mã tĩnh, còn lỗi này chỉ lộ lúc chạy.

## 2. Nguyên nhân — hai nửa, phải sửa cả hai

### Nửa A — thư viện không chặn `undefined`

[badge.component.ts:69-70](../../projects/olkit/src/lib/badge/badge.component.ts#L69)

```ts
readonly normalizedTheme = computed<string>(() => {
  const raw = (this.theme() !== 'gray' ? this.theme() : this.color()).toLowerCase();
```

`theme` và `color` đều khai mặc định `'gray'` ([dòng 50-51](../../projects/olkit/src/lib/badge/badge.component.ts#L50)), nhưng
**binding truyền `undefined` sẽ ĐÈ mất giá trị mặc định** — Angular chỉ dùng
default khi input _không được bind_, chứ không phải khi bind ra `undefined`.
Khi đó `this.theme()` là `undefined`, `!== 'gray'` thành `true`, và
`.toLowerCase()` nổ.

### Nửa B — docs truyền `undefined`

[badge-doc.component.html:25](../../src/app/modules/docs/badge-doc/badge-doc.component.html#L25)

```html
<ol-badge [color]="$any(pgState()['color'])" … [theme]="$any(pgState()['theme'])" …></ol-badge>
```

`pgState` khởi tạo ([badge-doc.component.ts:145](../../src/app/modules/docs/badge-doc/badge-doc.component.ts#L145)) chỉ có **6 khoá**:
`theme, size, shape, leftIcon, rightIcon, dot`. Không có `color`. Nên
`pgState()['color']` là `undefined` cho tới khi người dùng chạm vào control.

`$any(...)` tắt luôn kiểm tra kiểu của Angular, nên **build vẫn xanh**.

### Vì sao chỉ `/badge` nổ, còn 43 trang khác cũng thiếu khoá thì không?

Đã đo: `/autocomplete` khởi tạo `pgState = signal({})` **rỗng hoàn toàn**, 17
khoá đều `undefined`, mà **không nổ**. Khác biệt nằm ở **thư viện**: các
component kia không gọi hàm chuỗi trên input trong `computed()`, nên
`undefined` chỉ làm class rỗng chứ không ném lỗi.

Nghĩa là: **43 trang kia đang đi trên mìn chưa nổ** — thêm một `.toLowerCase()`
vào bất kỳ component nào là lộ ngay.

## 3. Quét toàn thư viện — 2/105 component dính

Script `computed-no-undefined.js` (chép vào `scripts/guards/`), tìm mọi lời gọi
`.toLowerCase() .trim() .split() .replace() .toFixed()…` trên kết quả `input()`
mà không có `??` hay `?.`:

| Component         | Dòng                                                                        | Mã                                                                      |
| ----------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **`ol-badge`**    | [70](../../projects/olkit/src/lib/badge/badge.component.ts#L70)             | `(this.theme() !== 'gray' ? this.theme() : this.color()).toLowerCase()` |
| **`ol-textarea`** | [50](../../projects/olkit/src/lib/forms/textarea/textarea.component.ts#L50) | `if (this.value().trim()) {`                                            |

`ol-textarea` **chưa nổ** vì `/forms` chỉ có 1 thẻ `ol-textarea` và không bind
`value` từ playground — nhưng cùng bệnh, consumer bind `[value]="undefined"` là nổ.

> **Lưu ý cho người sửa:** bản đầu của script này bỏ sót `ol-badge` vì regex chỉ
> bắt `this.x().toLowerCase()`, không bắt `(ba ngôi).toLowerCase()`. Đối chứng
> dương ("ol-badge phải có mặt") báo SAI và cứu kết luận. **Giữ nguyên hai dòng
> đối chứng trong script** — bỏ đi là lần sau lại tin nhầm số 0.

## 4. Cách sửa

### 4.1 Thư viện — chặn tại nguồn (bắt buộc)

`ol-badge`:

```ts
const raw = (this.theme() ?? this.color() ?? 'gray').toLowerCase();
```

Chú ý: logic cũ `theme() !== 'gray' ? theme() : color()` nghĩa là "theme thắng
trừ khi nó là giá trị mặc định". Giữ đúng ý đó nhưng chặn undefined:

```ts
const t = this.theme(),
  c = this.color();
const raw = (t && t !== 'gray' ? t : (c ?? 'gray')).toLowerCase();
```

`ol-textarea` dòng 50: `if (this.value()?.trim())`.

### 4.2 Docs — không để binding ra `undefined`

Hai cách, chọn **cách 1** vì sửa một chỗ cho cả 44 trang:

**Cách 1 (khuyên dùng) — `doc-playground` tự nạp mặc định.**
Component playground đã biết `controls` có `default`. Cho nó phát `stateChange`
**ngay khi khởi tạo** với đầy đủ `{name: default}` của mọi control, thay vì chờ
người dùng chạm. Khi đó `pgState()` không bao giờ thiếu khoá, và **43 trang
đang đi trên mìn** được gỡ cùng lúc.

**Cách 2 — bổ sung khoá thiếu ở từng trang.** 44 trang, dễ sót, và trang mới
lại quên tiếp.

### 4.3 Đừng dùng `$any()` để che

`$any(pgState()['color'])` là lý do build xanh trong khi runtime nổ. Sau khi
làm cách 1, cân nhắc bỏ `$any` ở những chỗ kiểu đã khớp.

## 5. Nghiệm thu — đo thật

```js
// 0. Chốt chặn
console.log(
  location.port,
  location.pathname,
  document.documentElement.dataset.theme ?? '(mặc định)',
  document.documentElement.classList.contains('dark'),
);

// 1. Không lỗi console khi tải — chạy cho CẢ 61 route, không chỉ /badge
//    (bắt cả console.error lẫn pageerror, bỏ qua favicon 404)

// 2. ĐỐI CHỨNG DƯƠNG bắt buộc
console.log('số ol-badge:', document.querySelectorAll('ol-badge').length); // /badge phải = 101
console.log('số phần tử đã duyệt:', document.querySelectorAll('main *').length);
```

Đạt khi: **0 lỗi console trên 61/61 route** _và_ số badge vẫn = 101. Chỉ "0 lỗi"
thôi thì chưa đủ — trang không tải được cũng cho ra 0 lỗi.

Thêm phép thử chủ động: trong playground `/badge`, chọn lần lượt **mọi** giá trị
của control `theme` và `color` (5 giá trị mỗi cái), sau mỗi lần chọn kiểm
console sạch và badge vẫn render (`getBoundingClientRect().width > 0`).

## 6. Test bắt buộc

- **Vitest** `badge.component.spec.ts`: `setInput('theme', undefined)` và
  `setInput('color', undefined)` → `normalizedTheme()` trả `'gray'`, không ném.
  Tương tự `textarea.component.spec.ts` với `value` undefined.
- **Vitest** `doc-playground.component.spec.ts`: sau khi khởi tạo với `controls`
  có `default`, `stateChange` đã phát một lần với đủ khoá.
- **Playwright**: duyệt 61 route, fail nếu có console error.

## 7. Guard mới

Thêm `scripts/check-input-undefined.js` (từ `scripts/guards/computed-no-undefined.js`)
vào `package.json` như `check:input-undefined`, giữ nguyên hai dòng đối chứng.
Guard này chặn đúng lớp lỗi mà 10 guard hiện có không thấy.

---

# Phụ lục — hai việc nhỏ đo được cùng lượt

## A. Cắt chữ còn 2 chỗ (BUG-001 loại C sót)

| Trang      | Chữ bị cắt                                       | Rộng  | Cần   |
| ---------- | ------------------------------------------------ | ----- | ----- |
| `/card`    | "Nhấn vào thẻ này để thử hiệu ứng chọn thẻ bài…" | 270px | 286px |
| `/stepper` | "Mức độ nhận biết & Vận dụng"                    | 126px | 168px |

Cả hai đều `truncate` trong cha `min-w-0` — tức là **cố ý** cho cắt. Nhưng thiếu
16px và 42px thì chỉ mất vài chữ cuối, trông như lỗi. Đề xuất: rút ngắn chuỗi
demo cho vừa, hoặc bỏ `truncate` và cho xuống dòng. Không phải lỗi thư viện.

## B. Phép đo tương phản có **sai dương**, đừng tin số thô

Lượt quét bắt 50+ route "chữ tương phản thấp", nhưng phần lớn là **sai dương**:
nền đo được là `oklab(... / 0.6)` — màu **trong suốt** của lớp phủ, không phải
nền thật mà mắt thấy. Ví dụ "Dùng ở màn nào" báo 1.18 nhưng thực tế đọc rõ.

Người sửa muốn dùng lại phép đo này **phải** hợp thành màu qua alpha trước khi
tính tương phản, hoặc loại bỏ phần tử có nền alpha < 1. Đừng mở bug hàng loạt
từ con số thô.

Ba ca **có thể thật**, cần xem mắt trước khi kết luận:

- `/patterns` — "Aurora Gradient Glow" chữ trắng trên nền trắng (tương phản 1.00)
- `/jumbotron` — "Học tốt hơn mỗi ngày" trắng trên trắng (1.00)
- `/gallery` — "Lễ khai giảng" trắng trên `#F3F4F6` (1.10)

Cả ba đều là chữ **trên ảnh/gradient** — nền thật là ảnh chứ không phải màu
CSS, nên rất có thể vẫn đọc được. Chụp màn hình rồi mới kết luận.

---

# Đã sửa — 2026-09-15

## Nửa A — thư viện chặn tại nguồn

| component      | sửa                                                                                                                                                   |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ol-badge`     | tách biến rồi `(t && t !== 'gray' ? t : (c ?? 'gray')).toLowerCase()` — giữ đúng ý cũ "theme thắng trừ khi là gray"                                   |
| `ol-textarea`  | `this.value()?.trim()`                                                                                                                                |
| `ol-tag-input` | **guard tìm thêm ca thứ ba** mà bản ghi bug chưa có: `this.tags().includes()` và `.length` — `tags` là `model<string[]>([])`, bind `undefined` là ném |

Ca thứ ba lộ ra vì guard mới thêm `includes|slice` vào danh sách hàm.

## Nửa B — playground, theo **cách 1** của bản ghi bug

`pgState` nay **suy từ chính `playgroundControls`**, không viết tay:

```ts
readonly pgState = signal<Record<string, string | number | boolean>>(
  Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
);
```

Sửa **43/43 trang** bằng script có mẫu thử nhúng (hai dạng khai: `signal({})`
rỗng và `signal({...})` nhiều dòng). Kiểm trước: cả 43 trang khai
`playgroundControls` TRƯỚC `pgState`, nên tham chiếu `this.` an toàn.

Bản nháp đầu của script dùng regex phụ thuộc thụt đầu dòng, chỉ khớp 7/43 —
phần lớn trang khai `signal({})` một dòng. Đổi sang parser đếm ngoặc.

## Guard `check:input-undefined`

Gác **cả hai nửa** trong một script, năm mẫu thử nhúng cho nửa A và bốn cho
nửa B. Ba phép thử:

| tiêm                                  | kết quả                                          |
| ------------------------------------- | ------------------------------------------------ |
| bỏ `?.` ở `ol-textarea`               | exit **1**, nêu đúng component                   |
| `pgState` của `/badge` về `{}`        | exit **1**, nêu đúng trang                       |
| làm gãy điều kiện `\)$` của phép quét | exit **2** "SCRIPT HỎNG", nêu đúng mẫu thử trượt |

Bản nháp có **hai nhánh A/B chồng nhau** — `this.x().ham(` cũng kết thúc bằng
`)` nên nhánh B đã phủ nhánh A; gỡ nhánh A đi mà không mục nào trượt, tức mẫu
thử gác được số không. Đã gộp một nhánh và đổi mẫu thử sang ca "input cùng
dòng nhưng hàm gọi trên biến thường".

Hai script cũ trong `scripts/guards/` nay lạc hậu: `computed-no-undefined.js`
đối chứng dương báo SAI (vì `ol-badge` đã sửa — chạy trên `git stash` xác nhận
script ĐÚNG, chỉ đối chứng hết thời), `pgstate-thieu-khoa.js` báo 43/43 thiếu
(vì nó tìm khối `{ }` literal, mà cách khai mới không còn).

## Nghiệm thu — đo thật

|                   |                                                                           |
| ----------------- | ------------------------------------------------------------------------- |
| lỗi console       | **0 / 62 route** (trước: 1)                                               |
| phần tử duyệt qua | 58.678 · **6.302 component `ol-*`**                                       |
| đối chứng dương   | `/badge` vẫn **101 badge**, cả 101 render được                            |
| thử chủ động      | 21 lượt đổi `theme`/`color` trong playground: 0 lỗi, 0 lần badge biến mất |

## Việc phát sinh

Chú thích BUG-009 tôi viết vào 43 trang có chứa `pgState()['x']`, làm
`check:input-chet` báo 43 trang "khoá không có control" — guard quét cả chú
thích, đúng bẫy `check-tokens` từng mắc. Đã đổi chữ trong chú thích; kiểm lại
bằng cách tiêm khoá `khongTonTai` — guard vẫn bắt (exit 1).

## Phụ lục A và B — chưa làm

Hai việc trong phụ lục là **quan sát, không phải lỗi thư viện**, để nguyên:

- **A** (cắt chữ 2 chỗ): đã đo ở lượt BUG-001 loại C — cả hai đều có dấu ba
  chấm, người dùng thấy rõ là bị cắt. Rút ngắn chuỗi demo là việc nội dung.
- **B** (tương phản): bản ghi bug tự cảnh báo phép đo có **sai dương** vì nền
  `oklab(… / 0.6)` là màu trong suốt. Lượt đo tương phản riêng (commit
  `3af9d94`) đã hợp nền thật và xử 167 ca có thật.

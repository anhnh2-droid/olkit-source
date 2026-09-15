# BUG-005 — `ol-alert` solid: icon và nút đóng màu trắng đè lên nền vàng

Trạng thái: **ĐÃ SỬA**
Ngày ghi: 2026-09-14 · Trang: `/alerts` · Đo ở cổng **4202** (4311 đã tắt giữa chừng — luôn in `location.port`)
Nguồn: người dùng báo "màu đi màu dít vào"

---

## 1. Đo được gì

60 `ol-alert` trên trang. Chữ/nền của **mọi** alert đều đạt tương phản (thấp nhất 5.36 ở chế độ sáng). Lỗi nằm ở **icon** và ở **một biến thể trong chế độ tối**:

### Sáng

| Vị trí | Màu icon | Nền | Tương phản | Ngưỡng |
|---|---|---|---|---|
| alert #29 (`type="warning" variant="solid"`) | `#FFFFFF` | `#FFC022` | **1.64** | cần ≥ 3 |

### Tối (bật `.dark`, chờ 800 ms rồi mới đọc)

| Vị trí | Chi tiết | Tương phản |
|---|---|---|
| alert #29 icon | trắng trên `rgb(255,176,0)` | **1.83** |
| alert #12, #25 chữ | `text-white` trên `bg-success-surface` = `rgb(0,153,102)` | **3.65** (chữ thường cần 4.5) |

Đối chứng dương của phép đo: 55 icon và 5 nút đã được duyệt, 60 alert đã đọc màu — không phải "không tìm thấy gì".

## ✅ KẾT QUẢ — đo DOM cả sáng lẫn tối (cổng 4311, chốt chặn theme đạt)

| | icon tương phản < 3 | chữ < 4.5 |
|---|---|---|
| sáng — trước | 1 (`1.64`) | 0 |
| sáng — sau | **0** | **0** |
| tối — trước | 1 (`1.83`) | 2 (`3.65`) |
| tối — sau | **0** | **0** |

Ba số đối chứng giữ đúng như mục 4 yêu cầu: **60 alert / 55 icon / 5 nút**.

**Sửa 3.1** — tách `solidNenSang` làm MỘT nguồn, cả `iconClasses` và
`closeButtonClasses` đọc từ đó. Nút đóng của `warning` đổi sang hệ
`text-black/70 hover:text-black hover:bg-black/10 focus:ring-black/40`.

**Sửa 3.2** — đọc Figma trước, đúng như mục này yêu cầu: `bg-success` dark =
`emerald-600` (#009966) còn sáng là `emerald-700` (#007A55). **Figma CỐ Ý** để
nền sáng lên, nên KHÔNG sửa token. Đo cả 5 type ở dark:

```
success  nền #009966  trắng 3.65  đen  5.75  -> lật
warning  nền #FFB000  trắng 1.83  đen 11.46  -> đã lật từ trước
danger   nền #C70036  trắng 6.03  đen  3.48  -> giữ trắng
```

Chọn phương án 2: lật chữ ở dark bằng `dark:text-black` (không làm được bằng
`computed()` vì nó không đọc được theme). Áp cho `ol-alert` solid success **và**
`ol-button color="success"` — cùng nền, cùng lỗi, phát hiện khi đo.

> **Một phép đo hỏng**: lượt đầu báo 2 ca chữ xấu ở dark, trong đó có nút
> "Đóng". Nhưng chữ đó là **`sr-only`** — không hiện, chỉ cho trình đọc màn
> hình, và nút là icon 28×28 nên ngưỡng đúng là 3.0 chứ không phải 4.5. Phép
> đo tính cả chữ ẩn. Lọc `sr-only` rồi mới còn đúng 1 ca thật.

✅ **Mục 3.3 ĐÃ LÀM**: `text-black` (#000000 thuần) đổi sang `text-fg-black`
(= `gray-900` **#101828**, refined black của design system) ở 5 chỗ. Đo tương
phản trước khi đổi, vẫn thừa ngưỡng: 12.81 -> 10.83 (sáng), 11.46 -> 9.69
(tối), 4.86 trên nền success dark.

Giữ `text-white` vì `--color-fg-white` cũng là #ffffff — đổi tên không đổi gì.
Giữ `text-white/80`, `bg-white/20`, `ring-white/50`: Tailwind chỉ cho cú pháp
alpha `/N` trên MÀU, không trên biến `@theme` (`text-fg-white/80` không sinh
CSS).

(Ghi chú cũ) Mục 3.3 **chưa làm** — cần thêm token mới
trong `tokens.css` cho cả sáng lẫn `.dark`, tách thành việc riêng.

## 2. Nguyên nhân

[alert.component.ts:170-177](../../projects/olkit/src/lib/alert/alert.component.ts#L170)

```ts
readonly iconClasses = computed(() => {
  const classes = ['shrink-0'];
  if (this.variant() === 'solid') {
    classes.push('text-white');     // ← ép trắng cho MỌI type
    return classes.join(' ');
  }
  classes.push(ICON_COLORS[this.type()]);
  return classes.join(' ');
});
```

Trong khi `applySolidColors` ([dòng 231-252](../../projects/olkit/src/lib/alert/alert.component.ts#L231)) **đã** xử lý riêng cho warning:

```ts
case 'warning':
  // Nền vàng tươi nên chữ phải tối, không dùng trắng (1.64:1).
  classes.push('text-black', 'bg-warning-surface');
```

Tức là ai đó đã sửa phần **chữ** và ghi đúng lý do vào chú thích, nhưng **quên** `iconClasses` và **quên** `closeButtonClasses` ([dòng 201-202](../../projects/olkit/src/lib/alert/alert.component.ts#L201)) — cả hai vẫn `text-white` vô điều kiện. Một sửa nửa vời, không phải hai lỗi độc lập.

Lỗi chế độ tối (#12, #25) là chuyện khác: `bg-success-surface` **sáng lên** trong dark (`#007A55` → `#009966`) nên chữ trắng tụt xuống 3.65. Token `--bg-success-surface` ở khối `.dark` chọn bậc màu sáng hơn bản sáng.

## 3. Cách sửa

### 3.1 Icon và nút đóng phải theo cùng một nguồn với chữ

Tách quyết định "nền solid này cần chữ tối hay chữ sáng" ra **một** chỗ, rồi cả ba nơi (`applySolidColors`, `iconClasses`, `closeButtonClasses`) đọc từ đó:

```ts
/** Loại solid nào có nền sáng → phải dùng chữ/icon tối. */
private readonly solidNenSang = computed(() => this.type() === 'warning');
```

- `iconClasses`: solid → `solidNenSang() ? 'text-black' : 'text-white'`.
- `closeButtonClasses` (dòng 201-202): nhánh solid đang dùng `text-white/80 hover:text-white hover:bg-white/20 focus:ring-white/50` — với warning phải đổi sang hệ `text-black/70 hover:text-black hover:bg-black/10 focus:ring-black/40`.

**Không** viết `text-white` rời rạc ở ba chỗ nữa — đó chính là cách lỗi này sinh ra.

### 3.2 Chế độ tối: `bg-success-surface` + `text-white` = 3.65

Ba lựa chọn, phải đo rồi mới chọn, **không đoán**:

1. Đọc Figma xem biến thể `solid success` ở dark dùng nền nào. Nếu Figma có bậc tối hơn → sửa token `--bg-success-surface` trong khối `.dark` của `tokens.css`.
2. Nếu Figma cố ý sáng → chữ chuyển sang `text-black` ở dark cho success solid (cùng cơ chế `solidNenSang` ở 3.1, nhưng phụ thuộc theme thì không làm được bằng `computed()` — phải qua class `dark:text-black`).
3. Kiểm luôn `danger-surface`, `bg-brand`, `bg-dark` ở dark — script mục 4 sẽ quét cả 5 type, không chỉ success.

Quyết định nào cũng phải ghi lý do + số đo vào PR.

### 3.3 Ràng buộc token

- `text-black` đang dùng ở dòng 239 là **màu thô**, không phải token. Repo có quy ước refined black `#1a1a1a`, không `#000`. Kiểm xem có token `text-fg-on-warning` hay tương đương chưa; chưa có thì thêm token mới trong `tokens.css` (cả sáng lẫn `.dark`), đừng rải `text-black` thêm chỗ thứ tư.
- `text-white/80`, `bg-white/20`, `ring-white/50` cũng là màu thô có alpha. Cùng lượt này chuyển sang token nếu có.

## 4. Nghiệm thu — đo thật, có đối chứng dương

Chạy trên `/alerts`, **cả sáng và tối**:

```js
// 0. Chốt chặn
console.log(location.port, location.pathname,
            document.documentElement.dataset.theme ?? '(mặc định)',
            document.documentElement.classList.contains('dark'));

// 1. Hàm tương phản WCAG
const lum = c => { const m = c.match(/[\d.]+/g); const [r,g,b] = m.slice(0,3).map(Number)
  .map(v => { v/=255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); });
  return 0.2126*r + 0.7152*g + 0.0722*b; };
const tp = (a,b) => { const [hi,lo] = [lum(a), lum(b)].sort((x,y)=>y-x);
  return +((hi+0.05)/(lo+0.05)).toFixed(2); };

// 2. Quét: icon cần ≥ 3, chữ cần ≥ 4.5
// (bản đầy đủ có trong lịch sử hội thoại — duyệt ol-alert, lấy nền tổ tiên thật
//  vì nền của chính thẻ có thể trong suốt)

// 3. ĐỐI CHỨNG DƯƠNG — bắt buộc in cùng lúc
console.log('số alert:', document.querySelectorAll('ol-alert').length,      // phải = 60
            'số icon đã đo:', document.querySelectorAll('ol-alert ol-icon svg').length, // phải = 55
            'số nút đã đo:', document.querySelectorAll('ol-alert button, ol-alert a').length);
```

Đạt khi: **0 vi phạm** ở cả sáng và tối, **và** ba số đối chứng vẫn là 60 / 55 / 5. Chỉ "0 vi phạm" thôi thì chưa tin — selector gõ sai cũng cho ra 0.

Chế độ tối: bật `.dark` rồi **chờ ≥ 800 ms** mới đọc màu. Đọc ngay sẽ trả màu cũ.

## 5. Test bắt buộc

- **Vitest** `alert.component.spec.ts`: với `variant="solid"`, khẳng định `iconClasses()` và `closeButtonClasses()` trả class chữ **tối** khi `type="warning"` và chữ **sáng** với 4 type còn lại. Đây là test chống tái phát đúng cho lỗi "sửa chữ quên icon".
- **Playwright**: chạy chính phép đo mục 4 trên `/alerts`, sáng + tối, fail nếu có vi phạm.

## 6. ✅ ĐÃ RÀ — tìm thêm một ca

Quét `text-white` ép vô điều kiện trên nền do `type`/`color` quyết định, trong
toàn lib. Ra thêm **một ca thật**: nhánh **outline** của `success`/`green` ở
`ol-button` dùng `hover:bg-success` + `hover:text-white` — ở dark nền hover
sáng lên nên chữ trắng chỉ đạt 3.65. Đã thêm `dark:hover:text-fg-black`.

Các chỗ khác đo ra KHÔNG dính, có số đo ở chế độ tối:

| nền | chữ trắng | kết luận |
|---|---|---|
| `bg-brand` (banner brand) | **5.35** | đạt |
| `bg-gray-900` (banner dark) | **17.75** | đạt |
| `bg-success` | **3.65** | dính — đã xử hết mọi nơi dùng |

`ol-badge`, `ol-toast` không có `text-white` nào trên nền màu.
`ol-button color="warning"` không tồn tại (chỉ `yellow`/`warning` outline, nền
trong suốt).

### (Hướng dẫn rà ban đầu)

`grep -rn "text-white" projects/olkit/src/lib` — mọi chỗ ép chữ trắng vô điều kiện trên nền do `type`/`color` quyết định đều có nguy cơ y hệt. Ưu tiên kiểm `ol-badge`, `ol-banner`, `ol-toast`, `ol-button color="warning"` nếu có. Đo bằng script mục 4, mở rộng selector.

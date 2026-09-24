# BUG-027 — Mở modal/drawer/command: **nền vẫn cuộn được**

Trạng thái: ✅ **ĐÃ SỬA** (kiểm 2026-09-24) — `FocusTrapService` đã có `lockScroll()` / `unlockScroll()` gọi đúng cặp, kể cả nhánh `onDestroy`.

> Dòng trạng thái cũ: _**CHƯA SỬA** — tài liệu nghiên cứu._
> Ngày ghi: 2026-09-21 · Đo ở **cổng 4200**, viewport 1280×900.
> **Lỗi thư viện.** Ảnh hưởng mọi consumer dùng `@edmicro/olkit`.

|             |                                                                    |
| ----------- | ------------------------------------------------------------------ |
| hiện tượng  | overlay mở, khai `aria-modal="true"`, nhưng **trang nền vẫn cuộn** |
| phạm vi     | `ol-modal` · `ol-drawer` · `ol-command` · select đặt trong modal   |
| nguyên nhân | thư viện **không có cơ chế khoá cuộn** ở bất kỳ đâu                |

---

## 1. Đo

Mở overlay rồi gọi `window.scrollBy(0, N)`:

| trang        | overlay      | `body.overflow` | scrollY trước → sau | nền cuộn? |
| ------------ | ------------ | --------------- | ------------------- | --------- |
| `/modal`     | `ol-modal`   | `visible`       | 1490 → **1890**     | ✅ có     |
| `/drawer`    | `ol-drawer`  | `visible`       | 0 → **350**         | ✅ có     |
| `/utilities` | `ol-command` | `visible`       | 0 → **300**         | ✅ có     |
| `/select`    | select+modal | `visible`       | 0 → **300**         | ✅ có     |

`html` và `body` đều giữ `overflow: visible` suốt thời gian overlay mở.

### Grep toàn thư viện — không có chỗ nào khoá cuộn

```
grep -rn "overflow.*hidden|body.style|scrollLock|documentElement.style"
  projects/olkit/src/lib/{modal,drawer,shared}
→ 0 kết quả (chỉ 1 dòng chú thích không liên quan)
```

---

## 2. Vì sao đáng sửa

`aria-modal="true"` là lời hứa với trợ năng rằng **phần còn lại của trang không
tương tác được**. Hiện tại:

- người dùng chuột lăn chuột → nền trôi, overlay đứng yên → mất ngữ cảnh
- trên di động, kéo trong drawer tới cuối danh sách sẽ **truyền đà sang nền**
  (scroll chaining), nền trôi trong khi drawer vẫn mở
- người dùng bàn phím: `Page Down` tác động vào đâu là không xác định

---

## 3. Cách sửa — một chỗ, dùng lại cho cả bốn

**Điểm gom sẵn có:** `FocusTrapService`
([`shared/services/focus-trap.service.ts`](../../projects/olkit/src/lib/shared/services/focus-trap.service.ts))
đã được **cả ba** `ol-modal`, `ol-drawer`, `ol-command` gọi. Thêm khoá cuộn
ở đây thì cả ba được vá cùng lúc, và overlay mới sau này tự có.

Lưu ý khi làm:

1. **Đếm tham chiếu**, đừng bật/tắt mù — mở modal rồi mở command từ trong nó,
   đóng cái sau **không được** mở khoá sớm. Dùng biến đếm, về 0 mới nhả.
2. **Bù thanh cuộn**: đặt `overflow: hidden` làm mất thanh cuộn dọc → trang
   giật ngang vài px. Bù bằng
   `padding-right: calc(window.innerWidth - document.documentElement.clientWidth)`.
3. **Nhớ vị trí cuộn**: nếu dùng `position: fixed` trên `body` thì phải lưu và
   trả lại `scrollY` khi đóng, nếu không trang nhảy về đầu.
4. **iOS Safari** không tôn trọng `overflow: hidden` trên `body` — nếu cần hỗ
   trợ, dùng thêm `overscroll-behavior: contain` trên vùng cuộn của overlay.

### Không đụng phần đang ĐÚNG

Đo được ba hành vi **đã đúng**, đừng làm hỏng khi sửa:

```
Escape đóng modal        : ✅
tiêu điểm trả về nút mở  : ✅ ("Mở Modal Điều khoản")
tiêu điểm vào trong modal: ✅
role/aria-modal/tên      : ✅ role=dialog · aria-modal=true · "Điều khoản dịch vụ Ôn Luyện"
```

---

## 4. Nghiệm thu

```js
console.log(location.port, location.pathname);
const btn = [...document.querySelectorAll('button')].find((b) =>
  /Mở modal/i.test(b.textContent || ''),
);
console.log('tìm thấy nút mở:', !!btn); // ĐỐI CHỨNG DƯƠNG: false = selector hỏng
btn.click();
await new Promise((r) => setTimeout(r, 600));
console.log('overlay mở:', !!document.querySelector('[role=dialog]')); // phải true

const truoc = window.scrollY;
window.scrollBy(0, 400);
await new Promise((r) => setTimeout(r, 350));
console.log('scrollY', truoc, '→', window.scrollY); // PHẢI BẰNG NHAU
```

Chỉ kiểm `getComputedStyle(body).overflow === 'hidden'` là **không đủ**: có cách
khoá bằng `position: fixed` hoặc `overscroll-behavior` mà `overflow` vẫn
`visible`. Phải đo **scrollY thật sự có đổi hay không**.

Và phải thử **overlay lồng nhau** (mở command từ trong modal) để bắt lỗi nhả
khoá sớm.

---

## 5. Một nghi vấn đã BÁC BỎ trong cùng lượt đo

Đo thấy ô select đầu `/select` mở **LÊN TRÊN** dù còn 200px trống bên dưới và
panel chỉ cao 196px — trông như lỗi chọn hướng.

**Không phải lỗi.** Đọc
[`overlay-position.ts`](../../projects/olkit/src/lib/shared/services/overlay-position.ts):

```ts
offset(offsetValue = 6),
flip({ padding: 12, fallbackStrategy: 'bestFit' }),
```

Chỗ thật sự cần là `196 + 6 (offset) + 12 (padding) = 214 > 200` → lật lên là
**đúng**. Kiểm thêm 6 ô select khác sau khi `scrollIntoView`: **6/6 mở xuống**.

Ghi lại để không ai "sửa" cơ chế lật. Bài học: trước khi báo lỗi định vị, phải
cộng cả `offset` và `padding` vào chiều cao panel, đừng so trần chiều cao với
khoảng trống.

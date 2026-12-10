# BUG-038 — `ol-drawer` hiện/ẩn tức thì, không trượt vào/ra

Trạng thái: **ĐÃ SỬA 2026-12-10**.
**Lỗi thư viện** (`@edmicro/olkit/drawer`).

> Số 036 và 037 đã được `CHANGELOG.md` dùng (tooltip bị lớp nổi che, cụm ✕ của
> cascade-select lệch tâm) dù hai file chưa có trong `documents/bugs/` — nên
> lỗi này lấy 038 để không trùng mã.

---

## 1. Hiện tượng

Mở ngăn kéo: panel bật ra ngay ở vị trí cuối, không trượt từ mép màn. Đóng:
panel và lớp phủ biến mất cùng lúc, không trượt ra, không mờ dần. Mọi hướng
(`left`/`right`/`top`/`bottom`) đều vậy, dù panel có class
`transition-transform duration-300 ease-out` nhìn như đã có hoạt họa.

---

## 2. Đo

Chromium (Playwright), `/drawer` ví dụ "2. Bốn hướng mở", viewport 1200×800.
Đọc `getComputedStyle(panel)` 60ms sau khi bấm mở, và kiểm panel còn trong
DOM không 80ms sau khi nhấn Escape.

|                                       | trước khi sửa             | sau khi sửa                                                                                           |
| ------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| 60ms sau khi mở — `transform`         | `none` (đã ở vị trí cuối) | `left` −235px · `right` +129px · `top` −151px · `bottom` +103px (đang trượt vào)                      |
| 60ms sau khi mở — `animation-name`    | `none`                    | `ol-drawer-in-<cạnh>`                                                                                 |
| 80ms sau Escape — panel còn trong DOM | **không**                 | **có**, class `ol-drawer-leave-<cạnh>`, đang trượt ra (≈ −252px với `left`), lớp phủ `opacity` ≈ 0,77 |
| Panel bị gỡ khỏi DOM sau Escape       | < 80ms                    | 193–219ms                                                                                             |

Với `reducedMotion: 'reduce'`: `transform` luôn `none`, `animation-name`
`ol-drawer-fade-in` — chỉ còn mờ, không trượt.

---

## 3. Nguyên nhân

Hai lỗi chồng nhau trong `drawer.component.html` / `.ts`:

1. Lớp phủ và panel nằm trong `@if (isOpen())`. Angular thêm phần tử vào DOM ở
   đúng trạng thái cuối và gỡ ngay khi `isOpen` về `false`. `transition` chỉ
   chạy khi một thuộc tính ĐỔI GIÁ TRỊ trên phần tử đang có mặt — phần tử vừa
   chèn không có "giá trị trước", phần tử đã gỡ thì không còn để chạy.
2. `hiddenTransform()` (`-translate-x-full`…) được tính nhưng template không
   dùng ở đâu — chỉ spec đọc nó. Không có trạng thái "ẩn" nào để chuyển từ đó
   sang.

Nên `transition-transform duration-300` không bao giờ có gì để chạy.

---

## 4. Cách sửa

Dùng `animate.enter` / `animate.leave` có sẵn của Angular (cùng cách với
`ol-backdrop`, toast, banner, speed-dial):

- Panel: `[animate.enter]="enterClass()"` / `[animate.leave]="leaveClass()"`,
  class theo cạnh (`ol-drawer-enter-left`…) hoặc `-full` khi `fullScreen`.
  Angular giữ phần tử trong DOM tới khi hoạt họa ra xong mới gỡ.
- Lớp phủ: `ol-drawer-backdrop-enter` / `-leave`, mờ vào/ra.
- Keyframe ở `projects/olkit/drawer/src/styles/drawer-animations.css`, nạp qua
  `@import` trong `styles` của component — cùng đường với toast/tooltip/banner,
  không dựa vào `olkit.css` toàn cục. Chỉ chứa phần của drawer để không vượt
  ngân sách `anyComponentStyle`.
- Vào 300ms (`--anim-duration-normal`), ra 200ms, đường cong
  `cubic-bezier(0.32, 0.72, 0, 1)` như PrimeNG Drawer. `fullScreen` mờ + phóng
  nhẹ (0,97 → 1).
- `prefers-reduced-motion: reduce`: thay trượt/phóng bằng mờ 150ms.
- Bỏ `transition-transform duration-300 ease-out` khỏi panel — không còn tác
  dụng.

Với `appendTo="body"`, panel đang đóng KHÔNG bị trả về host giữa lúc trượt ra
(trả về là hoạt họa chạy lại trong đúng tổ tiên mà `appendTo` muốn tránh);
Angular tự gỡ nó khỏi `.ol-overlay-container` khi xong.

`hiddenTransform()` giữ nguyên là API công khai.

---

## 5. Kiểm tra

- Chạy lại phép đo ở mục 2 trên trình duyệt thật: kết quả như cột "sau khi
  sửa".
- Spec `drawer.component.spec.ts` khoá class vào/ra theo từng cạnh và
  `fullScreen`. Spec KHÔNG đo được việc panel ở lại trong DOM lúc trượt ra:
  Angular chỉ bật `animate.*` khi trình duyệt có `Element.getAnimations()`
  (kiểm một lần lúc nạp `@angular/core`), jsdom không có hàm này nên mọi
  `animate.leave` gỡ phần tử ngay. Phần đó chỉ kiểm được bằng trình duyệt thật
  như mục 2.

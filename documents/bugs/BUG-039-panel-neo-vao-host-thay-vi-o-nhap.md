# BUG-039 — Panel của `ol-select` / `ol-autocomplete` / `ol-timepicker` neo vào host, không vào ô nhập

Trạng thái: **ĐÃ SỬA 2026-12-10**.
**Lỗi thư viện** (`@edmicro/olkit/select`, `@edmicro/olkit/forms-autocomplete`,
`@edmicro/olkit/forms-timepicker`).

`ol-cascade-select` KHÔNG mắc lỗi này: panel neo vào `#parentTrigger` /
`#childTrigger` bên trong khung (khung `items-stretch`), đã đo trên Chrome khi
chip xuống dòng — panel vẫn sát đáy khung. Có spec chặn tái phát
`cascade-select-overlay-anchor.spec.ts`.

---

## 1. Hiện tượng

Trong một hàng form (flex/grid, `align-items: stretch` mặc định), một
`ol-cascade-select` đa chọn xuống nhiều dòng chip làm cả hàng cao lên. Các
`ol-select` cạnh nó bị kéo cao theo; mở ra thì panel nằm cách ô một khoảng
trống, thay vì 4px ngay dưới ô.

Cùng nguyên nhân còn gây ra:

- Có `helperText` / `errorText`: panel mở ra **dưới** dòng chữ trợ giúp, không
  sát ô.
- `labelPosition="left"`: panel bắt đầu ở mép trái của **nhãn**, và (với
  `matchTriggerWidth`) rộng bằng nhãn + ô.

---

## 2. Đo

Lỗi xác định bằng đọc mã (mục 3) và khoá bằng spec jsdom có giả toạ độ (mục
5); sau khi sửa đã đo lại trên Chrome (bảng thứ hai). Với host 400×200 ở
(100, 100) và ô 400×40 ở (100, 124) — tức host bị hàng flex kéo cao:

|                                 | trước khi sửa             | sau khi sửa       |
| ------------------------------- | ------------------------- | ----------------- |
| `top` của panel (select)        | 304px (đáy host + 4)      | 168px (đáy ô + 4) |
| `top` có `helperText` (host 86) | 190px (dưới chữ trợ giúp) | 168px             |
| `labelPosition="left"` `left`   | 100px (mép nhãn)          | 240px (mép ô)     |
| `floatingLabel` filled `top`    | 304px                     | 164px (đáy ô + 4) |

`ol-autocomplete` cho cùng số; `ol-timepicker` lệch 2px vì `offset` của nó là 6.

**Đo trên Chrome thật sau khi sửa (2026-12-10).** Playwright + Chrome hệ thống,
khung nhìn 1280×800, playground của `/select`, `/autocomplete`, `/timepicker`
(đổi `pgState` qua `ng.getComponent`, dựng bố cục thử bằng JS trên trang). Ô
của portal cao 34px. `gap` = `top` panel − đáy ô neo.

| ca                                                 | `ol-select`                       | `ol-autocomplete`        | `ol-timepicker`              |
| -------------------------------------------------- | --------------------------------- | ------------------------ | ---------------------------- |
| a) hàng flex `stretch` cạnh khối 160px (host 160)  | đáy ô 376.3 → panel 380.3 (gap 4) | 376.3 → 380.3 (gap 4)    | 376.3 → 382.3 (gap 6)        |
| b) `helperText` (chữ trợ giúp 424–437.5)           | đáy ô 418.9 → panel 422.9         | 418.9 → 422.9            | 418.9 → 424.9                |
| c) `labelPosition="left"` (ô 446.3, rộng 497.3)    | `left` 446.3, rộng 497.3          | `left` 446.3, rộng 497.3 | `left` 446.3 (không ép rộng) |
| d) sát đáy, nhãn `top` 704.3 — lật lên             | đáy panel 700.3                   | 700.3                    | 698.3                        |
| d2) sát đáy, nhãn nổi `filled`, hàng nhãn 708.8    | đáy panel 704.8                   | 704.8                    | 702.8                        |
| d3) sát đáy, nhãn nổi `outlined`, nhãn 716.3–733.3 | đáy panel 722.3 — **đè 6px nhãn** | 722.3 — **đè 6px**       | 720.3 — **đè 4px**           |
| d4) sát đáy, `labelPosition="left"`, ô 726.3       | đáy panel 722.3                   | 722.3                    | 720.3                        |

Ca d3 xem mục 4 — "Lật lên trên".

---

## 3. Nguyên nhân

Cả ba component gọi `trackOverlayPosition(this.elementRef.nativeElement, panel,
…)` — ô neo là HOST. Host (`block w-full`) chứa `ol-field-label` (trên hoặc bên
trái), khung ô, và chữ trợ giúp/lỗi; trong hàng flex/grid nó còn bị kéo cao.
`trackOverlayPosition` đặt panel `bottom-start` của ô neo và, với `matchWidth`,
cho panel rộng bằng ô neo — nên panel theo đáy và mép trái của host, không của
ô người dùng bấm vào.

---

## 4. Cách sửa

Neo panel vào phần tử nhìn thấy được là ô nhập, qua `viewChild`:

- `ol-select`: thẻ `#combobox` (`role="combobox"`, `.ol-field-box`) — chính ô
  có viền.
- `ol-autocomplete`: thẻ `.ol-field-box` (thêm `#fieldBox`) — ô có viền chứa
  ô gõ và chip.
- `ol-timepicker`: thẻ bọc addon trái + `ol-field-frame` + addon phải (thêm
  `#triggerGroup`). Lấy cả cụm để có addon trái thì panel vẫn bắt đầu ở mép
  addon như trước. Đáy cụm trùng đáy ô (`items-stretch`, hoặc `items-end` khi
  nhãn nổi).

Ở chế độ `floatingLabel` kiểu `filled`/`standard`, hàng nhãn 20px nằm TRÊN ô
(`pt-5` của `ol-field-frame`), nên đáy ô vẫn là đáy khung — panel nằm dưới ô có
viền.

`matchTriggerWidth` giữ nguyên ý nghĩa, nay đo trên ô thay vì host.

### Lật lên trên

Chỉ đổi ô neo thì khi hết chỗ phía dưới và `flip` đẩy panel lên, panel nằm sát
trên ô — tức ĐÈ lên nhãn `top` / hàng nhãn nổi của chính ô đó (trước đây nằm
trên nhãn vì ô neo là host). Quay lại neo host thì hỏng lại ca đổ xuống.

Nên `trackOverlayPosition` (`@edmicro/olkit/core`) có thêm tuỳ chọn
`topEdgeEl`: Floating UI định vị theo một ô neo ẢO — trái, phải, rộng, đáy lấy
từ ô neo thật; mép trên = `min(mép trên ô neo, mép trên topEdgeEl)`. Đổ xuống
y hệt không truyền; lật lên thì đáy panel = mép trên `topEdgeEl` − `offset`.
`matchWidth` vẫn đo ô neo thật. `topEdgeEl` phải đang hiển thị (`display:
none` cho mép trên 0, phía trên coi như không bao giờ đủ chỗ).

Cả ba component truyền `topEdgeEl` = khung ngoài cùng của template (thêm
`#fieldRoot`) — thẻ bọc nhãn + ô (cụm ô) + chữ trợ giúp:

- Mép trên của nó là mép trên của thứ đầu tiên trong ô: nhãn `top`, hàng nhãn
  nổi (`filled`/`standard` — `pt-5` của `ol-field-frame`), hoặc chính ô khi
  không có nhãn.
- Nó không bị kéo giãn: là thẻ khối con đầu của host, cao theo nội dung; host
  bị hàng flex kéo cao 160px thì khung ngoài vẫn 56px (đo, ca a). Không dùng
  host vì nơi dùng có thể đặt lại bố cục host (`flex`, `justify-end`…) làm mép
  trên host lệch khỏi nhãn.
- Chữ trợ giúp nằm dưới nên không ảnh hưởng (chỉ lấy mép trên).
- `labelPosition="left"`: khung ngoài là lưới, nhãn và ô cùng hàng `items-start`
  → mép trên khung = mép trên ô, panel lật lên sát trên ô (đo, ca d4).
- Luôn được dựng, không bao giờ `display: none`.

Còn lại một ca (có từ trước BUG-039, không do bản sửa này): nhãn nổi kiểu
`outlined` nổi VẮT NGANG viền trên (`top: -10px`, nằm ngoài cả khung ngoài lẫn
host), nên panel lật lên vẫn đè 4–6px phía trên của nhãn (ca d3). Muốn tránh
thì `topEdgeEl` phải là chính thẻ `<label>` nổi của `ol-field-frame` ở kiểu này
— chưa làm.

---

## 5. Kiểm tra

- Spec mới, mỗi component một file, giả `getBoundingClientRect` cho host và ô
  rồi đọc `top`/`left`/`width` Floating UI ghi vào panel: host cao hơn ô (hàng
  flex), `labelPosition="left"`, có `helperText`, `floatingLabel` filled; thêm
  ca addon trái cho timepicker.
  - `projects/olkit/select/src/select-overlay-anchor.spec.ts`
  - `projects/olkit/forms-autocomplete/src/autocomplete-overlay-anchor.spec.ts`
  - `projects/olkit/forms-timepicker/src/timepicker-overlay-anchor.spec.ts`
- Đối chứng: chạy các spec này trên mã trước khi sửa — 13/13 đỏ; sau khi sửa
  13/13 xanh.
- Spec cũ của `select/`, `forms-autocomplete/`, `forms-timepicker/`,
  `forms-shared/` vẫn xanh.
- Lật lên trên nhãn: mỗi file spec trên thêm nhóm "hết chỗ phía dưới: lật lên
  trên nhãn" (giả `offsetHeight` panel 200px — jsdom cho 0 thì không bao giờ
  lật): nhãn `top` → đáy panel = mép trên nhãn − `offset`; nhãn nổi `filled` →
  trên hàng nhãn; đủ chỗ dưới → không đổi; select/autocomplete thêm
  `labelPosition="left"`. Đối chứng bỏ `topEdgeEl`: 5 ca đỏ (ca nhãn nổi của
  timepicker vẫn xanh vì cụm ô của nó đã gồm hàng nhãn). Spec của tuỳ chọn ở
  `projects/olkit/core/src/services/overlay-position.spec.ts`.
- Đo trên Chrome thật: mục 2, 21 ca, 18 đạt; 3 ca không đạt đều là nhãn nổi
  `outlined` lật lên (mục 4 — "Lật lên trên").

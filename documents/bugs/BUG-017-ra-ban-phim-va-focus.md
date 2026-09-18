# BUG-017 — Rà bàn phím · focus · disabled: 0 lỗi, 8 sai dương đã loại

Trạng thái: **KHÔNG CÓ LỖI** — tài liệu ghi kết quả rà, để lượt sau khỏi quét lại.
Ngày ghi: 2026-09-17 · Đo ở cổng **4311**, viewport 1280×900, theme mặc định.

Rà vùng **bàn phím và focus** — hướng chưa ai kiểm trong BUG-012…016.

| hướng kiểm                | phạm vi                       | kết quả                                 |
| ------------------------- | ----------------------------- | --------------------------------------- |
| vòng focus nhìn thấy được | **921 điều khiển / 10 trang** | ✅ **0 lỗi**                            |
| bẫy focus trong modal     | Tab thật ×6                   | ✅ giữ đúng                             |
| Escape đóng + trả focus   | modal, drawer                 | ✅ trả về đúng nút mở                   |
| ARIA lớp phủ              | modal, drawer, popover        | ✅ đủ và đúng vai                       |
| trạng thái disabled       | 10 trang nhiều form           | ✅ **0 lỗi** — 6 báo động đều sai dương |

**Không có việc phải sửa.** Giá trị của tài liệu này nằm ở §3 và §4 — **tám**
phép đo sai đã loại trừ, để lượt sau không kết luận nhầm.

---

## 1. Vòng focus — 921/921 điều khiển đạt

Đo trên 10 trang nhiều tương tác nhất:

| trang                                   | điều khiển đo             | không có dấu focus |
| --------------------------------------- | ------------------------- | ------------------ |
| buttons · forms · dropdown · pagination | 150 mỗi (giới hạn script) | **0**              |
| tabs                                    | 103                       | **0**              |
| tree                                    | 79                        | **0**              |
| table · list-group                      | 63 mỗi                    | **0**              |
| modal                                   | 59                        | **0**              |
| accordion                               | 54                        | **0**              |

Tiêu chí: sau khi `.focus()`, ít nhất một trong bốn thuộc tính phải đổi —
`boxShadow`, `outline`, `borderColor`, `backgroundColor`.

Mẫu `ol-button` khi focus:

```
--tw-ring-shadow : 0 0 0 calc(2px + 0px) #d2dcfa
boxShadow        : … rgb(210, 220, 250) 0px 0px 0px 2px …
```

`#d2dcfa` đúng token `brand-subtle` = `--color-focus-ring`.

---

## 2. Lớp phủ — bẫy focus, Escape, ARIA đều đúng

### Modal

| kiểm                        | kết quả                  |
| --------------------------- | ------------------------ |
| `role` / `aria-modal`       | `dialog` / `true` ✅     |
| focus khi mở                | vào **trong** modal ✅   |
| Tab thật ×6 từ phần tử cuối | **vẫn trong modal** ✅   |
| Escape                      | đóng ✅                  |
| focus sau khi đóng          | về **đúng nút đã mở** ✅ |

### Drawer

| kiểm                  | kết quả                        |
| --------------------- | ------------------------------ |
| `role` / `aria-modal` | `dialog` / `true` ✅           |
| focus khi mở          | vào nút "Đóng" trong drawer ✅ |
| Escape + trả focus    | về nút "Mở ngăn kéo" ✅        |

### Popover — không có `aria-modal`, và đó là ĐÚNG

| thuộc tính           | giá trị                                                |
| -------------------- | ------------------------------------------------------ |
| nút kích hoạt        | `aria-expanded`, `aria-haspopup="dialog"` ✅           |
| khung nổi            | `role="dialog"`, `aria-label` ✅                       |
| `aria-modal`         | **không có** — đúng, popover không chặn nền            |
| điều khiển bên trong | 0 (chỉ có chữ)                                         |
| focus khi mở         | **giữ ở nút kích hoạt** — hợp lý cho popover thông tin |

Popover không bẫy focus là **đúng chuẩn**: nó là lớp phủ không chặn
(non-modal), người dùng phải tab ra ngoài được.

---

## 3. 🚨 Năm phép đo SAI đã loại trừ — đọc trước khi rà lại

Vùng này rất dễ báo oan. Năm lần tôi suýt ghi lỗi giả:

### 3.1 "100% điều khiển không có dấu focus" — thiếu `blur()`

Phép đo đầu báo **921/921 điều khiển hỏng**, kể cả `ol-button` vốn đúng.

Nguyên nhân: vòng lặp `for` đọc `getComputedStyle` "trước khi focus", nhưng
phần tử **trước đó trong vòng lặp vẫn đang giữ focus**, nên trạng thái "trước"
đã nhiễm. Từ lần thứ hai trở đi, "trước" và "sau" giống hệt nhau.

**Cách đúng:** `blur()` phần tử đang focus **trước mỗi lần đo**:

```js
if (document.activeElement && document.activeElement !== document.body)
  document.activeElement.blur();
const truoc = getComputedStyle(el).boxShadow;
el.focus();
const sau = getComputedStyle(el).boxShadow;
```

Sau khi sửa: **0/921 lỗi**.

### 3.2 "boxShadow không đổi khi focus" — cắt chuỗi quá ngắn

Đo một nút riêng lẻ, `boxShadow.slice(0,50)` cho hai chuỗi giống nhau → tưởng
vòng focus không vẽ. Chuỗi thật dài **181 ký tự**, vòng focus nằm ở **vị trí
thứ 4**:

```
rgba(0,0,0,0) 0px…, rgba(0,0,0,0) 0px…, rgba(0,0,0,0) 0px…,
rgb(210, 220, 250) 0px 0px 0px 2px,          ← vòng focus ở đây
rgba(30,41,57,0.02) 0px 1px 0.5px 0.05px
```

**Đừng cắt `boxShadow`** — so chuỗi đầy đủ, hoặc đọc `--tw-ring-shadow`.

### 3.3 "124 điều khiển ngoài modal vẫn tab tới được" — đếm danh sách tĩnh

`querySelectorAll` ngoài modal trả 124 phần tử `tabIndex >= 0`, `main` không có
`inert` cũng không `aria-hidden` → tưởng bẫy focus hỏng.

Nhưng bấm **Tab thật 6 lần**: focus **vẫn trong modal**. Bẫy focus chặn bằng
`keydown` listener, không cần `inert`.

**Danh sách phần tử focus được ≠ phần tử tab tới được.** Phải bấm phím thật.

### 3.4 "Escape không trả focus về nút mở" — click bằng script

Mở modal bằng `moNut.click()` rồi Escape → focus về `body`, tưởng lỗi.

Nhưng `focus-trap.service.ts:36` lưu `document.activeElement` **tại thời điểm
mở**. Click bằng script không focus nút, nên nó lưu `body` — và trả về `body`
đúng như đã lưu.

**Cách đúng:** `moNut.focus()` **rồi mới** `moNut.click()`, giống người dùng
bàn phím thật. Đo lại: focus về đúng `"Mở Modal Điều khoản"`.

### 3.5 Selector bắt nhầm lớp phủ nền

Quét drawer bằng `ol-drawer [class*=fixed]` bắt trúng **lớp phủ nền** (backdrop)
thay vì panel → báo `role=null`, `aria-modal=null`, focus không vào trong.

Dùng `[role=dialog]` thì ra đúng: `dialog` / `true` / focus vào trong.

---

## 4. Trạng thái disabled — cũng sạch, thêm ba bẫy đo

Rà tiếp: phần tử **trông như bị khoá** (mờ / con trỏ cấm) nhưng vẫn tương tác
được, và ngược lại. Mười trang nhiều form nhất.

Script ban đầu báo lỗi ở 6 trang. Kiểm từng cái: **cả 6 đều là sai dương.**

| "lỗi" báo về                                      | kiểm thật                                                         | kết luận                        |
| ------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------- |
| `/buttons` 35 nút "khoá mà tab được"              | `tabIndex = 0` nhưng `focus()` **không ăn**                       | ✅ trình duyệt đã loại khỏi Tab |
| `/datepicker` 35 nút `ol-day-view` mờ             | ngày **tháng kề** (30, 31, 1, 2), `cursor: pointer`, bấm được     | ✅ đúng hành vi lịch            |
| `/pagination` 30 nút                              | class `disabled:opacity-40` nhưng `opacity: 1`, `disabled: false` | ✅ class biến thể chưa áp       |
| `/forms` 13 chỗ `ol-input-counter`/`ol-otp-input` | đo computed: **0 chỗ** mờ thật                                    | ✅                              |

### Ba bẫy của phép đo disabled

| bẫy                                      | vì sao sai                                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **`tabIndex` không phản ánh `disabled`** | nút `disabled` vẫn báo `tabIndex = 0`, nhưng trình duyệt loại khỏi Tab. Phải thử `focus()` rồi so `document.activeElement`  |
| **Bắt theo tên class `disabled:*`**      | Tailwind giữ class biến thể trên phần tử **mọi lúc**; nó chỉ áp khi element thật sự `disabled`. Phải đọc `getComputedStyle` |
| **Mờ ≠ khoá**                            | lịch làm mờ ngày tháng kề để phân biệt, nhưng vẫn cho bấm. `opacity < 1` không suy ra disabled                              |

Tiêu chí dùng được: đọc **`element.disabled`** hoặc `aria-disabled`, rồi đối
chiếu với `getComputedStyle().cursor` và kết quả `focus()` thật.

---

## 5. Ghi chú cho guard tương lai

Nếu làm guard trợ năng chạy trình duyệt (BUG-013 §5 mục 8), phải có:

1. **`blur()` trước mỗi phép đo focus** (§3.1) — thiếu là báo 100% hỏng.
2. **So chuỗi `boxShadow` đầy đủ**, không cắt (§3.2).
3. **Bấm phím thật** để kiểm bẫy focus, không đếm `querySelectorAll` (§3.3).
4. **`focus()` trước `click()`** khi mở lớp phủ (§3.4).
5. Selector lớp phủ dùng **`[role=dialog]`**, không dùng class (§3.5).
6. Đối chứng dương: in **tổng số điều khiển đo được**; ra 0 nghĩa là selector
   hỏng, không phải "trang sạch".

Gộp chung phiên trình duyệt với guard responsive (BUG-012 plan D1), guard tương
phản hai chế độ (BUG-016 §7) và guard class chết (BUG-013 §5 mục 7) — cả bốn
cùng cần một lần mở trang.

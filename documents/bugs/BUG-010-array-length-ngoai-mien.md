# BUG-010 — `Array(n)` từ input ngoài miền: ném runtime, hỏng vĩnh viễn, hoặc treo trang

Trạng thái: **ĐÃ SỬA** 2026-09-15
Đo ở cổng **4311**, 1440×900, theme mặc định, chế độ sáng.
Tìm ra khi quét **giá trị biên** của control số trong playground — hướng chưa
ai đo: các lượt trước chỉ đổi `select`, không thử số âm / số lẻ / số rất lớn.

---

## 1. Hiện tượng

Đặt `max = -1` trong playground `/rating`:

```
ERROR Invalid array length
```

Và điều tệ hơn: **component hỏng vĩnh viễn**. Đặt lại `max = 3` (hợp lệ) vẫn
ném, bề rộng kẹt ở 29px thay vì 85px — Angular ngừng cập nhật `computed()` sau
khi nó ném, nên không có đường quay lại ngoài tải lại trang.

## 2. Nguyên nhân — ba cách dựng mảng, ba mức nguy hiểm

Đo trực tiếp trong trình duyệt:

| cách dựng                | `-1`         | `1.5`   | `999999`      | `undefined` / `"abc"`      |
| ------------------------ | ------------ | ------- | ------------- | -------------------------- |
| `Array(n)`               | **NÉM**      | **NÉM** | triệu phần tử | `[0]` — **một phần tử ma** |
| `[].constructor(n)`      | **NÉM**      | **NÉM** | triệu phần tử | —                          |
| `Array.from({length:n})` | `[]` an toàn | `[0]`   | triệu phần tử | `[]` an toàn               |

`Array.from` không bao giờ ném — đó là lý do `ol-otp-input` chưa từng nổ dù
cùng lớp lỗi. Nhưng **cả ba** đều treo trang với số rất lớn.

`undefined` lọt vào được vì binding `[max]="undefined"` **đè mất giá trị mặc
định** của `input()` — Angular chỉ dùng default khi input KHÔNG được bind. Đây
chính là BUG-009, nay lộ ra hậu quả thứ hai.

## 3. Bốn component dính

| component       | chỗ hỏng                                                                 | biểu hiện                                                         |
| --------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `ol-rating`     | `Array(this.max())`                                                      | **NÉM** + hỏng vĩnh viễn                                          |
| `ol-carousel`   | `[].constructor(slideCount())` trong template                            | **NÉM**                                                           |
| `ol-pagination` | `[].constructor(calculatedTotalPages())` + `Array.from({length: total})` | **NÉM** khi `total="abc"`/`undefined` → `Math.ceil(NaN/10) = NaN` |
| `ol-otp-input`  | `Array.from({length: this.length()})`                                    | không ném, nhưng treo với số lớn                                  |

## 4. Cách sửa

Làm sạch **tại nguồn** — một `computed()` riêng, không rải `Math.max` khắp nơi:

```ts
private readonly maxSach = computed(() => {
  const n = Math.floor(Number(this.max()));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, 50);          // trần
});
```

Và **bỏ dựng mảng trong template**: `[].constructor(x)` ném ở chỗ không có
stack trace rõ ràng. Chuyển sang `computed()` đặt tên (`indicatorList`,
`pageList`).

Trần theo ngữ cảnh: rating **50** sao · carousel **200** slide · pagination
**5000** trang · otp **24** ô.

## 5. Kiểm chứng — đo thật

`/rating`, đổi `max` theo thứ tự **cố ý** để kiểm cả khả năng hồi phục:

| max    | trước sửa         | sau sửa                    |
| ------ | ----------------- | -------------------------- |
| 5      | 125px             | 125px                      |
| −1     | **NÉM**, kẹt 29px | 29px, không lỗi            |
| 0      | **NÉM**           | 29px                       |
| 1.5    | **NÉM**           | 45px (1 sao)               |
| 3      | **NÉM** (đã hỏng) | 85px                       |
| 999999 | —                 | **1025px** (chặn ở 50 sao) |
| 5      | vẫn hỏng          | **125px — hồi phục**       |

`/carousel`, đổi `slideCount`: `-1` → 0 chỉ báo · `1.5` → 1 · `999999` → **200**
(đúng trần) · `3` → 3 hồi phục. **0 lỗi** ở mọi giá trị.

## 6. Một phép thử của tôi đã làm treo máy

Khi tiêm bản lỗi trở lại để chứng minh spec bắt được, `Array(this.max())` gặp
mục test `max = 999999` và **thật sự treo vitest** — phải `TaskStop` và
`pkill`. Đó là bằng chứng sống cho mục "treo trang" ở trên, và là lý do phép
thử phá cần chạy trên giá trị nhỏ, hoặc mô phỏng bằng node thay vì qua vitest.

## 7. Guard

Chưa viết guard riêng. `check:input-undefined` đã gác lớp lỗi anh em (gọi hàm
chuỗi trên input không chặn `undefined`); lớp này khác ở chỗ nó là **số**, và
quét tĩnh khó phân biệt `Array(n)` an toàn với `Array(input())`. Nếu tái diễn
thì thêm nhánh vào `check:input-undefined`: tìm `Array(`, `[].constructor(`,
`Array.from({length:` có tham số truy ngược về một `input()`.

---

# Phần 2 — Bí danh công khai mà vô dụng (cùng lượt, 2026-09-15)

Tìm khi rà `model()` sau khi sửa phần 1: lib có **54 `model()`**, trong đó vài
cái là _bí danh tương thích ngược_. Hai cái **chưa bao giờ chạy**.

## `ol-pagination` — `currentPage`

```ts
readonly pageIndex   = model<number>(1);
readonly currentPage = model<number>(1);   // compatibility alias

effectivePageIndex = computed(() => this.pageIndex() || this.currentPage() || 1);
```

`pageIndex` mặc định là **1** — giá trị thật, không phải 0 — nên vế trái LUÔN
đúng. `currentPage` chỉ có tác dụng khi `pageIndex` bằng 0, tức không bao giờ.

Đo `/pagination`: đặt `[currentPage]="5"` mà trang vẫn ở 1.

## `ol-tabs` — `activeTab`

```ts
readonly selectedIndex = model<number>(0);
readonly activeTab     = model<number | string>(0);   // compatibility alias

currentIndex = computed(() => {
  const sel = this.selectedIndex();
  if (typeof sel === 'number') return sel;      // LUÔN đúng
  …
});
```

Tệ hơn: ngoài việc alias không ăn, **đường chọn theo ID** (`activeTab =
'tab-c'`) — tính năng RIÊNG của bí danh này, không có ở `selectedIndex` — chưa
bao giờ chạy.

## Cách sửa — so với MẶC ĐỊNH, không ưu tiên cứng

```ts
if (idx !== null && idx !== 1) return idx; // khác mặc định = ý người dùng
if (cur !== null && cur !== 1) return cur;
return idx ?? cur ?? 1;
```

`goToPage`/`selectTab` đặt **cả hai** nên sau lần bấm đầu chúng luôn bằng
nhau — không có xung đột.

## Docs cũng góp một nửa

`/pagination` bind `[currentPage]` từ playground **và** `[(pageIndex)]="pgPage"`
cùng lúc — hai model khác nhau cho một khái niệm. Đã bỏ `[(pageIndex)]`, để
playground làm chủ; `pgPage` không còn ai dùng nên bỏ luôn.

## Đo lại

|                       | trước           | sau                                   |
| --------------------- | --------------- | ------------------------------------- |
| `[currentPage]="5"`   | nút kẹt ở **1** | nút nhảy sang **5**                   |
| `[currentPage]="2"`   | vẫn **1**       | **2**                                 |
| `activeTab = 2`       | tab **0**       | tab **2**                             |
| `activeTab = 'tab-c'` | tab **0**       | tab **2** (chọn theo ID chạy lần đầu) |

Spec mới 8 mục; tiêm bản cũ ở `tabs` → 1 đỏ.

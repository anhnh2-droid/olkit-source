# BUG-021 — `ol-select` tô sẵn option đầu khi chưa chọn gì · Enter ngay là chọn nhầm

Trạng thái: **CHƯA SỬA** — tài liệu nghiên cứu.
Ngày ghi: 2026-09-21 · Đo ở cổng **4201**, viewport 1280×900, theme mặc định.
Nguồn: người dùng chụp modal "Đăng ký môn học" trên `/select` — ô select chưa
chọn gì nhưng mở ra thì dòng "Toán" đã bị bôi đen.

|             |                                                                 |
| ----------- | --------------------------------------------------------------- |
| hiện tượng  | mở dropdown khi **chưa chọn gì** → option đầu có nền xám đặc    |
| hệ quả nặng | bấm **Enter ngay** (chưa điều hướng) → **chọn nhầm option đầu** |
| phạm vi     | **8/8 ô chưa chọn** đã thử — cả `multiple` lẫn đơn chọn         |

---

## 1. Đo

### Trạng thái option khi vừa mở, chưa chọn gì

Modal "Đăng ký môn học" trên `/select`, ô nhãn `"Chọn môn..."`:

| option          | `aria-selected` | nền                    | class                                   |
| --------------- | --------------- | ---------------------- | --------------------------------------- |
| **0 — "Toán"**  | **`false`**     | **`rgb(243,244,246)`** | **`bg-neutral-tertiary-medium`** (tĩnh) |
| 1 — "Ngữ văn"   | `false`         | `rgba(0,0,0,0)`        | `hover:bg-neutral-tertiary-medium`      |
| 2 — "Tiếng Anh" | `false`         | `rgba(0,0,0,0)`        | `hover:…`                               |
| 3 — "Vật lí"    | `false`         | `rgba(0,0,0,0)`        | `hover:…`                               |
| 4 — "Hoá học"   | `false`         | `rgba(0,0,0,0)`        | `hover:…`                               |

`aria-activedescendant` trỏ `…-listbox-option-0`.

**Mâu thuẫn:** `aria-selected="false"` (chưa chọn) nhưng nền vẽ như đã chọn.
Người dùng nhìn thấy "đã chọn Toán", trình đọc màn hình nghe "chưa chọn gì".

### Không phân biệt chế độ — 8/8 ô đều dính

Mở lần lượt mọi `ol-select` chưa chọn trên `/select` (32 component, 15 chưa chọn):

| #      | nhãn                | `multiple` | số option | option[0] có nền |
| ------ | ------------------- | ---------- | --------- | ---------------- |
| 0      | `Chọn...`           | false      | 5         | ✅               |
| 3      | `Chọn môn...`       | false      | 8         | ✅               |
| 9      | `Chọn môn...`       | false      | 8         | ✅               |
| 14     | `Chọn môn...`       | false      | 4         | ✅               |
| 15     | `Chọn môn...`       | false      | 4         | ✅               |
| **21** | `Chọn, bỏ chọn, g…` | **true**   | 5         | ✅               |
| 23     | `Chọn…`             | false      | 5         | ✅               |
| 24     | `Chọn…`             | false      | 5         | ✅               |

Trả lời câu hỏi _"multiple vs single có lỗi không"_: **cả hai đều lỗi như
nhau**, không phải vấn đề riêng của chế độ nào.

### 🔴 Hệ quả nặng — Enter ngay là chọn nhầm

Mở ô `"Chọn..."` rồi bắn `Enter` **ngay lập tức**, không điều hướng:

|                               | trước     | sau Enter                  |
| ----------------------------- | --------- | -------------------------- |
| nhãn ô                        | `Chọn...` | `` (rỗng — ô tìm kiếm che) |
| option `aria-selected="true"` | 0 cái     | **1 cái: "Toán"**          |
| panel                         | đóng      | vẫn mở                     |

**Đã chọn "Toán" mà người dùng không hề chỉ định.** Với bàn phím, mở select rồi
gõ Enter là thao tác rất thường gặp.

---

## 2. Nguyên nhân — đúng một dòng

[`select.component.ts:637-644`](../../projects/olkit/src/lib/forms/select/select.component.ts#L637):

```ts
private chiSoMucDangChon(): number {
  const ds = this.selectableItems();
  if (!ds.length) return -1;
  const daChon = this.selectedValues();
  if (!daChon.length) return 0;        // ← CHƯA CHỌN GÌ mà vẫn trả 0
  const i = ds.findIndex(…);
  return i >= 0 ? i : 0;
}
```

Hàm này được gọi khi mở panel
([dòng 707](../../projects/olkit/src/lib/forms/select/select.component.ts#L707)):

```ts
this.activeIndex.set(this.chiSoMucDangChon());
```

Và `activeIndex` điều khiển nền
([select.component.html:391](../../projects/olkit/src/lib/forms/select/select.component.html#L391)):

```html
[class.bg-neutral-tertiary-medium]="activeIndex() === row.chiSo && !row.item?.disabled"
```

`activeIndex` khởi tạo `-1` (không tô), `dong()` cũng đặt lại `-1` — **chỉ lúc
mở mới thành 0**.

### Lỗi này sinh ra từ một bản sửa trước đó

Chú thích ngay trên dòng 707 ghi:

> _"Bản cũ luôn đặt `0`, nên đang chọn 'Hoá học' mà mở ra lại thấy 'Toán học'
> tô sáng — người dùng tưởng mình đang ở mục đó, **bấm Enter là chọn nhầm**.
> […] Đa chọn thì nhảy tới mục chọn ĐẦU TIÊN; **chưa chọn gì thì về mục đầu**."_

Bản sửa đó chữa đúng ca **đã có giá trị**, nhưng câu cuối giữ nguyên hành vi cũ
cho ca **chưa chọn** — mà đó chính là ca người dùng đang gặp, và hậu quả
("bấm Enter là chọn nhầm") **y hệt điều chú thích cảnh báo**.

---

## 3. Cách sửa

Đổi dòng 641 để chưa chọn thì **không có mục hoạt động**:

```ts
if (!daChon.length) return -1; // thay vì 0
```

`-1` là giá trị `activeIndex` vốn dùng cho "không tô gì" (khởi tạo và sau
`dong()`), nên nhất quán với phần còn lại.

### Kiểm kèm — ba chỗ phụ thuộc `activeIndex`

1. **Cuộn tới mục** ([dòng 722-723](../../projects/olkit/src/lib/forms/select/select.component.ts#L722)):
   `if (i >= 0) setTimeout(() => this.cuonToiMuc(i))` — **đã chặn `-1`**, không
   cần sửa.
2. **Phím ↓/↑** — phải bảo đảm từ `-1` nhấn ↓ nhảy tới mục **0**, không phải
   mục 1. Kiểm `xuong()`/`len()`.
3. **Enter khi `activeIndex === -1`** — phải **không làm gì** (hoặc đóng panel),
   không được chọn mục nào.

Điểm (2) và (3) là phần dễ sót nhất: sửa một dòng nhưng đổi hành vi bàn phím.

### Không đụng ca đã có giá trị

Ca "đang chọn Hoá học, mở lại thì Hoá học được tô" **phải giữ nguyên** — đó là
bản sửa đúng trước đó. Chỉ đổi nhánh `!daChon.length`.

---

## 4. Nghiệm thu

```js
console.log(location.port, location.pathname);
const s = [...document.querySelectorAll('ol-select')].find((x) => {
  const o = x.querySelector('[role=combobox],button');
  return o && /^Chọn/.test((o.textContent || '').trim());
});
const o = s.querySelector('[role=combobox],button');
o.focus();
o.click();
await new Promise((r) => setTimeout(r, 800));
const lb = document.querySelector('[role=listbox]');
const ops = [...lb.querySelectorAll('[role=option]')];
const toNen = ops.filter((x) => getComputedStyle(x).backgroundColor !== 'rgba(0, 0, 0, 0)');
console.log('option:', ops.length, '| bị tô nền:', toNen.length);
// đối chứng dương: ops.length phải > 0 — ra 0 nghĩa là selector hỏng
// PHẢI: toNen.length = 0 khi chưa chọn gì

// và Enter ngay KHÔNG được chọn gì
document.activeElement.dispatchEvent(
  new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
);
await new Promise((r) => setTimeout(r, 400));
console.log(
  'sau Enter, số option selected:',
  [...document.querySelectorAll('[role=option][aria-selected=true]')].length,
); // PHẢI = 0
```

Đo thêm ca **đã có giá trị** làm đối chứng: mở ô đang chọn "Hoá học" thì
**phải** có đúng 1 option được tô, và đó là "Hoá học".

---

## 5. Đã rà chỗ khác — chỉ `ol-select` dính

| component         | `activeIndex.set(0)` ở đâu                           | đánh giá   |
| ----------------- | ---------------------------------------------------- | ---------- |
| **`ol-select`**   | **khi MỞ panel** (qua `chiSoMucDangChon()`)          | 🔴 **lỗi** |
| `ol-autocomplete` | chỉ trong `onSearchChange()` — **khi người dùng gõ** | ✅ đúng    |
| `ol-timepicker`   | không có `activeIndex`                               | —          |
| `ol-dropdown`     | không có `activeIndex`                               | —          |

### `ol-autocomplete` là ĐỐI CHỨNG DƯƠNG cho hành vi mong muốn

Mở autocomplete bằng focus, **chưa gõ gì**:

```
số option    : 4
số bị tô nền : 0        ← đúng
option đầu   : "Toán", nền rgba(0,0,0,0)
```

Tô kết quả đầu **sau khi gõ** là hợp lý (người dùng đã thu hẹp danh sách, Enter
để chọn nhanh). Tô **ngay khi mở mà chưa thao tác gì** thì không.

Đây cũng là cách sửa nên theo: `ol-select` chỉ đặt `activeIndex = 0` khi người
dùng **gõ tìm kiếm** (`onSearchInput` — đã làm đúng ở
[dòng 737](../../projects/olkit/src/lib/forms/select/select.component.ts#L737)),
còn lúc **mở** thì `-1`.

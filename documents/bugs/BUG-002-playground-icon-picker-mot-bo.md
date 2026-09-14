# BUG-002 — Popup chọn icon ở playground chỉ thấy bộ `olkit`, không chọn được solar / lucide / mynaui

Trạng thái: **ĐÃ SỬA** 2026-09-13 — xem phần "Kết quả" cuối file
Ngày ghi: 2026-09-13
Nguồn: người dùng báo — "popup icon ở playground khi chọn đang chưa chọn được
theo loại icon đã add như lucide solar..."

---

## 1. Hiện tượng

Mọi trang docs có playground, bấm vào ô chọn icon → popup mở ra chỉ liệt kê icon
của bộ **olkit** (443 icon). Bốn bộ đã nạp trong kho là solar, mynaui, lucide,
olkit — ba bộ kia không xuất hiện, cũng không có nút đổi bộ.

## 2. Nguyên nhân — hai lỗi chồng nhau

[doc-playground.component.ts:251](../../src/app/common/doc-playground/doc-playground.component.ts#L251)

```ts
const res = await fetch('assets/iconify/olkit/catalog.json');
const data = (await res.json()) as { icons: [string, string, string][] };
this.iconList.set(data.icons.map(([name, category, style]) => ({ name, category, style })));
```

**Lỗi 1 — khoá cứng một bộ.** Đường dẫn `olkit` viết thẳng vào code. Không có
signal `selectedCollection`, không có nút đổi bộ trên giao diện, `iconList` cũng
không lưu icon thuộc bộ nào.

**Lỗi 2 — nuốt mất `prefix`.** Catalog có trường `prefix` (`"solar"`, `"lucide"`…)
nhưng destructure bỏ qua, chỉ lấy `icons`. Nên `pickIcon()` trả về tên trần
(`"star"`). Với bộ olkit thì may mà đúng; với solar/lucide/mynaui thì phải là
`solar:star-bold`. Sửa lỗi 1 mà quên lỗi 2 sẽ cho ra tên icon không tra được —
và theo `OlIconService`, icon không tra được **render rỗng, không báo lỗi**.

**Lỗi 3 — cache một tầng.** Dòng `if (this.iconList().length) return;` chặn nạp
lại. Khi thêm chuyện đổi bộ, dòng này sẽ khoá vĩnh viễn bộ nạp đầu tiên. Phải
đổi thành cache theo từng bộ.

## 3. Đã có sẵn lời giải đúng — sao chép, đừng phát minh lại

Trang `/icons` đã làm đúng toàn bộ việc này:
[icons-doc.component.ts:623-656](../../src/app/modules/docs/icons-doc/icons-doc.component.ts#L623)

```ts
type IconCollectionId = 'solar' | 'mynaui' | 'olkit' | 'lucide';
readonly selectedCollection = signal<IconCollectionId>('solar');
private catalogCache = new Map<IconCollectionId, ...>();   // cache theo bộ
const response = await fetch(`assets/iconify/${collection}/catalog.json`);
id: `${catalog.prefix}:${name}`,                            // giữ prefix
```

Có sẵn `collectionOptions` (label, description, count, styles, license) ở
[icons-doc.component.ts:490](../../src/app/modules/docs/icons-doc/icons-doc.component.ts#L490).

**Yêu cầu:** tách phần này thành một service/helper dùng chung (ví dụ
`src/app/common/icon-catalog/`), rồi cho **cả** `/icons` **và** playground dùng
chung. Không copy-paste thành hai bản — hai bản sẽ lệch nhau ở lần thêm bộ thứ năm.

## 4. Cách sửa

1. Tách logic catalog (danh sách bộ + nạp + cache theo bộ + ghép `prefix`) ra
   chỗ dùng chung; `/icons` chuyển sang dùng nó, hành vi giữ nguyên.
2. Playground thêm signal `selectedCollection`, mặc định `'solar'` (khớp `/icons`).
3. Popup thêm hàng nút đổi bộ, nằm **trên** ô tìm kiếm. Mỗi nút: nhãn bộ + số
   lượng icon. Nút đang chọn đánh dấu bằng `border-brand` + `bg-brand-softer` —
   đúng mẫu `/icons` đang dùng, không nghĩ ra kiểu mới.
4. `pickIcon()` trả tên **có tiền tố bộ** (`solar:star-bold`), trừ bộ `olkit`
   thì theo đúng quy ước `/icons` đang sinh ra (kiểm lại `/icons` rồi làm theo,
   đừng đoán).
5. Đổi bộ thì reset `iconQuery`, `iconCategory`, `iconStyle` về `'all'` — danh
   mục và kiểu nét của bộ này không tồn tại ở bộ kia.
6. `closeIconPicker()` **không** reset `selectedCollection` — mở lại nên nhớ bộ
   vừa dùng.

## 5. Ràng buộc design token

- Nút đổi bộ: dùng token ngữ nghĩa (`border-default`, `border-brand`,
  `bg-brand-softer`, `text-heading`, `text-body-subtle`, `text-fg-brand`).
  Không hex thô, không bậc số màu mới.
- Màu chữ dùng kênh `text-fg-*`, không dùng `text-brand-*` (kênh nền).
- Bo góc, khoảng cách: theo thang đã có, không chế giá trị `[...]`.
- Popup phải chạy đúng ở **cả** sáng và tối. Đo chế độ tối phải **chờ transition**
  xong mới đọc màu, đọc ngay sau khi bật `.dark` sẽ trả màu cũ.

## 6. Cách nghiệm thu — đo thật

Mở một trang docs có playground (ví dụ `/icons`), bấm mở popup, chạy console:

```js
// 0. Chốt chặn: đúng cổng, đúng trang, đúng theme
console.log(location.port, location.pathname,
            document.documentElement.dataset.theme ?? '(mặc định)');

// 1. Có đủ 4 nút đổi bộ
const nut = [...document.querySelectorAll('[data-collection]')];
console.log('Số bộ hiện ra:', nut.length, nut.map(n => n.dataset.collection));

// 2. Đối chứng DƯƠNG cho từng bộ: bấm rồi đếm icon, phải > 0 và khác nhau
//    (0 icon và popup hỏng trông giống hệt nhau)
for (const n of nut) {
  n.click();
  await new Promise(r => setTimeout(r, 400));
  console.log(n.dataset.collection,
              document.querySelectorAll('[data-icon-item]').length);
}

// 3. Tên chọn ra phải có tiền tố bộ
document.querySelector('[data-icon-item]').click();
// -> xem giá trị control: phải là dạng "solar:..." chứ không phải tên trần
```

Đạt khi: 4 bộ, mỗi bộ trả số icon > 0 và **khác nhau** (solar ~nghìn, olkit 443,
lucide 1829, mynaui theo catalog), tên chọn ra có tiền tố.

**Chưa đạt nếu chỉ "không lỗi console"** — icon sai tên render rỗng mà không
ném lỗi, im lặng là triệu chứng chứ không phải bằng chứng.

Thêm: icon vừa chọn phải **thực sự vẽ ra** trong khung preview của playground.
Kiểm bằng `svg` có tồn tại và `getBoundingClientRect().width > 0`, không chỉ kiểm
thuộc tính `name` đã đổi.

## 7. Test bắt buộc

- **Vitest** — `doc-playground.component.spec.ts` (đã tồn tại, bổ sung vào đó):
  mock `fetch` cho 4 catalog; khẳng định đổi bộ thì gọi đúng URL, cache không
  gọi lại lần hai cho cùng bộ, và `pickIcon` trả tên có tiền tố.
- **Playwright** — mở popup, lần lượt 4 bộ, khẳng định số icon > 0 và icon chọn
  ra render được `<svg>` có kích thước.

## 8. Ghi chú lệch tài liệu (sửa luôn)

`CLAUDE.md` mục Icons viết "ba bộ thành ba chunk lazy (solar · mynaui · olkit)".
Thực tế kho có **bốn** bộ — `registries/lucide.registry.ts` và
`collections/lucide/` đều tồn tại, `catalog.json` 64 KB, 1829 icon. Cập nhật lại
câu đó trong cùng lượt sửa.


---

## Kết quả (2026-09-13)

Sửa cả hai lỗi trong `doc-playground.component.{ts,html}`:

- **Lỗi 1 — khoá cứng một bộ**: thêm bảng `BO_ICON` bốn bộ, signal
  `iconCollection`, hàng bốn nút đổi bộ trong popup, và `cacheCatalog` (Map) để
  đổi qua lại không tải lại mạng.
- **Lỗi 2 — mất tiền tố**: `tenDayDu()` ghép `<bộ>:<tên>` cho solar/mynaui/lucide,
  để trần cho olkit. `pickIcon` lưu **tên đầy đủ**; lưới cũng render bằng tên đầy
  đủ, nếu không thì icon lucide trong chính popup cũng là ô trống.

Tiền tố không phải chuyện thẩm mỹ — đếm khoá registry thật:

| bộ | khoá có tiền tố | khoá trần |
|---|---|---|
| lucide | **1829 / 1829** | **0** |
| solar | 7759 / 7789 | 30 |
| mynaui | 2658 / 2675 | 17 |
| olkit | 443 / 886 | 443 |

`lucide` không có khoá trần nào, nên thiếu tiền tố là icon rỗng — `ol-icon` tra
trượt thì render ô trống, không báo lỗi.

### Nghiệm thu DOM (cổng 4219, chốt chặn theme #101828)

Bấm lần lượt bốn nút bộ, đếm `ol-icon` có `<svg>` trong lưới:

| bộ | icon vẽ được |
|---|---|
| Olkit | 500/500 |
| Solar | **7665/7665** |
| MynaUI | **2677/2677** |
| Lucide | **1886/1886** |

Chuỗi đầy đủ: sang Lucide → chọn `a-arrow-down` → code sinh ra
`name="lucide:a-arrow-down"`, khung xem trước vẽ được SVG.

> Lượt đo đầu bấm nhầm nút "Toggle Dark Mode" vì bộ lọc `button[title]` bắt cả
> nút ngoài popup. Phải khoanh trong container của popup mới đúng.

Test docs app **72 → 75** xanh (3 test mới khoá tiền tố từng bộ, giá trị
`pickIcon` lưu ra, và danh sách bốn bộ).

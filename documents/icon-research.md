# Nghiên cứu hệ thống icon — olkit

> Khảo sát tháng 9/2026, phục vụ quyết định có thêm bộ icon mới hay không.
> Mọi con số đều đo từ file thật, kèm đối chứng dương.

---

## 1. Kiến trúc hiện tại — bốn tầng

```
src/assets/iconify/<bộ>/catalog.json          ← danh mục cho trang /icons (fetch runtime)
lib/icon/collections/<bộ>/*.icons.ts          ← HẰNG SVG viết HOA
lib/icon/registries/<bộ>.registry.ts          ← KHOÁ tra cứu chữ thường
lib/icon/icon.service.ts                      ← lazy load + alias + cache
```

Hai tầng giữa **tách biệt hoàn toàn**: `collections/` không chứa khoá chữ
thường; `registries/` không chứa chuỗi SVG, chỉ `import` tên hằng rồi map sang
getter.

> ⚠️ Bốn tài liệu trong `documents/` còn mô tả kiến trúc **đã bị xoá**
> (`public/icons/`, `OL_ICONS`, `setBasePath()`, `icons.data.ts`):
> `base/icons.md`, `thong-so-co-ban.md`, `MIGRATION-RESULT.md`,
> `MIGRATION-ICONS-TREE-SHAKING.md`. `public/icons/` không còn tồn tại.
> `AGENTS.md` cũng còn nhắc `icons.json` đã xoá. Đừng dùng chúng làm nguồn.

### 1.1 `OlIconService`

`getIconSync(name, variant)` — **hoàn toàn đồng bộ, không nạp gì**: tra cache →
chuẩn hoá tên → duyệt mọi registry **đã nạp**, thử ba khoá theo thứ tự
`registry[name] || registry[normName] || registry[resolvedName]` → `cleanSvg()`
→ ghi cache. Không thấy thì trả `null`, **không** trigger load.

`getIcon(name, variant)` — bọc lazy load: thử sync trước; miss thì
`getCollectionFromName()` đọc prefix (`solar:` / `mynaui:` / `olkit:`) để nạp
đúng bộ; không có prefix thì nạp **tuần tự** `['olkit', 'solar', 'mynaui']`.

`normalizeKey()` tạo khoá dạng `variant:name` — nhưng đó **chỉ là khoá cache**,
không phải khoá tra registry. `variant` không tham gia việc chọn icon; variant
thực chất mã hoá trong **hậu tố tên** (`-bold`, `-linear`, `-outline`).

`aliasMap` 23 bí danh, khoá viết **không nháy** khi là định danh hợp lệ
(`share: 'screen-share'`). Ba mục `palette`/`sun`/`moon` ánh xạ đồng nhất —
thừa nhưng vô hại.

`cleanSvg()` xoá `width`/`height`, thêm `class="w-full h-full block"`, và **tự
đổi màu sang `currentColor`** nếu icon đơn sắc. Script sinh bộ mới **không cần**
tự chuyển màu; nhưng SVG **bắt buộc có `viewBox`**.

### 1.2 Ba bộ hiện có

| Bộ | Icon | collections | registry | Khoá trần | Khoá prefix |
|---|---|---|---|---|---|
| solar | 7.608 | 10.476 KB | 760 KB | 30 | 7.759 |
| mynaui | 2.620 | 1.628 KB | 216 KB | 17 | 2.658 |
| olkit | 443 | 536 KB | 55 KB | 443 | 443 |

Solar/mynaui dùng **song song** hai kiểu khoá trỏ cùng hằng: vừa có `'check'`
vừa có `'solar:check-circle-linear'`.

---

## 2. 🔴 Lỗi đã phát hiện và sửa — bộ olkit không tra được bằng `olkit:*`

Trang `/icons` render `[name]="catalog.prefix + ':' + name"`, tức `olkit:3d`,
nhưng `olkit.registry.ts` từng có **443/443 khoá trần và 0 khoá mang tiền tố**.

**Đo trên DOM** (Playwright, chốt chặn theme `text-heading = rgb(16,24,40)`):

| | trước | sau |
|---|---|---|
| bộ olkit | **24/120 ô có SVG, 96 ô TRỐNG** | **120/120** |
| bộ solar (đối chứng dương) | 120/120 | 120/120 |

24 icon hiện được trước đây là icon **khung giao diện** gọi bằng tên trần
(`magnifer`, `palette`, `close-circle` từ olkit; `menu`, `moon` từ
solar/mynaui) — không thuộc lưới 443 icon.

Nhãn nút trên trang còn ghi *"Dùng mã `olkit:*` và giữ tương thích với tên cũ"*
— giao diện hứa điều registry không có.

**Đã sửa** (commit `4b0148c`): `scripts/add-olkit-prefix-keys.js` sinh 443 khoá
`'olkit:<tên>'` trỏ cùng hằng, giữ nguyên khoá trần. 443 → 886 khoá, 443 hằng
riêng biệt mỗi hằng đúng 2 khoá, import symbol vẫn 443.

---

## 3. reui.io dùng icon gì

Đọc `https://reui.io/r/registry.json` (1,78 MB, 1719 mục):

| Gói | Số mục phụ thuộc |
|---|---|
| `lucide-react` | 13 |
| `@hugeicons/core-free-icons` + `@hugeicons/react` | 9 |
| `@remixicon/react` | 3 |

**reui KHÔNG có bộ icon riêng bắt buộc** — nó mượn các bộ phổ biến. Bộ
**"562 Motion Icons" (2.248 biến thể, 4 style)** là **sản phẩm TRẢ PHÍ** thuộc
gói Ultimate, không nằm trong MIT → không dùng được.

Bản thân reui: MIT (nêu trong README; repo không có file `LICENSE` ở nhánh
main), dựng trên shadcn/ui + Base UI + Radix, Tailwind v4.

---

## 4. Lucide — bộ đề xuất thêm

| | |
|---|---|
| Tổng | **1.828 icon** (API Iconify báo 1.829) |
| License | **ISC** (+ MIT cho phần gốc Feather của Cole Bemis) |
| Tác giả | Lucide Contributors |
| Kiểu | 24px, nét stroke, `palette: false` → **một màu**, hợp `currentColor` |
| Trùng tên với 3 bộ hiện có | **482 (26%)**, hầu hết trùng mynaui |
| **Bù khoảng trống** | **1.347 tên có riêng** |

1.347 tên riêng, nhóm theo chủ đề (các nhóm chồng lấn nên tổng > 1.347):

| Nhóm | Số |
|---|---|
| arrow / chevron | 87 |
| tệp · mã · thư mục | 86 |
| liên lạc (message, mail, phone) | 63 |
| bảo mật (shield, lock, key) | 60 |
| bố cục (layout, grid, panel, align) | 58 |
| chữ · soạn thảo | 51 |
| thiết bị | 35 |
| hạ tầng (cloud, server, database) | 29 |
| phương tiện | 29 |

**Ước lượng dung lượng** (suy từ 3 bộ hiện có; mynaui sát nhất vì cùng nét mảnh):
~1,1–2,2 MB `collections/` + ~170 KB `registry` + ~180 KB `catalog.json`,
thành **chunk lazy thứ tư**, không vào bundle chính.

**Điều khoản attribution ISC**: bản quyền và thông báo license phải xuất hiện
trong mọi bản sao → ghi vào `src/assets/iconify/THIRD_PARTY_NOTICES.md`.

---

## 5. Công thức viết script sinh bộ mới

Ba script tham chiếu của cuộc di trú (`migrate-icons-tree-shaking.ts` sinh
`collections/`, `split-icons-registry-v2.js` sinh `registries/`,
`generate-olkit-iconify.mjs` sinh `catalog.json`) **đã xoá khỏi `scripts/`**:
chúng đọc `icons.data.ts`/`icons.registry.ts` không còn tồn tại nên không chạy
được nữa. Xem lại trong lịch sử git nếu cần.

Script còn sống cho việc này: `scripts/gen-lucide-icons.js` (mẫu sinh một bộ
mới trọn vẹn) và `scripts/gen-registry-metadata.js` (sinh metadata cho docs).

Đầu vào chuẩn: Iconify collection JSON
`{prefix, width, height, icons: {name: {body}}}`. Dựng SVG:

```ts
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${iconData.body}</svg>`;
```

### Các bước bắt buộc

1. **Gom nhóm file** qua `CATEGORY_FILE_MAP`, fallback `'misc'`. Chính fallback
   này làm `solar/misc.icons.ts` phình 8,1 MB / 5.647 hằng — bộ mới nên khai
   map đầy đủ.
2. **`collections/<bộ>/<cat>.icons.ts`**: header 5 dòng, mỗi hằng
   `export const <BỘ>_<TÊN> = \`<svg>\`;`, **escape backtick và `$`**.
   Tên hằng: `${prefix}_${name.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`.
3. **`collections/<bộ>/index.ts`**: `export * from './<cat>.icons';` sort abc.
4. **`registries/<bộ>.registry.ts`**: import gom theo file nguồn, rồi
   `export const <BỘ>_ICONS_REGISTRY: Record<string, () => string>` với entry
   `  '<khoá>': () => <HẰNG>,` sort `localeCompare`.
   **Khoá chính = `<bộ>:<tên>`**; thêm khoá trần cho các tên hay dùng.
5. **`registries/index.ts`**: thêm một dòng `export *`.
6. **`src/assets/iconify/<bộ>/catalog.json`**: `prefix/title/total/license/
   styles/icons[]`, thêm `metadata` nếu có keywords hoặc icon đa màu.
7. **Sửa tay `icon.service.ts`** — 3 chỗ: `getCollectionFromName` (prefix mới),
   mảng thứ tự dò trong `getIconFromAllCollections`, `switch` trong
   `loadRegistry`; cộng union type `'olkit' | 'solar' | 'mynaui'` ở 4 signature.
8. **Sửa tay `icons-doc.component.ts`**: type `IconCollectionId` và mảng
   `collectionOptions` (đang hard-code nhãn, số đếm, license từng bộ).
9. Nếu bộ mới có icon đa màu: bổ sung `MULTICOLOR_ICONS` và logic strip prefix
   trong `icon.component.ts`.

### Bất biến phải kiểm sau khi sinh

- SVG có `viewBox`
- số import symbol = số hằng trong `collections/<bộ>`
- tổng khoá registry = số hằng + số khoá trần thêm tay
- `catalog.total` = `catalog.icons.length`
- **tên trong `catalog.json` ghép với prefix phải khớp khoá registry** — đây
  đúng là chỗ bộ olkit đã sai (mục 2)
- build thật rồi **đọc kích thước chunk**, dán số ra, không chỉ nói "đã lazy"

### Bẫy khi đo

`collections/*.icons.ts` chứa **hằng SVG viết HOA**; `registries/*.registry.ts`
mới chứa **khoá tra cứu chữ thường**. Grep nhầm chỗ thì cả đối chứng dương
(`star`) cũng ra rỗng.

Prettier **bỏ nháy** ở khoá là định danh JS hợp lệ (`wind:` thay `'wind':`) —
mẫu đọc file phải nhận cả hai dạng. `olkit.registry.ts` hiện là registry duy
nhất đã qua prettier; solar/mynaui chưa.

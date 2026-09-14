# KIẾN TRÚC & HƯỚNG DẪN HỆ THỐNG BIỂU TƯỢNG (ICON SYSTEM) — OLKIT

Tài liệu mô tả cách hệ thống icon của **Ôn Luyện Design System (OlKit)** đang
hoạt động, dành cho người dùng thư viện và người bảo trì nó.

> **Bản trước của tài liệu này mô tả một kiến trúc đã bị thay hoàn toàn**: nạp
> từng file `.svg` qua HTTP từ thư mục `public/icons/`, dùng `setBasePath()` và
> một hằng `OL_ICONS` duy nhất. Cả ba thứ đó đều **không còn tồn tại** —
> `public/` đã bị xoá khỏi dự án. Nếu bạn đọc phải bản cũ ở đâu đó, bỏ qua nó.

---

## 1. Kiến trúc hiện tại: registry nạp trễ, không có request mạng

Icon **không** nạp qua HTTP. Toàn bộ SVG nằm trong mã nguồn thư viện, chia thành
bốn bộ độc lập, mỗi bộ là một **chunk lazy** riêng.

```
projects/olkit/src/lib/icon/
├── collections/<bộ>/*.icons.ts    # hằng SVG, tên VIẾT HOA
├── registries/<bộ>.registry.ts    # bảng tra: khoá → () => hằng
├── icon.service.ts                # OlIconService
└── icon.component.ts              # <ol-icon>
```

Bốn tầng, theo đúng thứ tự tra:

1. `src/assets/iconify/<bộ>/catalog.json` — **chỉ phục vụ trang `/icons`** và
   playground. Không tham gia vào việc render icon trong ứng dụng.
2. `collections/<bộ>/*.icons.ts` — chuỗi SVG, đặt tên hằng VIẾT HOA.
3. `registries/<bộ>.registry.ts` — bảng tra khoá thường sang hằng, giá trị là
   hàm `() => HANG` để chỉ nạp khi cần.
4. `icon.service.ts` — nạp registry bằng `await import()`, giữ trong
   `loadedRegistries` và một `Map` cache.

Hệ quả quan trọng: **một bộ chưa được gọi tới thì không vào bundle.** Bộ solar
nặng 10 MB nhưng dự án chỉ dùng vài icon olkit sẽ không phải tải nó.

### 1.1. Bốn bộ và số khoá

| Bộ       |       Khoá | Có tiền tố | Khoá trần | Dung lượng `collections/` |
| :------- | ---------: | ---------: | --------: | ------------------------: |
| `olkit`  |        886 |        443 |       443 |                    536 KB |
| `solar`  |      7.789 |      7.759 |        30 |                     10 MB |
| `mynaui` |      2.675 |      2.658 |        17 |                    1,6 MB |
| `lucide` |      1.829 |      1.829 |     **0** |                    692 KB |
| **Tổng** | **13.179** |            |           |                           |

`npm run check:icons` đọc đúng con số 13.179 này và chặn mọi tên icon gọi trong
mã mà registry không có.

**Vì sao `lucide` không có khoá trần**: 64 tên của Lucide trùng khoá trần của ba
bộ kia. Sinh khoá trần cho Lucide sẽ đổi ngầm hình ở những chỗ đang gọi
`name="check"`, tuỳ bộ nào nạp trước — hỏng im lặng, chỉ nhìn giao diện mới thấy.
Vì vậy Lucide **bắt buộc gọi kèm tiền tố**: `name="lucide:check"`.

---

## 2. Cách dùng

### 2.1. Import component

```typescript
import { Component } from '@angular/core';
import { IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-my-feature',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './my-feature.component.html',
})
export class MyFeatureComponent {}
```

### 2.2. Gọi trong template

```html
<!-- Tên trần: tra lần lượt olkit → solar → mynaui -->
<ol-icon name="search" size="md" color="brand" />
<ol-icon name="check-circle" color="success" />

<!-- Tên có tiền tố: chỉ định đúng bộ, tránh trùng tên giữa các bộ -->
<ol-icon name="solar:star-bold" />
<ol-icon name="mynaui:box" />
<ol-icon name="lucide:check" />
<ol-icon name="olkit:3d" />

<!-- Kích thước theo pixel -->
<ol-icon name="medal-star" [size]="64" color="brand" />
```

### 2.3. Bảng thuộc tính `<ol-icon>`

| Input         | Kiểu                       | Mặc định     | Ý nghĩa                                                                                               |
| :------------ | :------------------------- | :----------- | :---------------------------------------------------------------------------------------------------- |
| `name`        | `string`                   | **bắt buộc** | Tên trần (`'search'`) hoặc có tiền tố (`'lucide:check'`).                                             |
| `size`        | `IconSize`                 | `'md'`       | `xs` 14 · `sm` 16 · `md` 20 · `lg` 24 · `xl` 32 · `2xl` 40 · `3xl` 48, hoặc số pixel.                 |
| `color`       | `IconColor`                | `'current'`  | `current` · `brand` · `primary` · `secondary` · `success` · `danger` · `warning` · `white` · `muted`. |
| `variant`     | `IconVariant`              | `'linear'`   | Phong cách hiển thị.                                                                                  |
| `strokeWidth` | `string \| number \| null` | `null`       | Độ dày nét stroke.                                                                                    |

Mặc định `color="current"` nghĩa là icon theo `currentColor` — thừa kế màu chữ
của phần tử cha. Đây là lý do icon tự lật đúng ở chế độ tối mà không cần khai
thêm gì.

---

## 3. Hai cách tra trong service

`OlIconService` có hai hàm, khác nhau ở chỗ **có nạp registry hay không**:

| Hàm                           | Đồng bộ?           | Nạp registry?                                  |
| :---------------------------- | :----------------- | :--------------------------------------------- |
| `getIconSync(name, variant?)` | có                 | **không** — chỉ đọc registry đã nạp sẵn        |
| `getIcon(name, variant?)`     | không (Observable) | có — `await import()` bộ tương ứng rồi tra lại |

Nếu icon không hiện mà không có lỗi nào, nguyên nhân thường gặp là gọi
`getIconSync` trước khi bộ chứa icon đó được nạp.

### 3.1. Cơ chế tra khoá

Khoá cache trong `Map` có dạng `variant:name`, nhưng **đó chỉ là khoá cache**.
Khi tra registry, service thử theo thứ tự: `registry[name]` → `registry[normName]`
→ `registry[resolvedName]`. Vì vậy cả tên trần lẫn tên có tiền tố đều tra được,
miễn registry có khoá tương ứng.

---

## 4. Thêm icon mới

Icon **không** thêm bằng cách thả file `.svg` vào thư mục tĩnh nữa. Quy trình:

1. Thêm hằng SVG vào `collections/<bộ>/*.icons.ts` (tên hằng VIẾT HOA).
2. Thêm khoá vào `registries/<bộ>.registry.ts`, trỏ tới hằng đó bằng
   `() => HANG`.
3. Nếu icon cần hiện trên trang `/icons`, thêm tên vào
   `src/assets/iconify/<bộ>/catalog.json`.
4. Chạy `npm run check:icons` để chắc không tạo ra tên ma.

Với cả một bộ icon mới, viết script sinh (xem `scripts/gen-lucide-icons.js` làm
mẫu) thay vì thêm tay — script phải **chạy lại được nhiều lần cho ra file y
hệt**.

---

## 5. Icon ma: hỏng im lặng

Gọi `<ol-icon name="khong-ton-tai" />` **không báo lỗi gì** — không exception,
không cảnh báo console, build vẫn xanh. Nó chỉ là một ô trống trên giao diện.

`npm run check:icons` sinh ra để chặn đúng chuyện này: quét mọi lượt gọi icon
trong mã và đối chiếu với registry. Guard mang sẵn hai đối chứng dương tách
biệt — một cho việc đọc registry, một cho đường phát hiện — vì nếu đọc đúng mà
mẫu quét hỏng thì nó vẫn in ĐẠT.

Chạy guard này trước mỗi lần commit có đụng tên icon.

---

## 6. Dung lượng

- Không import `IconComponent` → **0 KB**, tree-shake sạch.
- Có import nhưng chỉ dùng vài icon → chỉ chunk của bộ chứa icon đó được tải.
- Bốn bộ là bốn chunk lazy tách rời, không bộ nào kéo theo bộ nào.

# Cấu trúc mã — luật chung của module

Áp dụng cho **mọi** trang trong `onluyenv4`. Luật riêng của từng trang nằm ở
[`pages/`](pages/); mục lục ở [README.md](README.md).

## 1. Phạm vi

- Chỉ sửa file trong `src/app/modules/onluyenv4/`, kèm
  `e2e/onluyenv4-*.spec.ts` và `src/assets/images/onluyenv4/`.
- Không sửa thư viện `projects/olkit/`, trang docs khác, token CSS. Thư viện
  thiếu gì thì dựng tạm trong `shared/` hoặc báo lại.
- Phải đụng file ngoài module (ví dụ route trong `src/app/app.routes.ts`) thì
  hỏi trước.

### Mỗi màn một nhánh

- Mỗi màn làm trên **nhánh riêng** tách từ `master`:
  `future/onluyenv4/<path>` (ví dụ `future/onluyenv4/lop-hoc-so`,
  `future/onluyenv4/bao-cao`). Việc chung không thuộc màn nào (khung app,
  tài liệu) dùng tên việc: `future/onluyenv4/khung-app`, `future/onluyenv4/docs`.
- Không làm hai màn trên cùng một nhánh, không làm thẳng trên `master`.
- Xong màn, kiểm đủ mục 11 thì mới merge vào `master`. Merge/push cần người
  dùng đồng ý.
- Không đặt nhánh tên trần `future/onluyenv4`: git không cho nhánh này tồn tại
  cùng lúc với `future/onluyenv4/<màn>`.

## 2. Bốn tầng

| tầng        | chứa gì                                                | dấu hiệu nhận biết                                           |
| ----------- | ------------------------------------------------------ | ------------------------------------------------------------ |
| `core/`     | service dùng chung, **có trạng thái**, sống suốt phiên | `providedIn: 'root'`, chỉ một thể hiện                       |
| `shared/`   | component dùng lại, **không** trạng thái riêng         | nhận mọi thứ qua `input()`, không `inject` service nghiệp vụ |
| `data/`     | hợp đồng API và dữ liệu giả                            | sẽ bị thay bằng HTTP khi nối backend                         |
| `features/` | màn nghiệp vụ                                          | mỗi thư mục ứng một route cấp một                            |

Cộng ba thư mục ngoài bốn tầng: `layout/` (khung app), `auth/` (màn ngoài
khung), `_playground/` (bàn thử, không phải màn nghiệp vụ).

Đặt nhầm tầng lộ ra rất nhanh:

- component trong `shared/` mà cần biết người dùng là học sinh hay giáo viên →
  không thuộc `shared/`
- `layout/` hay `core/` mà import từ `features/` → ngược tầng. Chuỗi ngày học
  từng ở `features/dashboard/`, chuyển lên `core/` khi nó lên header.

## 3. Cây thư mục

```
onluyenv4/
├── onluyenv4.routes.ts        MỌI route cấp một — xem mục 5
├── CLAUDE.md                  luật phạm vi (không lên git)
│
├── core/
│   ├── services/                 current-user · dialog · loading · notify · streak
│   ├── guards/                   TRỐNG — chờ xác thực thật (README trong đó)
│   └── models/                   TRỐNG — kiểu API ở data/, kiểu quyền ở nav-menus.ts
├── shared/components/         page-header · page-state
├── data/                      api.types.ts · mock.helper.ts · dashboard/ · bao-cao/
├── docs/                      README · cau-truc (file này) · api-contract · pages/
│
├── layout/                    khung app → docs/pages/khung-app.md
│   ├── app-shell.component.*     menu · header · router-outlet · navbar đáy
│   ├── streak-menu/              bảng thả xuống của nút lửa ở header
│   └── nav-menus.ts              menu ba quyền — NGUỒN của danh sách route
│
├── features/
│   ├── dashboard/                /onluyenv4             → pages/trang-chu.md
│   ├── streak/                   /chuoi-ngay-hoc        → pages/chuoi-ngay-hoc.md
│   ├── tu-hoc/                   /tu-hoc/kiem-tra/…     → pages/tu-hoc-kiem-tra.md
│   ├── bao-cao/                  /bao-cao               → pages/bao-cao.md
│   ├── lop-hoc/                  KHUÔN MẪU, chưa có mã (README trong đó)
│   └── _placeholder/             màn chưa dựng          → pages/chua-dung.md
│
├── auth/login/                /login, NGOÀI khung    → pages/dang-nhap.md
└── _playground/               app-nav · sitemap      → pages/playground.md
```

Khuôn một feature:

```
features/<ten>/
├── pages/<ten-trang>/        một thư mục một màn có route
├── components/               mảnh CHỈ dùng trong feature này
├── models/                   kiểu nội bộ (bộ lọc, trạng thái form) — KHÔNG phải kiểu API
├── services/                 lấy dữ liệu, trả dữ liệu ĐÃ BÓC VỎ
└── <ten>.routes.ts           chỉ khi có route con (`:id`…)
```

Mảnh dùng ở **hai màn trở lên** thì chuyển lên `shared/components/`, không sao
chép.

## 4. Dựng một màn mới — bốn giai đoạn, không nhảy cóc

Chưa xong giai đoạn trước thì **không** sang giai đoạn sau. Đặc biệt: chưa chốt
xong tài liệu trang (giai đoạn 2) thì **chưa viết một dòng code nào**.

### Giai đoạn 1 — Nghiên cứu

- Đọc **trọn** nguồn thiết kế (Figma / Claude Design): mọi khung, mọi trạng
  thái, mọi bề ngang mà thiết kế có. Ghi node ID.
- Liệt kê dữ liệu cần, đối chiếu [api-contract.md](api-contract.md) và `data/`:
  endpoint nào có, endpoint nào thiếu, trường nào phải đoán.
- Xác định quyền nào thấy màn, id có dùng chung giữa các quyền không.
- Với **từng phần tử** của thiết kế, tìm component olkit tương ứng: tra
  [mục 8](#8-bảng-tra-ui-kit--đừng-viết-lại-thứ-đã-có), `projects/olkit/src/public-api.ts`
  và trang docs của component. Đọc API thật (input/output), không đoán.

### Giai đoạn 2 — Chốt (viết tài liệu trang, người dùng duyệt)

Chép [pages/\_khuon.md](pages/_khuon.md) thành `pages/<ten>.md`, điền **trước**
khi code:

1. cây thư mục và tên file sẽ tạo
2. bảng dữ liệu: hàm service → endpoint → file giả
3. bảng bố cục: khối → component olkit dùng cho khối đó
4. bảng responsive: từng khối ở 375 / 768 / 1024 / 1440px
5. bốn trạng thái của từng vùng dữ liệu: tải · lỗi · rỗng · có dữ liệu

**Gửi người dùng duyệt**, chốt xong mới sang giai đoạn 3.

### Giai đoạn 3 — Dựng (trên nhánh `future/onluyenv4/<path>`)

1. **Thư mục** đúng như đã chốt.
2. **Dữ liệu**: kiểu vào [`../data/api.types.ts`](../data/api.types.ts), dữ liệu
   giả vào `../data/<ten>/`, dòng mới trong [`../data/README.md`](../data/README.md),
   mục mới trong [api-contract.md](api-contract.md). Cùng lượt.
3. **Route**: trong `onluyenv4.routes.ts`, đổi `PlaceholderPageComponent` của mục
   đó thành `loadComponent`. `path` phải khớp `route` trong `layout/nav-menus.ts`.
4. **Giao diện 100% olkit** — xem mục 4a.
5. **Responsive đủ mọi bề ngang** — xem mục 4b.
6. **Test** viết cùng lượt: spec cho trang và cho từng component có logic.

### Giai đoạn 4 — Kiểm rồi mới merge

- Đo responsive thật trên trình duyệt (mục 4b), chụp ảnh ở 375 / 768 / 1440px.
- Kiểm cả chế độ tối.
- Chạy đủ [mục 11](#11-kiểm-trước-khi-gửi).
- Cập nhật `pages/<ten>.md` theo cái đã dựng thật (mục 5–8). Chuyển dòng của màn
  trong [README.md](README.md) sang "Đã dựng", xoá khỏi `pages/chua-dung.md`,
  thêm vào mục lục `_playground/sitemap`.
- Hỏi người dùng rồi mới merge vào `master`.

### 4a. Giao diện 100% olkit

- Mọi phần tử giao diện dùng component `ol-*` của thư viện: nút, ô nhập, chọn,
  bảng, thẻ, tab, dropdown, modal, badge, icon, khung xương, rỗng, biểu đồ…
- Không tự dựng bằng `<button>`, `<input>`, `<select>`, `<table>` thô hay
  `<div>` giả component khi olkit đã có component đó.
- Màu, bo góc, khoảng cách chỉ bằng token ngữ nghĩa (mục 10). Không hex.
- **olkit thiếu component** → không tự dựng im lặng. Ghi vào `pages/<ten>.md`
  mục "Còn nợ" và **báo người dùng** trước khi làm tạm. Không sửa `projects/olkit/`
  (mục 1).
- Ghép từ nhiều component olkit (ví dụ `ol-card` + `ol-badge` + `ol-button`) là
  đúng; dựng lại thứ `ol-*` đã làm là sai.

Ba màn đã dựng trước luật này còn phần tự dựng (thẻ khám phá, nút lọc môn ở
trang chủ; biểu đồ cột kép, phổ điểm ở báo cáo). Đã ghi trong tài liệu từng
trang; sửa lại khi đụng tới.

### 4b. Responsive

Mọi màn phải dùng được ở **mọi bề ngang từ 320px tới 1920px**, không chỉ vài mốc.

| mốc        | bề ngang    | khung app                                                   |
| ---------- | ----------- | ----------------------------------------------------------- |
| điện thoại | 320–767px   | không menu trái, navbar đáy, cột nội dung ≈ bề ngang − 32px |
| tablet     | 768–1023px  | menu trái hiện, cột nội dung chỉ còn ~434–690px             |
| laptop     | 1024–1439px | menu trái 270px, header đủ ô ID                             |
| desktop    | ≥ 1440px    | cột nội dung ≥ 1106px                                       |

- Ngưỡng trong trang theo **bề ngang khối** (`@container`) hoặc `lg:`, không
  theo `sm:`/`md:` của cửa sổ — ở 768px menu trái vừa hiện, cột nội dung **hẹp
  đi**.
- Bảng rộng: cuộn ngang **trong** khối, không làm trang cuộn ngang.
- Đích bấm tối thiểu 24px, chữ không bị cắt mất nghĩa.
- **Đo trước khi báo xong**, ở 320 · 375 · 768 · 1024 · 1280 · 1440 · 1920px:
  tràn ngang của trang = 0px, không phần tử nào bị cắt hoặc chồng. In
  `location.port` và `location.pathname` trong phép đo. Ghi bảng số đo vào
  `pages/<ten>.md` mục 5.

## 5. Một file route — vì sao

Bộ rà `e2e/routes.ts` đọc danh sách trang bằng cách quét `path` trong
`onluyenv4.routes.ts`, rồi `e2e/all-pages-health.spec.ts` mở từng trang. Tách
route ra từng feature thì bộ rà **không thấy**, trang mới nằm ngoài vòng kiểm
mà không ai biết.

Nên: mọi `path` **cấp một** khai ở file gốc, `loadComponent` trỏ sang feature.
Route con sâu hơn khai trong `features/<ten>/<ten>.routes.ts` (mẫu:
`bao-cao/report.routes.ts`).

## 6. Service dùng chung trong `core/services/`

| service              | làm gì                                                    | gọi thế nào                                            |
| -------------------- | --------------------------------------------------------- | ------------------------------------------------------ |
| `CurrentUserService` | quyền hiện tại, menu, tên hiển thị, chữ cái đầu           | đọc `role()` · `config()` · `displayName()`            |
| `DialogService`      | hộp xác nhận — MỘT hộp đặt sẵn ở khung                    | `await dialog.confirm({ heading, … })`                 |
| `LoadingService`     | lớp phủ chặn thao tác; thanh tải đỉnh tự chạy theo router | `block('Đang lưu…')` / `unblock()`                     |
| `NotifyService`      | toast góc trên phải, lỗi không tự tắt                     | `success` · `error` · `warning` · `info`               |
| `StreakService`      | chuỗi ngày học, nạp một lần cho cả phiên                  | xem [pages/chuoi-ngay-hoc.md](pages/chuoi-ngay-hoc.md) |

```ts
const ok = await dialog.confirm({
  heading: 'Xoá lớp học?',
  description: `Lớp "${name}" sẽ bị xoá.`,
});
if (!ok) return;

loading.block('Đang xoá…');
api.remove(id).subscribe({
  next: () => {
    loading.unblock();
    notify.success('Đã xoá lớp học');
  },
  error: () => {
    loading.unblock();
    notify.error('Không xoá được. Thử lại sau.');
  },
});
```

- `unblock()` **phải** gọi ở cả nhánh lỗi — quên là màn hình khoá tới khi rời
  trang.
- Thanh tải đỉnh **tự chạy** theo điều hướng, không gọi tay.
- Hộp xác nhận dùng `DialogService`, **không** tự đặt `<ol-alert-dialog>` trong màn.

## 7. Component dùng chung trong `shared/components/`

| component         | dùng khi                                                                  |
| ----------------- | ------------------------------------------------------------------------- |
| `app-page-header` | đầu màn: `title` · `description` · slot `[breadcrumb]` · slot `[actions]` |
| `app-page-state`  | vùng dữ liệu `loading` / `error` / `empty`; nhánh `ready` màn tự vẽ       |

Khung xương mỗi màn tự vẽ theo hình dạng nội dung của mình — dùng `ol-skeleton`.

## 8. Bảng tra UI kit — đừng viết lại thứ đã có

| việc cần làm          | dùng                                                          |
| --------------------- | ------------------------------------------------------------- |
| bảng dữ liệu          | `ol-table` + `ol-pagination` + `ol-table-loading`             |
| khung xương khi tải   | `ol-skeleton`                                                 |
| không có dữ liệu      | `ol-empty` hoặc `app-page-state`                              |
| thanh tiến trình có % | `ol-progress`                                                 |
| thanh tải đỉnh trang  | `ol-progress-bar-top` — **đã đặt sẵn ở khung**                |
| lớp phủ chặn thao tác | `ol-loading-overlay` — **đã đặt sẵn ở khung**                 |
| hộp xác nhận          | `DialogService.confirm()` — **đừng tự đặt `ol-alert-dialog`** |
| thông báo nổi         | `NotifyService`                                               |
| hộp thoại nội dung    | `ol-modal` + `ol-modal-header` + `ol-modal-footer`            |
| ngăn kéo trượt        | `ol-drawer`                                                   |
| menu thả xuống        | `ol-dropdown`                                                 |
| tab                   | `ol-tabs` + `ol-tab-item`                                     |
| đường dẫn phân cấp    | `ol-breadcrumb`                                               |
| các bước tuần tự      | `ol-stepper`                                                  |
| nhãn trạng thái       | `ol-badge`                                                    |
| icon bọc nền          | `ol-icon-shape`                                               |
| biểu đồ               | `ol-chart` (không có trục kép — xem `pages/bao-cao.md`)       |
| cây phân cấp          | `ol-tree`                                                     |
| dòng thời gian        | `ol-timeline`                                                 |
| ô nhập / chọn / ngày  | `ol-input` · `ol-select` · `ol-datepicker`                    |

## 9. Dữ liệu

Chi tiết ở [`../data/README.md`](../data/README.md). Tóm tắt luật:

- Component **không** tự khai mảng dữ liệu nghiệp vụ; đọc qua service → `data/`.
  Ngoại lệ: bản đồ tính năng cố định của app (ví dụ sáu thẻ khám phá) — không
  phải dữ liệu máy chủ.
- Service trả dữ liệu **đã bóc vỏ**; component không thấy `ApiEnvelope`.
- Có mốc thời gian thì dùng `.ts` + `fromNow()`, không ghim ngày trong JSON.
- `mockApi` / `mockEnvelope` trễ 600ms là cố ý — để lộ khung xương.
- Nối API thật: chỉ thay thân hàm service, giữ chữ ký.

## 10. Guard — luật bắt buộc

Mã trong module bị các guard `npm run check:*` soi:

1. **Tên định danh và tên file tiếng Anh**, chú thích tiếng Việt.
2. **Không màu thô** (`bg-gray-100`, `text-red-500`, hex). Chỉ token ngữ nghĩa:
   `bg-neutral-primary`, `text-heading`, `border-default`.
3. **Không `rounded-xl` / `rounded-2xl` / `rounded-3xl`** (24px, 32px — Figma
   không có). Dùng `rounded-md` (12px) hoặc `rounded-lg` (16px).
4. **Không `dark:text-white`** cạnh token ngữ nghĩa — token tự đổi theo chế độ tối.
5. **Không trùng `[class.X]`** trên một thẻ — Angular chỉ giữ cái cuối.
6. **Không trộn** lớp tĩnh với `[class.X]` cùng nhóm thuộc tính; gộp vào một
   chuỗi `computed()`.
7. **Chú thích HTML đặt TRƯỚC thẻ mở**, không nằm giữa các thuộc tính.
8. **Nút chỉ có icon phải có `aria-label`.**
9. **Không `[value]` trên `<select>`** — nó không phải ràng buộc hai chiều.
10. **Chỉ dùng tên icon tra được**, có tiền tố bộ (`solar:…`, `mynaui:…`) —
    guard quét cả chú thích.
11. **Không để `[class]=""` rỗng.**

Luật **không có guard gác** — build vẫn xanh khi phạm:

- **Không ghép class Tailwind lúc chạy** (`bg-[${x}]`, `grid-cols-${n}`) — class
  vẫn nằm trong `classList` nhưng không sinh CSS. Màu động đi qua `[style.*]`.
- **Không truyền thuộc tính mà component không có** (`size="md"` tĩnh) — Angular
  coi là attribute HTML, không báo lỗi.
- **`ol-pagination` có host `block w-full`** — đặt trong hàng flex cùng thứ
  khác thì nó chiếm trọn dòng, đẩy mọi thứ xuống. Dùng grid `1fr auto 1fr`.
- **`ol-button` không có `fullWidth`** — giãn hết bề ngang bằng
  `class="w-full [&>button]:w-full"`.
- **Icon tự đăng ký** (`OlIconService.register`) guard `check:icons` không biết:
  sinh tên icon trong file `*.icons.ts` (guard bỏ qua), không viết chuỗi tên
  ở template. `provideOlIcons` chỉ đọc ở cấp ứng dụng — trong module dùng
  `provideEnvironmentInitializer` của route (mẫu: `features/tu-hoc/tu-hoc.routes.ts`).
- **SVG xuất từ Figma** có thể kèm nền canvas `#F5F5F5`, id trùng giữa các icon
  (`clip0_8_3`) và cả lớp chữ/thẻ nằm chung symbol. Mở ra đọc trước khi dùng.
- **Ngưỡng responsive đo theo cột nội dung**, không theo cửa sổ: sidebar hiện từ
  `md` (768px) ăn mất chỗ. Khối trong trang dùng `@container` hoặc `lg:`.

## 11. Kiểm trước khi gửi

```bash
npm run build
npx ng test olkit-source --watch=false \
  --include 'src/app/modules/onluyenv4/**/*.spec.ts'   # riêng module
npx playwright test e2e/onluyenv4-flows.spec.ts

# Lớp ký tự PHẢI có dấu hai chấm, nếu không sẽ bỏ sót guard dạng check:a:b
for g in $(grep -o '"check:[a-z:-]*"' package.json | tr -d '"' | sort -u); do
  npm run "$g" >/dev/null 2>&1 || echo "✗ $g"
done
```

Chạy thật rồi mới ghi số; đừng chép số trong tài liệu.

Máy chủ phát triển có thể nhảy cổng khi cổng bận. Đo trên trình duyệt thì in
`location.port` và `location.pathname` trong chính phép đo.

## 12. Lệch Figma chung cho cả module

**Màu brand**: Figma dùng `#155dfc` (xanh dương rực), code dùng token brand
olkit `#5168ac` (xanh xám). Chủ ý — giữ MỘT sắc xanh cho toàn app. Còn nợ: hỏi
thiết kế hệ brand nào chuẩn. **Đừng tự đổi sang `#155dfc`.**

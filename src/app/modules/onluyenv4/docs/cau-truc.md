# Cấu trúc mã — Ôn Luyện v4

Đọc file này trước khi thêm màn mới. Mục tiêu: **nhìn tên màn là biết code vào
thư mục nào**, không phải hỏi ai.

## Ranh giới bốn tầng

| tầng        | chứa gì                                                | dấu hiệu nhận biết                                           |
| ----------- | ------------------------------------------------------ | ------------------------------------------------------------ |
| `core/`     | service dùng chung, **có trạng thái**, sống suốt phiên | `providedIn: 'root'`, chỉ một thể hiện                       |
| `shared/`   | component dùng lại, **không** trạng thái riêng         | nhận mọi thứ qua `input()`, không `inject` service nghiệp vụ |
| `data/`     | hợp đồng API và dữ liệu giả                            | sẽ bị thay bằng HTTP khi nối backend                         |
| `features/` | màn nghiệp vụ                                          | mỗi thư mục ứng một mục menu                                 |

Đặt nhầm tầng thì lộ ra rất nhanh: một component trong `shared/` mà cần biết
người dùng là học sinh hay giáo viên thì nó không thuộc `shared/`.

## Cây thư mục

```
onluyenv4/
├── onluyenv4.routes.ts        MỌI đường dẫn cấp một — xem "Một file route"
│
├── core/services/             dialog · loading · notify · current-user
├── shared/components/         page-header · page-state · confirm-dialog
├── data/                      api.types.ts · mock.helper.ts · dashboard/
├── docs/                      api-contract.md · cau-truc.md (file này)
│
├── layout/                    khung app
│   ├── app-shell.component.*     menu · thanh trên · router-outlet · navbar đáy
│   └── nav-menus.ts              dữ liệu menu ba quyền — NGUỒN của cây route
│
├── features/
│   ├── dashboard/                trang chủ `/onluyenv4`
│   │   ├── pages/home/
│   │   └── services/
│   ├── lop-hoc/                  KHUNG MẪU, xem README trong đó
│   └── _placeholder/             màn chưa dựng → "Đang xây dựng"
│
├── auth/login/                đăng nhập — NGOÀI khung, chiếm trọn màn
└── _playground/               bàn thử component, không phải màn nghiệp vụ
```

## Bảng tra: mục menu → thư mục

23 mục, hiện 1 đã dựng. Cột "thư mục" là nơi đặt mã khi dựng màn đó.

| id                  | tên màn              | thư mục                       |
| ------------------- | -------------------- | ----------------------------- |
| _(gốc)_             | Trang chủ            | `features/dashboard/` ✅      |
| `lop-hoc-so`        | Lớp học số           | `features/lop-hoc/`           |
| `hoc-lieu-so`       | Học liệu số          | `features/hoc-lieu/`          |
| `lich-hoc`          | Lịch học trực tuyến  | `features/lich-hoc/`          |
| `lop-truc-tuyen`    | Lớp học trực tuyến   | `features/lop-truc-tuyen/`    |
| `tu-hoc`            | Tự học               | `features/tu-hoc/`            |
| `plus`              | Ôn luyện Plus        | `features/plus/`              |
| `cuoc-thi`          | Cuộc thi             | `features/cuoc-thi/`          |
| `ai-convo`          | AI Convo             | `features/ai-convo/`          |
| `tien-trinh`        | Tiến trình học tập   | `features/tien-trinh/`        |
| `ma-kich-hoat`      | Mã kích hoạt         | `features/ma-kich-hoat/`      |
| `ho-tro`            | Hướng dẫn & Hỗ trợ   | `features/ho-tro/`            |
| `xay-dung-hoc-lieu` | Xây dựng học liệu số | `features/xay-dung-hoc-lieu/` |
| `kiem-tra`          | Kiểm tra, đánh giá   | `features/kiem-tra/`          |
| `chuyen-mon`        | Quản lý chuyên môn   | `features/chuyen-mon/`        |
| `lop-chu-nhiem`     | Lớp chủ nhiệm        | `features/lop-chu-nhiem/`     |
| `bao-cao`           | Báo cáo, Thống kê    | `features/bao-cao/`           |
| `thanh-toan`        | Theo dõi thanh toán  | `features/thanh-toan/`        |
| `ket-qua`           | Kết quả học tập      | `features/ket-qua/`           |
| `hoat-dong`         | Hoạt động            | `features/hoat-dong/`         |
| `tien-do`           | Tiến độ hoạt động    | `features/tien-do/`           |
| `ket-qua-lop`       | Kết quả trên lớp     | `features/ket-qua-lop/`       |
| `ket-qua-tu-hoc`    | Kết quả tự học       | `features/ket-qua-tu-hoc/`    |

Bảy id dùng chung giữa các quyền (`ho-tro` có ở cả ba, `lop-hoc-so` ở học sinh
và giáo viên). **Một URL, một thư mục** — component tự đọc quyền hiện tại từ
`CurrentUserService` để đổi nội dung, giống ứng dụng thật: đăng nhập xong URL
không đổi theo vai.

## Thêm một màn mới — bốn bước

### 1. Dựng thư mục theo khuôn

```
features/<ten-man>/
├── pages/<ten-trang>/        component màn, một thư mục một màn
├── components/               mảnh chỉ dùng trong màn này
├── models/                   kiểu riêng của nghiệp vụ này
└── services/                 lấy dữ liệu
```

Mảnh dùng ở **hai màn trở lên** thì chuyển lên `shared/components/`, không sao
chép.

### 2. Khai dữ liệu

Kiểu vào [`../data/api.types.ts`](../data/api.types.ts), dữ liệu giả vào
`../data/<ten-man>/`. Rồi ghi endpoint vào
[`api-contract.md`](api-contract.md) — **cùng lượt**, không để sau.

Service của màn trả **dữ liệu đã bóc vỏ**, component không thấy `ApiEnvelope`.

### 3. Nối route

Sửa **hai** chỗ, phải khớp nhau:

```ts
// layout/nav-menus.ts — mục menu
{ id: 'lop-hoc-so', route: '/onluyenv4/lop-hoc-so', label: 'Lớp học số', icon: '…' }

// onluyenv4.routes.ts — đổi PlaceholderPageComponent thành màn thật
{
  path: 'lop-hoc-so',
  loadComponent: () =>
    import('./features/lop-hoc/pages/danh-sach/danh-sach.component').then(
      (m) => m.DanhSachComponent,
    ),
}
```

`route` trong `nav-menus.ts` phải **khớp** `path` ở đây. Lệch thì mục menu bấm
ra trang trắng, và không có gì báo lỗi.

### 4. Cập nhật bảng tra ở trên

Đổi thư mục của màn đó từ trắng thành ✅.

## Một file route — vì sao

Bộ rà tự động (`e2e/routes.ts`) đọc danh sách trang bằng cách quét thuộc tính
`path` trong `onluyenv4.routes.ts`. Tách route ra từng thư mục nghiệp vụ thì bộ
rà **không thấy**, và trang mới nằm ngoài vòng kiểm mà không ai biết.

Nên: mọi `path` **cấp một** khai ở file gốc, `loadComponent` trỏ sang feature.
Route con sâu hơn (`:id`) khai trong file route của chính feature.

## Ba tầng chung dùng thế nào

```ts
const dialog = inject(DialogService);
const notify = inject(NotifyService);
const loading = inject(LoadingService);

async function remove(item: Item) {
  const ok = await dialog.confirm({
    heading: 'Xoá lớp học?',
    description: `Lớp "${item.name}" sẽ bị xoá vĩnh viễn.`,
  });
  if (!ok) return;

  loading.block('Đang xoá…');
  api.remove(item.id).subscribe({
    next: () => {
      loading.unblock();
      notify.success('Đã xoá lớp học');
    },
    error: () => {
      loading.unblock();
      notify.error('Không xoá được. Thử lại sau.');
    },
  });
}
```

**`loading.unblock()` phải gọi ở cả nhánh lỗi.** Quên là lớp phủ khoá màn hình
vĩnh viễn, người dùng không thoát được ngoài tải lại trang.

Thanh tải ở đỉnh **tự chạy** theo điều hướng, không phải gọi tay. `block()` chỉ
dùng khi thao tác tiếp theo sẽ hỏng nếu người dùng bấm tiếp.

## Bảng tra UI kit — đừng viết lại thứ đã có

Thư viện có **121 component**. Trước khi tự dựng, tra ở đây:

| việc cần làm          | dùng                                                          |
| --------------------- | ------------------------------------------------------------- |
| bảng dữ liệu          | `ol-table` + `ol-pagination` + `ol-table-loading`             |
| khung xương khi tải   | `ol-skeleton`                                                 |
| không có dữ liệu      | `ol-empty`                                                    |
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
| biểu đồ               | `ol-chart`                                                    |
| cây phân cấp          | `ol-tree`                                                     |
| dòng thời gian        | `ol-timeline`                                                 |
| ô nhập / chọn / ngày  | `ol-input` · `ol-select` · `ol-datepicker`                    |

Thư viện **không có** dialog service — đó là lý do `core/services/dialog.service.ts`
tồn tại.

## Guard — 11 luật bắt buộc

Chạy `npm run check:<tên>`. Mã trong thư mục này bị 11 guard soi:

1. **Tên định danh và tên file tiếng Anh**, chú thích tiếng Việt. Ngưỡng 0.
2. **Không dùng màu thô** (`bg-gray-100`, `text-red-500`). Chỉ token ngữ nghĩa:
   `bg-neutral-primary`, `text-heading`, `border-default`.
3. **Không `rounded-xl` / `rounded-2xl` / `rounded-3xl`** — chúng là 24px và
   32px, Figma không có. Dùng `rounded-md` (12px) hoặc `rounded-lg` (16px).
4. **Không `dark:text-white`** cạnh token ngữ nghĩa — token đã tự đổi theo chế
   độ tối, ghim màu lên nó là phá.
5. **Không trùng `[class.X]`** trên một thẻ — Angular chỉ giữ cái cuối.
6. **Không trộn** lớp tĩnh với `[class.X]` cùng nhóm thuộc tính. Gộp vào một
   chuỗi `computed()`.
7. **Chú thích HTML đặt TRƯỚC thẻ mở**, không nằm giữa các thuộc tính.
8. **Nút chỉ có icon phải có `aria-label`.**
9. **Không `[value]` trên `<select>`** — nó không phải ràng buộc hai chiều.
10. **Chỉ dùng tên icon tra được** — kể cả trong chú thích, guard quét cả đó.
11. **Không để `[class]=""` rỗng.**

## Kiểm trước khi gửi

```bash
npm run build
npx ng test olkit-source --watch=false      # mốc hiện tại: 253 test
npm run e2e

# Lớp ký tự PHẢI có dấu hai chấm. Bản cũ viết [a-z-]* nên lặng lẽ bỏ qua
# ba guard có hai dấu hai chấm (check:api:days...), báo "34 guard sạch"
# trong khi một trong ba đang đỏ.
for g in $(grep -o '"check:[a-z:-]*"' package.json | tr -d '"' | sort -u); do
  npm run "$g" >/dev/null 2>&1 || echo "✗ $g"
done                                         # 39 guard, phải sạch
```

Máy chủ phát triển chạy cổng **4201**, không phải 4200. Đo trên trình duyệt thì
in `location.port` và `location.pathname` trong chính phép đo — server lặng lẽ
nhảy cổng khác khi 4201 bận, và mọi số đo sau đó thành vô nghĩa.

## Trang chủ dựng lại theo Figma (2026-09-24)

Bản cũ (bảng số liệu) đã thay hẳn bằng thiết kế Figma
`OckDRYqRuFcR2w0itFWLS6` node `286:29087`. Sáu khối, mỗi khối một component
trong `features/dashboard/components/`:

| khối                    | component                            | dữ liệu                                                                                     |
| ----------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------- |
| Hero + 3 số liệu        | `home-hero/`                         | `getPracticeReport()` sẵn có                                                                |
| Chuỗi ngày học          | **ở HEADER** — `layout/streak-menu/` | mock + endpoint đề nghị (`api-contract.md` 4b), service ở `core/services/streak.service.ts` |
| 6 thẻ Gợi ý khám phá    | `explore-grid/`                      | ghim hằng số — menu tính năng cố định                                                       |
| Bài kiểm tra thịnh hành | `trending-tests/`                    | mock + endpoint đề nghị (mục 4c)                                                            |
| Ô truy cập theo ID      | trong `app-shell`                    | chưa có endpoint tra ID                                                                     |
| Hoạ tiết nền            | `app-shell.component.css`            | một ô lặp SVG 10 KB                                                                         |

Ảnh ở `src/assets/images/onluyenv4/`. Mascot là SVG (vector thuần, 11 KB);
nền hero là PNG (81 KB) vì bản SVG nặng 342 KB mà **54% là ảnh raster nhúng**
— chính Figma đã dùng bitmap cho bóng đổ mềm, xuất SVG không làm nó thành
vector.

## Đã đo trên Chrome

Trang chủ `/onluyenv4`, lượt dựng đầu:

```
khung xương 51 phần tử → 0 sau khi dữ liệu về   (độ trễ giả hoạt động)
11/11 mục menu điều hướng đúng và tự tô sáng
0 lỗi console
```

Responsive — đo 12-20 bề ngang cho mỗi khối, từ 320px tới 2560px:

```
tràn ngang           0px ở TẤT CẢ bề ngang
chiều cao hero       234-338px (bản đầu 454-575px, đã thu gọn)
6 thẻ khám phá       1 -> 2 -> 3 cột, thẻ cao 204px ở mọi mốc
bài kiểm tra         cuộn ngang mọi bề ngang, 6 thẻ, 0 ảnh lỗi
ô truy cập ID        ẩn dưới 1024px (header không đủ chỗ)
```

Ba ngưỡng responsive phải ĐO mới biết, đừng chép từ Figma:

- Chia cột hero là `lg` chứ không `sm`: `AppShell` cho sidebar hiện từ `md`
  (768px) nên ở đúng 768px cột nội dung chỉ còn ~434px.
- Lưới thẻ khám phá dùng `@container`, không dùng breakpoint cửa sổ — cùng lý
  do trên.
- Mascot ẩn ở dải 640-1023px: ba số liệu đã xếp ngang và chiếm trọn bề ngang.

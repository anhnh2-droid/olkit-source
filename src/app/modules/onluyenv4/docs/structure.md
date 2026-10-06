# Cấu trúc onluyenv4 — luật chung

Áp dụng cho **mọi** màn trong `src/app/modules/onluyenv4/`. Luật riêng từng màn
ở [`pages/`](pages/); bảng URL ở [README.md](README.md).

Cây `core/ · shared/ · layouts/ · features/` (đổi 2026-10-05, trước đó theo
mẫu `demo-v4`: `auth/ · common/ · components/ · layouts/ · modules/`).

Bản rút gọn cho Claude Code: `.claude/rules/onluyenv4-*.md` (gốc repo, không
lên git) — đổi luật ở đây thì sửa cả file rule tương ứng.

---

## 1. Phạm vi và nhánh

- Chỉ sửa file trong `src/app/modules/onluyenv4/`, kèm `e2e/onluyenv4-*.spec.ts`
  và `src/assets/images/onluyenv4/`.
- Không sửa `projects/olkit/`, trang docs khác, token CSS, `src/app/modules/demo-v4/`.
  Thư viện thiếu gì → dựng tạm trong module hoặc báo lại.
- File ngoài module (ví dụ `src/app/app.routes.ts`) → hỏi trước.
- **Mỗi màn một nhánh** `future/onluyenv4/<slug>` tách từ nhánh chính; không
  làm hai màn trên một nhánh, không làm thẳng trên `master`. Merge/push phải
  hỏi người dùng.

---

## 2. Cây thư mục

```
onluyenv4/
├── onluyenv4.routes.ts        MỤC LỤC URL cấp một (mục 5) + cấp HttpClient/interceptor
├── CLAUDE.md                  luật cho Claude Code (không lên git)
├── docs/                      README · structure (file này) · pages/
├── environments/              environment.ts · environment.prod.ts (apiUrl; chưa có fileReplacements)
│
├── core/                      SINGLETON, KHÔNG PHẢI GIAO DIỆN — mỗi thư mục một loại nội dung (mục 3)
│   ├── guards/                   role.guard (canMatch theo vai, đang TẮT) · leave-player.guard
│   ├── interceptors/             auth.interceptor (gắn Bearer) · error.interceptor (401 → login)
│   ├── services/                 *.service.ts / *.store.ts: auth · api · storage · dialog
│   │                                · loading · notify · streak · test-session.store
│   └── data/                     JSON mẫu + file import JSON: *.json · *-data.ts · *-builder.ts
│
├── shared/                    DÙNG CHUNG
│   ├── components/               giao diện dùng ở ≥ 2 feature: page-header · page-state
│   │                                · placeholder-page · forbidden-page
│   ├── directives/ · pipes/      (tạo khi có file thật)
│   ├── models/                   CHỈ kiểu + hằng: *.types.ts · *.model.ts · user-role · nav-menus
│   │                                · *.icons.ts · storage-keys
│   └── utils/                    hàm thuần: date · countdown · report-format · test-query …
│
├── layouts/                   KHUNG
│   ├── main-layout/              khung app: main-layout.* + sidebars/ (khung; thu gọn thì menu con hiện nổi) + sidebars/sidebar-nav/ (ol-app-nav layout="auto" + ng-template: bộ chọn Quản trị/Giảng dạy, ô niên khoá, menu tài khoản) · headerbar/(streak-menu/); sidebars/menus/ = menu 6 vai (nav-menus.ts + menu-<vai>.ts, chỉ hằng — guard luật 2b)
│   └── auth-layout/              khung trang ngoài ứng dụng (đăng nhập) — chỉ <router-outlet>
│
└── features/                  CHỨC NĂNG — slug tiếng Anh = URL = thư mục
    ├── auth/                     /login        auth.routes.ts · pages/login/
    ├── home/                     /             home.routes.ts · pages/home/ (màn cha theo vai)
    │                                            · pages/home-student/
    ├── self-study/               /self-study   self-study.routes.ts · pages/tests/ · pages/test-player/
    ├── homeroom/                 /homeroom     homeroom.routes.ts · pages/{homeroom,students,
    │                                            assignments,student-assignments}/ · components/date-range-filter/
    ├── reports/                  /reports      reports.routes.ts · pages/reports/
    └── streak/                   /streak       streak.routes.ts · pages/streak/
```

Phụ thuộc chỉ đi một chiều, tầng thấp → cao:
`shared/models` · `environments` → `shared/utils` → `core/data` → `core/services`
→ `core/guards` · `core/interceptors` → `shared/components` → `layouts` → `features`.
Khung và phần dùng chung **không** import từ feature.

---

## 3. Khuôn một component, một feature, một file không phải giao diện

### Một component = một thư mục, đủ bộ ba, TÊN TRẦN

```
<tên>/
├── <tên>.ts        LOGIC: input/output/computed, xử lý sự kiện — không chuỗi template
├── <tên>.html      GIAO DIỆN: chỉ template
└── <tên>.spec.ts   TEST
```

- **Tên file = tên thư mục, không hậu tố `.component`** (`streak/streak.ts`).
  Class PascalCase không đuôi `Component` (`Streak`, `HomeStudent`), selector
  `app-<tên>`. Trùng tên với một kiểu đã có → đổi tên KIỂU (đã làm:
  `PageState` → `PageStateKind`, `TestFilters` → `TestFilterValues`).
- **Không `template:` inline** — kể cả template ba dòng.
- File thứ tư `<tên>.css` CHỈ khi Tailwind không làm được (`::before`,
  `@keyframes`, `:host-context`). Hiện có 4: `main-layout`, `home-hero`,
  `explore-card`, `trending-tests`.
- Component chỉ nằm ở `shared/components/`, `layouts/`, `features/`.

### Một feature

```
features/<feature>/
├── <feature>.routes.ts            <FEATURE>_ROUTES — nạp bằng loadChildren từ onluyenv4.routes.ts
├── pages/
│   └── <màn>/                     MỘT màn có route
│       ├── <màn>.ts|html|spec.ts
│       └── <mảnh>/                mảnh CHỈ màn này dùng (mảnh của mảnh cũng đặt phẳng ở đây)
└── components/
    └── <mảnh>/                    mảnh ≥ 2 màn CỦA feature này cùng dùng
```

- Trong `features/<feature>/` chỉ có `*.routes.ts`, `pages/`, `components/`.
- Thư mục component không chứa lớp `components/ pages/ data/ models/ services/
utils/ …` — kiểu, JSON, hàm, service xếp theo bảng dưới.
- Màn cha chỉ có tab + `<router-outlet>` (`home`, `homeroom`) cũng là một
  page: `pages/home/`, `pages/homeroom/`.
- Mảnh dùng ở ≥ 2 feature → `shared/components/<mảnh>/`.

### File không phải component — xếp theo NỘI DUNG, không theo cảm nhận

Xét theo thứ tự, gặp dòng nào khớp trước thì dừng. Guard
`npm run check:onluyenv4-structure` kiểm đúng bảng này.

| file chứa gì                                               | đặt ở                | tên                                  | cần spec          |
| ---------------------------------------------------------- | -------------------- | ------------------------------------ | ----------------- |
| `@Component`                                               | thư mục component    | `<tên>.ts`                           | có                |
| guard (`CanMatchFn` · `CanActivateFn` · `CanDeactivateFn`) | `core/guards/`       | `<x>.guard.ts`                       | có                |
| `HttpInterceptorFn`                                        | `core/interceptors/` | `<x>.interceptor.ts`                 | có                |
| `@Pipe`                                                    | `shared/pipes/`      | `<x>.pipe.ts`                        | có                |
| `@Directive`                                               | `shared/directives/` | `<x>.directive.ts`                   | có                |
| `@Injectable`                                              | `core/services/`     | `<x>.service.ts` · `<x>.store.ts`    | có                |
| import file `.json` (đọc / sinh dữ liệu mẫu)               | `core/data/`         | `<màn>-data.ts` · `<màn>-builder.ts` | có nếu export hàm |
| export hàm, KHÔNG import JSON                              | `shared/utils/`      | `<màn>-<việc>.ts`                    | có                |
| chỉ `interface` · `type` · `enum` · hằng                   | `shared/models/`     | `<màn>.types.ts` · `<x>.model.ts` …  | không             |

- **Kiểu dùng ở file khác** → khai ở `shared/models/`, không export từ file
  hàm / service / guard rồi import chéo.
- **Spec luôn CẠNH file nó kiểm**, cùng tên — không gom vào thư mục khác.
- `core/*`, `shared/models|utils|pipes|directives` không lồng thư mục con.
- Đặt tên file theo màn (`report-*`, `test-*`, `homeroom-*`) để nhìn là biết của màn nào.
- Không chắc một file thuộc đâu → chạy guard, nó nói đúng thư mục.

Tên định danh tiếng Anh, chú thích tiếng Việt.

---

## 4. Dữ liệu mẫu — mỗi màn một JSON

Chưa có backend: **màn đọc JSON đồng bộ** ở `core/data/`. Khung API đã có sẵn
(mục 9: `ApiService`, `StorageService`, hai interceptor, `environments/`) nhưng
**chưa màn nào gọi** — chỉ nối khi có backend thật, không gọi API giả.

- **Mỗi màn một** `core/data/<màn>.json`; nhóm nhiều màn thêm một JSON dùng
  chung (`subjects.json`); khung ở `core/data/layout.json`.
- **Mốc thời gian ghi ĐỘ LỆCH**, không ghim ngày: `minutesAgo`, `timeEndInHours`,
  luật sinh ngày… — ghim `2026-09-18` thì tháng sau mọi bài "Quá hạn", ô "hôm
  nay" không bao giờ sáng. Đổi ra ngày thật bằng `shared/utils/date.ts`.
- **Danh sách lớn SINH ra** từ dữ liệu gốc bằng hàm thuần trong `core/data/<màn>-builder.ts`
  (412 đề Toán, báo cáo 8 lớp × 6 kỳ) — không viết tay từng dòng. Sinh theo chỉ
  số hoặc có hạt, **không** `Math.random()`: tải lại phải ra cùng dữ liệu.
- HTML (đề bài) để nguyên chuỗi trong JSON.
- Component **không import JSON trực tiếp** — đi qua `core/data/<màn>-data.ts` để
  có kiểu và một chỗ để đổi khi nối backend.
- Mẫu phủ **đủ mọi trạng thái** (8 trạng thái bài tập, 3 trạng thái đề…) —
  thiếu một trạng thái là nhánh hiển thị đó không ai thấy.
- Không có trạng thái "đang tải" / "lỗi mạng"; giữ trạng thái **rỗng** (bộ lọc
  không ra kết quả, đề không tồn tại).
- Bản đồ tính năng cố định của app (ví dụ sáu thẻ khám phá) là **mã**, để trong
  component — không phải dữ liệu mẫu.

Nối backend sau này: điền `apiUrl` ở `environments/`, thêm `fileReplacements`
trong `angular.json` (ngoài module — hỏi trước), service của màn gọi `ApiService`
thay cho `core/data/<màn>-data.ts`; component đọc qua `computed()` nên không phải sửa nhiều.

---

## 5. Route

- **Mọi `path` cấp một khai ở `onluyenv4.routes.ts`**, dạng object `{ path: … }`
  đầy đủ. Bộ rà `e2e/routes.ts` quét chữ `path:` trong file này rồi
  `e2e/all-pages-health.spec.ts` mở từng trang — tách ra file khác hoặc gói vào
  hàm tiện ích thì trang mới nằm ngoài vòng kiểm mà không ai biết.
- Route con của một nhóm (màn con, `:id`) khai trong `<nhóm>.routes.ts`, nạp
  bằng `loadChildren` (mẫu: `features/self-study/self-study.routes.ts`,
  `features/reports/reports.routes.ts`). Route con **không** nằm trong vòng quét
  của `all-pages-health` → mỗi màn con phải có ca trong e2e của nhóm.
- **Slug URL tiếng Anh kebab-case = tên thư mục.** URL không mang vai — trừ
  trang chủ: `/home-students` · `/home-teachers` · `/home-parents` (mục 6).
- `route` trong `layouts/main-layout/sidebars/menus/nav-menus.ts` khớp `path` từng ký tự; `id` mục menu =
  slug (spec `layouts/main-layout/sidebars/menus/nav-menus.spec.ts` gác).

---

## 6. Chia quyền theo vai

Vai: `student` · `teacher` · `parent` (`shared/models/user-role.ts`).

```ts
// onluyenv4.routes.ts — mỗi route trong khung
{ path: 'reports', canMatch: [roleGuard(['teacher'])], loadChildren: … },
{ path: 'classes', canMatch: [roleGuard(['student', 'teacher'])], … },

// màn khác HẲN theo vai — màn cha + route con theo vai (features/home/home.routes.ts):
{ path: '', component: Home, children: [
  { path: '', pathMatch: 'full', redirectTo: () => HOME_SLUGS[inject(AuthService).role()] },
  { path: 'home-students', canMatch: [roleGuard(['student'])], loadComponent: … home-student },
  { path: 'home-teachers', canMatch: [roleGuard(['teacher'])], component: PlaceholderPage, … },
]}
```

- `canMatch` chứ không `canActivate`: route không khớp thì Router thử route kế
  tiếp → cùng một URL mở được màn khác nhau theo vai.
- `ROLE_GUARD_ENABLED = false` trong `core/guards/role.guard.ts` cho tới khi có đăng
  nhập thật — hiện vai luôn là học sinh, bật lên là giáo viên không vào được
  `/reports`.
- Vai của từng route lấy đúng theo `nav-menus.ts`. Spec đối chiếu (`sidebars/menus/nav-menus.spec.ts`): mọi mục menu
  của vai X trỏ tới route mà X được vào.
- Màn **khác hẳn theo vai** → màn cha `pages/<feature>/` chỉ có
  `<router-outlet>`, `<feature>.routes.ts` chuyển `''` sang màn của vai hiện
  tại, mỗi vai một trang `pages/<feature>-<vai>/` ở URL riêng có `canMatch`
  đúng vai (mẫu `features/home/`: `pages/home/` + `pages/home-student/`).
  Màn **giống nhau, khác vài chỗ** → một component tự đọc `AuthService.role()`.

---

## 7. Luồng khi có màn mới

### Chọn chỗ đặt

```
Thứ cần thêm
├─ trang ngoài khung (chưa đăng nhập)?   → features/auth/pages/<màn>/   (dưới auth-layout)
├─ phần khung (header, menu)?            → layouts/main-layout/<phần>/
├─ giao diện dùng ở ≥ 2 feature?         → shared/components/<tên>/
├─ KHÔNG phải component → theo NỘI DUNG file (bảng mục 3):
│     guard → core/guards · HttpInterceptorFn → core/interceptors
│     *.service / *.store → core/services · import .json → core/data
│     @Pipe → shared/pipes · @Directive → shared/directives
│     export hàm → shared/utils · chỉ kiểu/hằng → shared/models
└─ màn nghiệp vụ → features/<feature>/
      ├─ feature chưa có → features/<feature>/<feature>.routes.ts
      │                    + dòng loadChildren trong onluyenv4.routes.ts
      ├─ màn             → features/<feature>/pages/<màn>/<màn>.ts|html|spec.ts
      ├─ mảnh của 1 màn  → features/<feature>/pages/<màn>/<mảnh>/
      ├─ mảnh ≥ 2 màn    → features/<feature>/components/<mảnh>/
      └─ khác HẲN theo vai → màn cha pages/<feature>/ + pages/<feature>-<vai>/ (mẫu features/home/)
```

### Tạo khung bằng script — không tạo tay

```bash
npm run new:onluyenv4 -- <feature> <màn>                    # trang: features/<feature>/pages/<màn>/
npm run new:onluyenv4 -- <feature> <mảnh> --parent <màn>    # mảnh của 1 màn
npm run new:onluyenv4 -- <feature> <mảnh> --shared          # mảnh ≥ 2 màn: features/<feature>/components/
```

Script sinh bộ ba tên trần (class, selector `app-<tên>`, OnPush, `templateUrl`,
spec tạo được), sinh `<feature>.routes.ts` nếu feature mới, **in** dòng route
cần dán (không tự sửa route gốc — phải chọn vai), không ghi đè thư mục đã có,
và chạy guard ở cuối.

### 8 bước

| #   | việc                                                                                                                                                                                | xong khi                         |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| 1   | Tách nhánh `future/onluyenv4/<slug>` từ `master`                                                                                                                                    | đang ở nhánh mới                 |
| 2   | **Nghiên cứu**: đọc trọn Figma (mọi khung, trạng thái); mỗi khối tìm `ol-*`, đọc API thật; grep xem phần nào đã có                                                                  | có bảng khối → `ol-*`            |
| 3   | **Chốt**: chép `pages/_template.md` → `pages/<slug>.md`, điền route + vai, cây file theo cây quyết định trên, JSON, bảng olkit, responsive                                          | **người dùng duyệt**, chưa code  |
| 4   | `npm run new:onluyenv4 -- <feature> <màn>` (+ `--parent` / `--shared` cho từng mảnh)                                                                                                | `check:onluyenv4-structure` xanh |
| 5   | `core/data/<màn>.json` + `shared/models/<màn>.types.ts` + `core/data/<màn>-data.ts` (+ spec)                                                                                        | spec bộ đọc xanh                 |
| 6   | Dựng giao diện bằng `ol-*` (mục 8); hàm thuần vào `shared/utils/`; spec viết cùng lượt                                                                                              | build + spec xanh                |
| 7   | **Nối route**: dán dòng script in ra vào `onluyenv4.routes.ts` (thay `PlaceholderPage`) với `canMatch: [roleGuard([...])]`; `nav-menus.ts` khớp; e2e `e2e/onluyenv4-<slug>.spec.ts` | vào được từ menu                 |
| 8   | **Kiểm** (mục 11) + đo 7 mốc; điền mục 5–8 tài liệu màn; `README.md` sang "Đã dựng", xoá khỏi `pages/not-built.md`; commit; **hỏi rồi mới merge**                                   | báo số thật                      |

Ví dụ thêm Tự luyện vào nhóm Tự học:

```bash
npm run new:onluyenv4 -- self-study practice
# dán vào features/self-study/self-study.routes.ts:  { path: 'practice', loadComponent: … }
```

- `docs/pages/self-study-practice.md`. Cột môn `subject-list` đang là mảnh của
  `pages/tests/`; khi `practice` cũng dùng → dời lên `features/self-study/components/subject-list/`.
  Dùng lại `shared/models/subject.types.ts`, `core/data/subjects.json`.

---

## 8. Giao diện 100% olkit

- Mọi phần tử dùng component `ol-*`: nút, ô nhập, chọn, bảng, thẻ, tab,
  dropdown, modal, badge, icon, khung xương, rỗng, biểu đồ…
- Không tự dựng bằng `<button>`, `<input>`, `<select>`, `<table>` thô hay
  `<div>` giả component khi olkit đã có.
- **olkit thiếu** → ghi vào `pages/<slug>.md` mục "Còn nợ" và **báo người dùng**
  trước khi làm tạm. Không sửa `projects/olkit/`.
- Ghép nhiều component olkit là đúng; dựng lại thứ `ol-*` đã có là sai.

| việc cần làm          | dùng                                                          |
| --------------------- | ------------------------------------------------------------- |
| bảng dữ liệu          | `ol-table` + `ol-table-row` + `ol-pagination`                 |
| không có dữ liệu      | `ol-empty` hoặc `app-page-state`                              |
| thanh tiến trình có % | `ol-progress`                                                 |
| thanh tải đỉnh trang  | `ol-progress-bar-top` — **đã đặt sẵn ở khung**                |
| lớp phủ chặn thao tác | `ol-loading-overlay` — **đã đặt sẵn ở khung**                 |
| hộp xác nhận          | `DialogService.confirm()` — **đừng tự đặt `ol-alert-dialog`** |
| thông báo nổi         | `NotifyService`                                               |
| hộp thoại nội dung    | `ol-modal` (+ `ol-modal-header` · `ol-modal-footer`)          |
| ngăn kéo · menu thả   | `ol-drawer` · `ol-dropdown`                                   |
| tab · đường dẫn       | `ol-tabs` + `ol-tab-item` · `ol-breadcrumb`                   |
| nhãn · icon bọc nền   | `ol-badge` · `ol-icon-shape`                                  |
| biểu đồ               | `ol-chart` (không có trục kép — xem `pages/reports.md`)       |
| ô nhập / chọn / ngày  | `ol-input` · `ol-select` · `ol-datepicker`                    |

Màn dựng trước luật này còn phần tự dựng (thẻ khám phá, nút lọc môn ở trang
chủ; biểu đồ cột kép, phổ điểm ở báo cáo) — ghi trong tài liệu từng màn.

---

## 9. Service dùng chung (`core/services/`)

| service          | làm gì                                                      | gọi thế nào                                 |
| ---------------- | ----------------------------------------------------------- | ------------------------------------------- |
| `AuthService`    | vai hiện tại, menu, tên hiển thị, chữ cái đầu               | đọc `role()` · `config()` · `displayName()` |
| `DialogService`  | hộp xác nhận — MỘT hộp đặt sẵn ở khung                      | `await dialog.confirm({ heading, … })`      |
| `LoadingService` | lớp phủ chặn thao tác; thanh tải đỉnh tự chạy theo router   | `block('Đang lưu…')` / `unblock()`          |
| `NotifyService`  | toast góc trên phải, lỗi không tự tắt                       | `success` · `error` · `warning` · `info`    |
| `StreakService`  | chuỗi ngày học (header + `/streak`), đồng bộ                | `streakCount()` · `days()` · `history()`    |
| `StorageService` | bọc `localStorage`, tiền tố `onluyenv4.`, không bao giờ ném | `get` · `set` · `remove`                    |
| `ApiService`     | CRUD quanh `environment.apiUrl` — CHƯA màn nào dùng         | `get` · `post` · `put` · `delete`           |

`ApiService` không `providedIn: 'root'`: `HttpClient` + `authInterceptor`
(gắn `Bearer` từ `StorageService`) + `errorInterceptor` (401 → xoá token, về
`/onluyenv4/login`) chỉ cấp ở route gốc `ONLUYENV4_ROUTES`, không ở
`app.config.ts` của docs app. Inject `ApiService` ở chỗ khác ngoài khu này sẽ lỗi.

---

## 10. Responsive

Mọi màn dùng được ở **mọi bề ngang 320–1920px**.

| mốc        | bề ngang    | khung app                                                   |
| ---------- | ----------- | ----------------------------------------------------------- |
| điện thoại | 320–767px   | không menu trái, navbar đáy, cột nội dung ≈ bề ngang − 32px |
| tablet     | 768–1023px  | menu trái hiện, cột nội dung chỉ còn ~434–690px             |
| laptop     | 1024–1439px | menu trái 270px, header đủ ô ID                             |
| desktop    | ≥ 1440px    | cột nội dung ≥ 1106px                                       |

- Ngưỡng trong trang theo **bề ngang khối** (`@container`) hoặc `lg:`, không
  `sm:`/`md:` của cửa sổ — ở 768px menu trái vừa hiện, cột nội dung **hẹp đi**.
- Bảng rộng cuộn ngang **trong** khối. Đích bấm tối thiểu 24px.
- **Đo trước khi báo xong** ở 320 · 375 · 768 · 1024 · 1280 · 1440 · 1920px:
  tràn ngang = 0px, không nút nào ra ngoài khung. In `location.port` và
  `location.pathname` trong phép đo.

---

## 11. Guard và kiểm trước khi gửi

Guard `npm run check:*` soi module:

1. Tên định danh và tên file tiếng Anh, chú thích tiếng Việt.
2. Không màu thô (`bg-gray-100`, hex) — chỉ token ngữ nghĩa.
3. Không `rounded-xl` / `rounded-2xl` / `rounded-3xl` — dùng `rounded-md` / `rounded-lg`.
4. Không `dark:text-white` cạnh token ngữ nghĩa.
5. Không trùng `[class.X]` trên một thẻ.
6. Không trộn lớp tĩnh với `[class.X]` cùng nhóm thuộc tính — gộp `computed()`.
7. Chú thích HTML đặt TRƯỚC thẻ mở.
8. Nút chỉ có icon phải có `aria-label`.
9. Không `[value]` trên `<select>`.
10. Chỉ dùng tên icon tra được, có tiền tố bộ — guard quét cả chú thích.
11. Không để `[class]=""` rỗng.
12. Cấu trúc thư mục: cây gốc, bộ ba tên trần, `features/<x>/` chỉ có
    `routes · pages/ · components/`, file không phải giao diện xếp theo nội dung
    (mục 3), spec cạnh file, phụ thuộc một chiều — `npm run check:onluyenv4-structure`.

Luật **không có guard gác** (build vẫn xanh khi phạm):

- Không ghép class Tailwind lúc chạy (`bg-[${x}]`, `grid-cols-${n}`) — không sinh CSS.
- `[class.@[640px]:hidden]` không chạy — Angular cắt tên class ở ký tự đặc biệt; gộp vào chuỗi `computed()`.
- Không truyền thuộc tính mà component không có (`size="md"` tĩnh).
- `ol-pagination` có host `block w-full` — không đặt trong hàng flex cùng thứ khác, dùng grid `1fr auto 1fr`.
- `ol-button` không có `fullWidth` — dùng `class="w-full [&>button]:w-full"`.
- Không viết chuỗi trong `[name]="'…'"` ở template — guard icon coi là tên icon.
- Icon tự đăng ký (`OlIconService.register`) guard không biết: sinh tên trong file `*.icons.ts`; đăng ký bằng `provideEnvironmentInitializer` của route (mẫu `self-study.routes.ts`).
- SVG xuất từ Figma có thể kèm nền canvas `#F5F5F5`, id trùng giữa icon, cả lớp chữ/thẻ chung symbol — mở ra đọc trước khi dùng.

```bash
npm run check:onluyenv4-structure   # cấu trúc thư mục — chạy TRƯỚC, sai chỗ là đỏ
npm run build
npx ng test olkit-source --watch=false --include 'src/app/modules/onluyenv4/**/*.spec.ts'
npx playwright test e2e/all-pages-health.spec.ts e2e/onluyenv4-*.spec.ts

for g in $(grep -o '"check:[a-z:-]*"' package.json | tr -d '"' | sort -u); do
  npm run "$g" >/dev/null 2>&1 || echo "✗ $g"
done
```

Chạy thật rồi mới ghi số; đừng chép số trong tài liệu.

---

## 12. Lệch Figma chung

**Màu brand**: Figma `#155dfc` (xanh dương rực), code dùng token brand olkit
`#5168ac` (xanh xám) — giữ MỘT sắc xanh cho toàn app. Còn nợ: hỏi thiết kế hệ
brand nào chuẩn. **Đừng tự đổi sang `#155dfc`.**

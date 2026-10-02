# Cấu trúc onluyenv4 — luật chung

Áp dụng cho **mọi** màn trong `src/app/modules/onluyenv4/`. Luật riêng từng màn
ở [`pages/`](pages/); bảng URL ở [README.md](README.md).

Cấu trúc theo mẫu `src/app/modules/demo-v4/` (commit `c2a29c9`, 2026-10-01):
`auth/ · common/ · components/ · layouts/ · modules/`.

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
├── onluyenv4.routes.ts        MỤC LỤC URL cấp một (mục 5)
├── CLAUDE.md                  luật cho Claude Code (không lên git)
├── docs/                      README · structure (file này) · pages/
│
├── auth/                      CHẶN QUYỀN
│   ├── role.guard.ts             roleGuard([...vai]) cho canMatch — đang TẮT (mục 6)
│   └── leave-player.guard.ts     canDeactivate: rời màn làm bài khi chưa nộp → hỏi
│
├── common/                    MỌI THỨ KHÔNG PHẢI GIAO DIỆN — xếp theo NỘI DUNG file (mục 3)
│   ├── models/                   CHỈ kiểu + hằng: *.types.ts · user-role · nav-menus
│   │                                · explore-tones · subject.icons
│   ├── data/                     JSON + file import JSON: *.json · *-data.ts · *-builder.ts
│   ├── functions/                hàm thuần: date · countdown · report-format · test-query
│   │                                · test-status · subject-key
│   ├── services/                 @Injectable *.service.ts: current-user · dialog · loading
│   │                                · notify · streak
│   └── stores/                   @Injectable *.store.ts giữ trạng thái phiên: test-session
│
├── components/                GIAO DIỆN DÙNG CHUNG ≥ 2 màn, không trạng thái
│   ├── page-header/              tiêu đề · mô tả · slot [breadcrumb] · [actions]
│   ├── page-state/               vùng rỗng / lỗi
│   ├── placeholder-page/         "Đang xây dựng" cho route chưa dựng
│   └── forbidden-page/           "Không có quyền vào trang này"
│
├── layouts/                   KHUNG APP — mọi vai thấy (theo demo-v4/layouts/)
│   ├── layout.component.*        khung: trạng thái chung · <router-outlet> · 3 phần tử đặt một lần
│   ├── sidebar/                  menu trái + nút thu gọn (từ md)
│   ├── headerbar/                thanh trên
│   │   └── streak-menu/          bảng thả xuống của nút lửa
│   └── mobile-sidebar/           navbar đáy + tấm menu (dưới md)
│
└── modules/                   MÀN THEO CHỨC NĂNG
    ├── login/                    /login (ngoài khung)            login.component.*
    ├── home/                     /  — màn cha, chuyển sang trang chủ theo vai
    │   ├── home.ts|html|spec.ts      chỉ <router-outlet>
    │   ├── home.routes.ts            HOME_ROUTES: '' → home-<vai>s, canMatch từng vai
    │   └── home-student/         /home-students                  home-student.component.*
    │                                (home-teacher/ … khi dựng; nay là trang chờ)
    ├── streak/                   /streak                         streak.component.*
    ├── self-study/               NHÓM nhiều màn
    │   ├── self-study.routes.ts
    │   ├── subject-list/         cột môn — mảnh ≥ 2 màn con của nhóm dùng
    │   └── tests/                /self-study/tests/…             tests.component.* + test-player/ + mảnh
    └── reports/                  /reports                        reports.component.*
```

Phụ thuộc chỉ đi một chiều: `modules/` → `layouts/` · `components/` · `common/`
· `auth/`. **Không** ngược lại: khung và phần dùng chung không import từ màn.

---

## 3. Khuôn một component và một màn

### Một component = một thư mục, đủ bộ ba

Giống thư viện (`projects/olkit/src/lib/alert/`) và `demo-v4`:

```
<tên>/
├── <tên>.component.ts        LOGIC: input/output/computed, xử lý sự kiện — không chuỗi template
├── <tên>.component.html      GIAO DIỆN: chỉ template
└── <tên>.component.spec.ts   TEST
```

- **Tên file = tên thư mục** (`streak/streak.component.ts`, không
  `streak/streak-page.component.ts`). Class `<Tên>Component`, selector `app-<tên>`.
- **Không `template:` inline** — kể cả template ba dòng.
- **Mỗi thư mục một component.** Mảnh con là thư mục con trực tiếp của màn.
- File thứ tư `<tên>.component.css` CHỈ khi Tailwind không làm được (`::before`,
  `@keyframes`, `:host-context`). Hiện có 4: `layout`, `home-hero`,
  `explore-card`, `trending-tests`.
- Áp cho mọi chỗ: `layouts/`, `components/`, màn và mảnh trong `modules/`.
- Ngoại lệ tên: màn cha chỉ có `<router-outlet>` đặt `<tên>.ts|html|spec.ts`
  không đuôi `.component` (`modules/home/home.ts`, như `demo-v4/layouts/layout.ts`).

### File không phải component — xếp theo NỘI DUNG, không theo cảm nhận

Xét theo thứ tự, gặp dòng nào khớp trước thì dừng. Guard
`npm run check:onluyenv4-structure` kiểm đúng bảng này.

| file chứa gì                                               | đặt ở               | tên                                  | cần spec          |
| ---------------------------------------------------------- | ------------------- | ------------------------------------ | ----------------- |
| `@Component`                                               | thư mục component   | `<tên>.component.ts`                 | có                |
| guard (`CanMatchFn` · `CanActivateFn` · `CanDeactivateFn`) | `auth/`             | `<x>.guard.ts`                       | có                |
| `@Injectable` giữ trạng thái phiên                         | `common/stores/`    | `<x>.store.ts`                       | có                |
| `@Injectable` còn lại                                      | `common/services/`  | `<x>.service.ts`                     | có                |
| import file `.json` (đọc / sinh dữ liệu mẫu)               | `common/data/`      | `<màn>-data.ts` · `<màn>-builder.ts` | có nếu export hàm |
| export hàm, KHÔNG import JSON                              | `common/functions/` | `<màn>-<việc>.ts`                    | có                |
| chỉ `interface` · `type` · `enum` · hằng                   | `common/models/`    | `<màn>.types.ts` …                   | không             |

- **Kiểu dùng ở file khác** → khai ở `common/models/<màn>.types.ts`, không
  export từ file hàm / service / guard rồi import chéo.
- **Spec luôn CẠNH file nó kiểm**, cùng tên — không gom vào thư mục khác.
- **Phụ thuộc một chiều** `common → auth → components → layouts → modules`:
  file chỉ import từ tầng của mình hoặc tầng dưới (spec được miễn).
- Không chắc một file thuộc đâu → chạy guard, nó nói đúng thư mục.

### Một màn — PHẲNG như `demo-v4`

Thư mục màn chỉ có bộ ba file của màn và **thư mục con** — không lớp
`components/`, `data/`, `models/`, `services/`, `shared/` bên trong
(mẫu: `demo-v4/modules/school/teachers/assignments/`).

```
modules/<chức-năng>/[<màn-con>/]
├── <tên>.component.ts|html|spec.ts    component chính — ở GỐC thư mục màn, <tên> = tên thư mục
├── <mảnh>/                             mảnh CHỈ màn này dùng — thư mục con trực tiếp, đủ bộ ba
├── <trang-con>/                        trang con có route (nếu có) — cũng đủ bộ ba
└── <nhóm>.routes.ts                    chỉ ở thư mục nhóm có route con

common/                                 phần KHÔNG phải giao diện của màn
├── models/<màn>.types.ts               kiểu dữ liệu của màn
├── models/<màn>-data.ts                đọc data/<màn>.json → kiểu, đổi độ lệch thời gian
├── models/<logic>.ts                   logic thuần (định dạng, bộ lọc ↔ URL, bộ sinh…)
├── data/<màn>.json                     MỘT file dữ liệu mẫu của màn
└── services/<x>.ts                     chỉ LOGIC có trạng thái (phiên làm bài, đếm ngược)
                                        — KHÔNG service lấy dữ liệu
```

Đặt tên file trong `common/` theo màn (`report-*`, `test-*`, `home-*`) để nhìn
là biết của màn nào. Mảnh giao diện dùng ở ≥ 2 màn con của một nhóm → thư mục
con của nhóm (`self-study/subject-list/`); ở ≥ 2 nhóm → `components/`.

Tên file, class, selector giữ kiểu Angular hiện có: `*.component.ts`,
`XxxComponent`, `app-xxx`. Tên định danh tiếng Anh, chú thích tiếng Việt.

---

## 4. Dữ liệu mẫu — mỗi màn một JSON

Module **không có tầng API** (gỡ 2026-10-01). Dữ liệu là JSON đọc đồng bộ.

- **Mỗi màn một** `common/data/<màn>.json`; nhóm nhiều màn thêm một JSON dùng
  chung (`subjects.json`); khung ở `common/data/layout.json`.
- **Mốc thời gian ghi ĐỘ LỆCH**, không ghim ngày: `minutesAgo`, `timeEndInHours`,
  luật sinh ngày… — ghim `2026-09-18` thì tháng sau mọi bài "Quá hạn", ô "hôm
  nay" không bao giờ sáng. Đổi ra ngày thật bằng `common/functions/date.ts`.
- **Danh sách lớn SINH ra** từ dữ liệu gốc bằng hàm thuần trong `common/models/`
  (412 đề Toán, báo cáo 8 lớp × 6 kỳ) — không viết tay từng dòng. Sinh theo chỉ
  số hoặc có hạt, **không** `Math.random()`: tải lại phải ra cùng dữ liệu.
- HTML (đề bài) để nguyên chuỗi trong JSON.
- Component **không import JSON trực tiếp** — đi qua `common/models/<màn>-data.ts` để
  có kiểu và một chỗ để đổi khi nối backend.
- Mẫu phủ **đủ mọi trạng thái** (8 trạng thái bài tập, 3 trạng thái đề…) —
  thiếu một trạng thái là nhánh hiển thị đó không ai thấy.
- Không có trạng thái "đang tải" / "lỗi mạng"; giữ trạng thái **rỗng** (bộ lọc
  không ra kết quả, đề không tồn tại).
- Bản đồ tính năng cố định của app (ví dụ sáu thẻ khám phá) là **mã**, để trong
  component — không phải dữ liệu mẫu.

Nối backend sau này: thêm service lấy dữ liệu, `common/models/<màn>-data.ts` đổi sang
gọi service; component đọc qua `computed()` nên không phải sửa nhiều.

---

## 5. Route

- **Mọi `path` cấp một khai ở `onluyenv4.routes.ts`**, dạng object `{ path: … }`
  đầy đủ. Bộ rà `e2e/routes.ts` quét chữ `path:` trong file này rồi
  `e2e/all-pages-health.spec.ts` mở từng trang — tách ra file khác hoặc gói vào
  hàm tiện ích thì trang mới nằm ngoài vòng kiểm mà không ai biết.
- Route con của một nhóm (màn con, `:id`) khai trong `<nhóm>.routes.ts`, nạp
  bằng `loadChildren` (mẫu: `modules/self-study/self-study.routes.ts`,
  `modules/reports/reports.routes.ts`). Route con **không** nằm trong vòng quét
  của `all-pages-health` → mỗi màn con phải có ca trong e2e của nhóm.
- **Slug URL tiếng Anh kebab-case = tên thư mục.** URL không mang vai — trừ
  trang chủ: `/home-students` · `/home-teachers` · `/home-parents` (mục 6).
- `route` trong `common/models/nav-menus.ts` khớp `path` từng ký tự; `id` mục menu =
  slug (spec `auth/role.guard.spec.ts` gác).

---

## 6. Chia quyền theo vai

Vai: `student` · `teacher` · `parent` (`common/models/user-role.ts`).

```ts
// onluyenv4.routes.ts — mỗi route trong khung
{ path: 'reports', canMatch: [roleGuard(['teacher'])], loadChildren: … },
{ path: 'classes', canMatch: [roleGuard(['student', 'teacher'])], … },

// màn khác HẲN theo vai — màn cha + route con theo vai (modules/home/home.routes.ts):
{ path: '', component: HomeComponent, children: [
  { path: '', pathMatch: 'full', redirectTo: () => HOME_SLUGS[inject(CurrentUserService).role()] },
  { path: 'home-students', canMatch: [roleGuard(['student'])], loadComponent: … home-student },
  { path: 'home-teachers', canMatch: [roleGuard(['teacher'])], component: PlaceholderPageComponent, … },
]}
```

- `canMatch` chứ không `canActivate`: route không khớp thì Router thử route kế
  tiếp → cùng một URL mở được màn khác nhau theo vai.
- `ROLE_GUARD_ENABLED = false` trong `auth/role.guard.ts` cho tới khi có đăng
  nhập thật — hiện vai luôn là học sinh, bật lên là giáo viên không vào được
  `/reports`.
- Vai của từng route lấy đúng theo `nav-menus.ts`. Spec đối chiếu: mọi mục menu
  của vai X trỏ tới route mà X được vào.
- Màn **khác hẳn theo vai** → màn cha `<chức-năng>.ts|html|spec.ts` chỉ có
  `<router-outlet>`, `<chức-năng>.routes.ts` chuyển `''` sang màn của vai hiện
  tại, mỗi vai một thư mục con `<chức-năng>-<vai>/` ở URL riêng có `canMatch`
  đúng vai (mẫu `modules/home/`). Màn **giống
  nhau, khác vài chỗ** → một component tự đọc
  `CurrentUserService.role()`.

---

## 7. Luồng khi có màn mới

### Chọn chỗ đặt

```
Màn mới
├─ ngoài khung (chưa đăng nhập)?             → modules/<slug>/        (như login)
├─ phần khung mọi vai thấy (header, menu)?   → layouts/<phần>/
├─ giao diện dùng lại ≥ 2 màn?               → components/<tên>/
├─ kiểu, JSON, hàm thuần, service (kể cả của MỘT màn)? → common/models|data|services|functions/
└─ màn nghiệp vụ                             → modules/<chức-năng>/
     ├─ thuộc nhóm đã có?   → modules/<chức-năng>/<màn-con>/
     │                         (mảnh ≥ 2 màn con dùng chung → modules/<chức-năng>/<mảnh>/;
     │                          nhóm đang phẳng có màn thứ 2 → tách màn cũ vào
     │                          thư mục con + thêm <chức-năng>.routes.ts)
     ├─ khác hẳn theo vai?  → modules/<chức-năng>/<chức-năng>-<vai>/
     └─ còn lại             → modules/<chức-năng>/
```

### 8 bước

| #   | việc                                                                                                                                                                                          | ra cái gì         |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| 1   | Tách nhánh `future/onluyenv4/<slug>`                                                                                                                                                          | nhánh             |
| 2   | **Nghiên cứu**: đọc trọn Figma (mọi khung, trạng thái); với từng phần tử tìm component olkit, đọc API thật                                                                                    | ghi chú           |
| 3   | **Chốt**: chép `pages/_template.md` → `pages/<slug>.md`, điền mục 1–4 (route + vai, cây file, cấu trúc `<màn>.json`, bảng component olkit, bảng responsive) → **người dùng duyệt**, chưa code | tài liệu đã duyệt |
| 4   | Tạo thư mục theo khuôn mục 3                                                                                                                                                                  | khung thư mục     |
| 5   | `common/data/<màn>.json` + `common/models/<màn>.types.ts` + `common/models/<màn>-data.ts`                                                                                                     | dữ liệu mẫu       |
| 6   | Dựng component bằng olkit (mục 8), test viết cùng lượt                                                                                                                                        | màn chạy được     |
| 7   | **Nối route**: `onluyenv4.routes.ts` (hoặc `<nhóm>.routes.ts`) thay `PlaceholderPageComponent`, kèm `canMatch: [roleGuard([...])]`; `nav-menus.ts` khớp; ca e2e                               | vào được từ menu  |
| 8   | **Kiểm** (mục 11) + đo 7 mốc; điền mục 5–8 tài liệu màn; chuyển dòng trong `README.md` sang "Đã dựng", xoá khỏi `pages/not-built.md`; hỏi rồi merge                                           | màn xong          |

Ví dụ thêm Tự luyện: `modules/self-study/practice/` + dòng `'practice'` trong
`self-study.routes.ts` + `docs/pages/self-study-practice.md`, dùng lại
`self-study/subject-list/`, `common/models/subject-*.ts`, `common/data/subjects.json`.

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

## 9. Service dùng chung (`common/services/`)

| service              | làm gì                                                    | gọi thế nào                                 |
| -------------------- | --------------------------------------------------------- | ------------------------------------------- |
| `CurrentUserService` | vai hiện tại, menu, tên hiển thị, chữ cái đầu             | đọc `role()` · `config()` · `displayName()` |
| `DialogService`      | hộp xác nhận — MỘT hộp đặt sẵn ở khung                    | `await dialog.confirm({ heading, … })`      |
| `LoadingService`     | lớp phủ chặn thao tác; thanh tải đỉnh tự chạy theo router | `block('Đang lưu…')` / `unblock()`          |
| `NotifyService`      | toast góc trên phải, lỗi không tự tắt                     | `success` · `error` · `warning` · `info`    |
| `StreakService`      | chuỗi ngày học (header + `/streak`), đồng bộ              | `streakCount()` · `days()` · `history()`    |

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
12. Cấu trúc thư mục: bộ ba component, thư mục giao diện không có lớp
    `components/ data/ models/…`, `common/` xếp theo nội dung (mục 3), spec
    cạnh file, phụ thuộc một chiều — `npm run check:onluyenv4-structure`.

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

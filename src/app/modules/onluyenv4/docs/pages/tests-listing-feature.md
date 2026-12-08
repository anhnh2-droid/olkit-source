# PRD: Trang danh sách đề kiểm tra (Kiểm tra — Tự học)

|                   |                                                                                                                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tính năng**     | Trang danh sách đề kiểm tra — học sinh tìm đề, lọc đề, mở đề để làm / làm tiếp / xem kết quả                                                                                       |
| **Route**         | `/onluyenv4/self-study/tests` · `/onluyenv4/self-study/tests/:subjectId`                                                                                                           |
| **Vai trò**       | Học sinh (`student`, `roleGuard`)                                                                                                                                                  |
| **Trạng thái**    | Đã xây dựng (theo ảnh production `ol-kit.onluyen.vip/onluyenv4/self-study/tests` user gửi 2026-11-25). Doc này là PRD mô tả lại tính năng để dev code/bảo trì                      |
| **Doc liên quan** | Bản mobile: `tests-listing-mobile.md` · Màn làm bài + kết quả: `exam-stitch-spec.md`, `exam-overview-spec.md`, `exam-result-v2-spec.md` · Tài liệu kỹ thuật: `self-study-tests.md` |

## 1. Bối cảnh & vấn đề

Học sinh vào mục Kiểm tra để tìm một đề phù hợp với môn, tỉnh, nhóm đề
mình cần ôn — rồi làm ngay, làm tiếp đề đang dở, hoặc xem lại kết quả đề
đã làm. Trước đây học sinh phải hỏi giáo viên / tìm đề rời rạc; trang này
tập trung toàn bộ đề kiểm tra vào một chỗ, tìm được trong vài thao tác,
trạng thái từng đề nhìn là biết (chưa làm / đang làm / đã làm).

Nguồn thiết kế: Figma `OckDRYqRuFcR2w0itFWLS6`, trang `8:3` "↳ Tự học" —
lưới thẻ `458:35089`, bảng + modal `438:13582`, modal hướng dẫn `452:22029`,
hero `458:35094`, cột môn `458:35096`, hàng lọc `458:35112`, popover tỉnh
`475:8053`, popover nhóm đề `452:17058`. Figma chỉ có bản 1440px; bản hẹp
theo §6.3.

## 2. Mục tiêu & không làm

### Mục tiêu

- G1. Học sinh tìm được đề cần làm trong tối đa 3 thao tác (chọn môn →
  lọc/tìm → mở đề).
- G2. Nhìn một glance biết đề nào chưa làm / đang làm dở / đã làm, và nút
  cần bấm tiếp theo là gì.
- G3. Đề đang làm dở luôn hiện ở đầu trang, bấm một nút là làm tiếp.
- G4. Mọi trạng thái xem (môn + bộ lọc + trang) đều chia sẻ được bằng link,
  tải lại trang không mất.

### Không làm (ngoài phạm vi PRD này)

- NG1. Màn làm bài và màn kết quả (có PRD/spec riêng: `exam-stitch-spec.md`,
  `exam-overview-spec.md`, `exam-result-v2-spec.md`).
- NG2. Hub `/onluyenv4/self-study` (chưa dựng).
- NG3. API thật — bản này dùng dữ liệu mẫu đồng bộ trong bộ nhớ; chưa có
  trạng thái đang tải / lỗi mạng.
- NG4. In đề thật (màn kết quả hiện chỉ toast "Chưa hỗ trợ in trong bản
  xem trước").
- NG5. Dạng câu Tin học (`typeAnswer=1`) trên web.

## 3. Đối tượng người dùng

| Người dùng                       | Nhu cầu chính                                                            |
| -------------------------------- | ------------------------------------------------------------------------ |
| Học sinh THPT (người dùng chính) | Tìm đề theo môn/tỉnh/nhóm, làm đề, làm tiếp đề dở, xem lại kết quả       |
| (Gián tiếp) Giáo viên            | Không dùng trang này — đề của giáo viên nằm ở route riêng `/assessments` |

**Lối vào trang:**

- Sidebar khung chính: Tự học → Kiểm tra.
- Trang chủ học sinh: dải "Bài kiểm tra thịnh hành", thẻ "Đề thi thử",
  ô "lịch thi" ở hero → đều trỏ `/onluyenv4/self-study/tests`.
- Breadcrumb trong khung: Trang chủ › Tự học › Kiểm tra.

## 4. User stories

- US1. Là học sinh, tôi muốn **chọn môn** rồi thấy ngay danh sách đề của
  môn đó, để không phải lướt qua đề môn khác.
- US2. Là học sinh, tôi muốn **tìm đề theo tên** (gõ không dấu vẫn ra),
  để tìm đúng đề thầy giao.
- US3. Là học sinh, tôi muốn **lọc theo tỉnh / nhóm đề / trạng thái**, để
  chỉ thấy đề mình cần (vd đề cuối kì 1 của An Giang, đề chưa làm).
- US4. Là học sinh đang làm dở một đề, tôi muốn **thấy đề đó ở đầu trang
  và bấm một nút là làm tiếp**, không cần tìm lại.
- US5. Là học sinh, tôi muốn **đổi kiểu xem lưới / bảng** tuỳ thói quen.
- US6. Là học sinh, tôi muốn **gửi link trang đang xem cho bạn** và bạn
  mở ra thấy đúng môn + bộ lọc + trang đó.
- US7. Là học sinh, tôi muốn **biết mỗi đề mất bao lâu** (45′/60′/90′/
  120′) trước khi mở, để chọn đề vừa thời gian mình có.

## 5. Yêu cầu chức năng

### 5.1. Chọn môn (FR-01)

- FR-01.1. 12 môn THPT: Toán, Ngữ văn, Tiếng Anh, Vật lí, Hoá học, Sinh
  học, Lịch sử, Địa lí, Giáo dục kinh tế và Pháp luật, Giáo dục quốc phòng
  và an ninh, Công nghệ, Tin học. Mỗi môn có icon riêng (`mon:<môn>`).
- FR-01.2. Môn nằm trên **đường dẫn**: `/tests/:subjectId`; mỗi môn là một
  liên kết thật (Tab tới được, mở tab mới được). Không có `:subjectId` thì
  hiện môn đầu tiên (Toán).
- FR-01.3. Màn rộng (≥900px bề ngang khối, tương đương cửa sổ ~1280px):
  card `MÔN HỌC` 240px bên trái, môn đang chọn tô active.
- FR-01.4. Màn hẹp: ô chọn môn `ol-select` một dòng (nhãn chỉ là tên môn);
  chọn môn khác thì điều hướng, danh sách về trang 1.
- FR-01.5. Tên môn dài cắt 1 dòng (`truncate`); tên đầy đủ trong `title`
  để rê chuột đọc được. **Không hiện số đề của môn.**

### 5.2. Hero + thẻ "Đề đang làm" (FR-02)

- FR-02.1. Hero: nền **`#DBEAFE`** + hoạ tiết SVG (`test-hero-pattern.svg`,
  đã cắt bỏ lớp chữ/thẻ trong symbol `Watermarks` để chữ không hiện hai
  lần); dark mode `dark:bg-brand-soft`. Eyebrow `KIỂM TRA`, tiêu đề
  `Đề thi sát cấu trúc`, dòng phụ `Hơn 8.000 đề kiểm tra từ các trường và
Sở GD&ĐT.`
- FR-02.2. Có đề đang làm dở → hiện thẻ "Đề đang làm" ở phải hero (≥720px
  bề ngang khối: 2 cột, thẻ rộng 320px; hẹp hơn: thẻ xuống dưới, rộng hết).
  Không có → mascot `test-hero-mascot.svg` thay chỗ card, cùng slot 320px
  ở màn rộng.
- FR-02.3. Thẻ "Đề đang làm" gồm: nhãn `ĐỀ ĐANG LÀM` + dòng
  `{Môn} · còn {X} phút` (số phút in đậm) + tên đề tối đa 2 dòng + thanh
  tiến độ kèm `{đã làm}/{tổng} câu` + nút `Làm tiếp` (màu brand, rộng hết).
- FR-02.4. Bấm `Làm tiếp` → **vào thẳng màn làm bài**, không qua modal
  hướng dẫn.
- FR-02.5. Dữ liệu mẫu: đề `TOANTHPT-0` — "Đề kiểm tra cuối học kì 1 -
  THPT Nguyễn Khuyến - An Giang năm 25-26", môn Toán, đã làm **13/24 câu**,
  còn 42 phút. (Tổng 24 = 22 trắc nghiệm + 2 Đúng/Sai; ảnh production user
  gửi hiện "13/22" — dữ liệu cũ trước khi thêm 2 câu Đúng/Sai.)

### 5.3. Tìm kiếm (FR-03)

- FR-03.1. Ô tìm `Tìm kiếm bài kiểm tra` (icon kính lúp trái,
  `ol-input size="sm"`).
- FR-03.2. Gõ rồi **nhấn Enter** mới lọc (không lọc mỗi phím). **Xoá trắng
  ô thì bỏ lọc ngay**, không bắt nhấn Enter trên ô rỗng.
- FR-03.3. So khớp **không dấu** trên tên đề.

### 5.4. Bộ lọc (FR-04)

- FR-04.1. Ba bộ lọc (dùng `ol-dropdown`):
  - `Tỉnh thành`: popover chip radio 1 hàng — `Mặc định` (= mọi tỉnh) +
    11 tỉnh.
  - `Nhóm đề`: popover chip radio 1 hàng — `Tất cả` + 5 nhóm (giữa kì 1,
    cuối kì 1, giữa kì 2, cuối kì 2, chuyên đề).
  - `Trạng thái`: danh sách chọn — `Tất cả` / `Chưa làm` / `Đang làm` /
    `Đã làm`.
- FR-04.2. Chip đang chọn: nền `brand-softer` (Figma thêm viền navy — lệch
  đã biết). Popover tỉnh/nhóm rộng tối đa `min(48rem, 100vw - 2rem)`, đệm
  16px, có dòng chú thích nhỏ ("Lọc theo tỉnh/thành", "Lọc theo nhóm đề").
- FR-04.3. Màn hẹp: 3 nút lọc cuộn ngang một hàng thay vì xuống dòng.
- FR-04.4. Nút `Xóa bộ lọc` (icon refresh + chữ) chỉ hiện khi đang dùng
  **ít nhất một** bộ lọc (tỉnh, nhóm, trạng thái hoặc chữ tìm — kiểu xem
  không tính); bấm thì xoá hết bộ lọc **kể cả chữ đang gõ dở**, về trang 1.
- FR-04.5. **Đổi bất kỳ bộ lọc nào khác `page` thì về trang 1.**
- FR-04.6. Nút trigger hiện chỉ hiện tên tĩnh ("Tỉnh thành" / "Nhóm đề" /
  "Trạng thái"), chưa hiện giá trị đang chọn — **câu hỏi mở** (§11.1).

### 5.5. Đổi kiểu xem Lưới / Bảng (FR-05)

- FR-05.1. Segmented `Lưới / Bảng` (`ol-segmented`, icon lưới + icon danh
  sách), cùng hàng với ô tìm.
- FR-05.2. Thiết kế: ẩn dưới 640px bề ngang khối (màn hẹp luôn là lưới).
  **Thực tế đo 2026-11-25: vẫn hiện ở 390/360px** vì `OlSegmented` có host
  `[class]` ghi đè class `hidden` của trang — xem `tests-listing-mobile.md`
  §8.1 (chưa quyết cách sửa). Bảng vẫn ẩn <640px nên màn hẹp luôn lưới.
- FR-05.3. Đổi kiểu xem **không** reset trang, không tính là "bộ lọc đang
  dùng".

### 5.6. Lưới thẻ đề (FR-06)

- FR-06.1. Số cột theo bề ngang KHỐI (`@container`): 2 cột <700px (màn bé
  cũng 2 cột, quyết 2026-11-25) · 3 cột ≥700px. Lưới dùng `content-start` để các hàng luôn dồn
  lên đầu. Đang chọn "Bảng" thì lưới ẩn từ 640px (bảng hiện thay); hẹp hơn
  640px thì lưới vẫn hiện.
- FR-06.2. Thẻ đề (`ol-card`, đệm md, bo lg, không bóng, cao hết ô):
  - Nhãn thời lượng: pill bo tròn, cao **21px**, đệm ngang 6px, gap 6px,
    icon đồng hồ 14px, chữ 14px, chữ trắng. Màu **theo thời lượng, bằng token
    nền ngữ nghĩa**: 45′ `bg-success` · 60′ `bg-orange` · 90′ `bg-purple`
    · 120′ `bg-pink`; thời lượng ngoài 4 giá trị này → `bg-dark`. (Trước
    2026-12-08 là bậc 500 emerald/orange/purple/pink/gray — guard
    `check:tokens:docs` không cho bậc số; token không cùng bậc nên 45′ đậm
    hơn, 60′ nhạt hơn bản cũ.)
    Nhãn có `aria-label` "Thời gian làm bài X phút".
  - Tiêu đề: tối đa **3 dòng** (`line-clamp-3`) + chiều cao tối thiểu 3
    dòng (4.5rem) để thẻ cùng hàng cao bằng nhau và nút thẳng hàng.
  - Nút hành động: rộng hết thẻ, nhãn + icon (§5.7).
- FR-06.3. Dữ liệu mẫu sinh theo chỉ số (không random): cứ 7 đề có 1 đề
  "Đã làm", có 1 đề mẫu "Đang làm".

### 5.7. Trạng thái đề → nút hành động (FR-07)

Backend có 8 trạng thái (`enumTestLogStatus`); giao diện gộp về **3 nhãn**:

| Trạng thái (giao diện) | Gồm các giá trị backend                                                              | Nút trên thẻ             | Màu nút                 | Bấm thì                                                           |
| ---------------------- | ------------------------------------------------------------------------------------ | ------------------------ | ----------------------- | ----------------------------------------------------------------- |
| **Chưa làm**           | `Todo` (0), `BackStart` (3), `NotYetStart` (5)                                       | `Làm ngay →`             | secondary               | Mở **modal hướng dẫn**; bấm "Bắt đầu" trong modal mới vào làm bài |
| **Đang làm**           | `Doing` (1)                                                                          | `Tiếp tục →`             | warning, viền (outline) | Vào thẳng màn làm bài (tiếp tục từ câu đang dở)                   |
| **Đã làm**             | `Finish` (2), `CheckPoint` (4), `RetryCheckPoint` (6), `CheckpointAi` (7, đang chấm) | `Xem kết quả` + icon mắt | secondary               | Vào màn kết quả (đề đang chấm thì màn kết quả tự báo "đang chấm") |

- FR-07.1. Đề **đã nộp** trong phiên thì danh sách đổi sang "Đã làm" ngay
  (phiên trong bộ nhớ, xem §7.2).
- FR-07.2. Modal hướng dẫn: `ol-modal` size base 672px, lề 20px, mascot
  160px — chi tiết ở `exam-stitch-spec.md` §3.

### 5.8. Bảng đề (FR-08)

- FR-08.1. Hiện khi chọn "Bảng" **và** bề ngang khối ≥640px. Bảng rộng hơn
  khối thì cuộn ngang **trong khối** (`overflow-x-auto`), trang không cuộn
  ngang.
- FR-08.2. Cột: Tên đề thi (semibold) · Nhóm đề (tên rút gọn: bỏ chữ "Đề"
  đầu, viết hoa chữ đầu; không rõ nhóm thì "—") · Thời gian (icon đồng hồ
  - `45′`) · Trạng thái (badge: Chưa làm gray · Đang làm warning · Đã làm
    success) · nút icon mũi tên phải (ghost, chỉ icon, `aria-label` = "nhãn
    hành động: tên đề").
- FR-08.3. Tiêu đề cột là nút ghost (có icon sắp xếp) — bấm để sắp xếp,
  bấm lại cùng cột thì **đảo chiều**; có `aria-sort` (`ascending` /
  `descending` / `none`). **Sắp xếp chỉ trong trang hiện tại** (không sắp
  trên toàn bộ đề).
- FR-08.4. Bấm hàng/nút mũi tên thì đi theo cùng luật như thẻ (§5.7).

### 5.9. Phân trang (FR-09)

- FR-09.1. Hàng phân trang chỉ hiện khi có ít nhất 1 đề. Màn rộng (≥640px
  bề ngang khối) xếp lưới 3 cột `1fr auto 1fr`: trái `Số lượng xem` + ô
  chọn **20 / 50** đề mỗi trang (mặc định 20) · giữa `ol-pagination` đầy
  đủ số trang · phải dòng `1–20 trong 412` (dạng "từ–đến trong tổng"; 0 đề
  thì `0 đề`).
- FR-09.2. Màn hẹp: phân trang chỉ còn **mũi tên trước/sau**; ô "Số lượng
  xem" và dòng "từ–đến trong tổng" vẫn hiện (dòng tổng căn giữa ở màn hẹp).

### 5.10. Trạng thái rỗng (FR-10)

| Trường hợp                                  | Hiện gì                                                                                           |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Bộ lọc không ra đề                          | `ol-empty` "Không tìm thấy đề phù hợp" + "Thử bỏ bớt bộ lọc hoặc đổi từ khoá." + nút `Xoá bộ lọc` |
| Môn chưa có đề                              | `ol-empty` "Chưa có đề kiểm tra" + "Môn này chưa có đề nào. Chọn môn khác ở danh sách môn học."   |
| Đề không tồn tại (vào thẳng attempt/result) | "Không tìm thấy bài kiểm tra" (màn làm bài / kết quả)                                             |

### 5.11. Trạng thái trên đường dẫn — link chia sẻ được (FR-11)

- FR-11.1. Môn nằm trên đường dẫn; các bộ lọc còn lại nằm trên **query
  string**. Trang chỉ đọc/ghi trạng thái qua đường dẫn — không giữ bản sao
  trong signal riêng — nên tải lại trang, bấm Back, gửi link đều ra đúng
  trang đang xem.
- FR-11.2. Chỉ ghi giá trị **khác mặc định** để link gọn; giá trị lạ (link
  sửa tay, link cũ) về mặc định chứ không ném lỗi — trang vẫn mở được.

| Tham số         | Ý nghĩa                            | Mặc định (không ghi lên link) |
| --------------- | ---------------------------------- | ----------------------------- |
| `province`      | `cityId` tỉnh                      | rỗng = mọi tỉnh               |
| `group`         | mã nhóm đề (`CUOI_HK1`…)           | rỗng = mọi nhóm               |
| `status`        | 0 chưa làm · 1 đang làm · 2 đã làm | rỗng = mọi trạng thái         |
| `q`             | từ khoá, so khớp không dấu         | rỗng                          |
| `page` · `size` | trang · số đề mỗi trang (20 / 50)  | 1 · 20                        |
| `view`          | `table` = bảng                     | lưới                          |

## 6. Trải nghiệm người dùng (UX)

### 6.1. Bố cục

Khung nội dung rộng tối đa **1024px** (`max-w-5xl`), căn giữa. Thứ tự từ
trên xuống:

```
┌─────────────────────────────────────────────────────────┐
│ Hero (§5.2): tiêu đề + thẻ "Đề đang làm" / mascot       │
├──────────────────────┬──────────────────────────────────┤
│ Cột MÔN HỌC (§5.1)   │ Thanh lọc (§5.3–5.5)             │
│ (240px, desktop)     │  ┌─────────────────────────────┐ │
│  · Toán              │  │ Lưới thẻ (§5.6) / Bảng (§5.8)│ │
│  · Ngữ văn           │  │  3 cột · 2 cột              │ │
│  · …                 │  └─────────────────────────────┘ │
│                      │ Phân trang (§5.9)                │
└──────────────────────┴──────────────────────────────────┘
```

### 6.2. Dính khi cuộn (sticky)

- Cột môn học (desktop): `sticky top-0`, tối đa `100vh - 1rem`, cuộn trong
  để màn thấp vẫn tới được môn cuối.
- Ô chọn môn (màn hẹp): dính dưới thanh trên của khung (`max-md:top-16`,
  desktop `top-4`).
- Thanh lọc: dính dưới vùng phía trên nó — màn hẹp `116px` mobile /
  `68px` md+, màn rộng `xl:top-0 xl:pt-4` (nền phủ kín mép trên viewport,
  nội dung vẫn bắt đầu ở 16px ngang hàng sidebar), nền
  `bg-neutral-secondary`, `z-20` (dưới header mobile `z-30`).
- **CẢNH BÁO khi code:** top của thanh lọc dùng mốc **cửa sổ**, KHÔNG dùng
  container query: container gần nhất của nó là `<section>` (≤768px) nên
  `@[900px]` không bao giờ khớp — lỗi này từng làm thanh lọc dính lệch 68px
  ở desktop.

### 6.3. Responsive (ngưỡng theo bề ngang KHỐI, không theo cửa sổ)

Bề ngang cột nội dung ≠ cửa sổ: menu trái của khung hiện từ 768px ăn
~334px; khung tối đa 1024px.

| Ngưỡng khối    | Thay đổi                                                                |
| -------------- | ----------------------------------------------------------------------- |
| < 700px        | Lưới 2 cột                                                              |
| ≥ 640px        | Hiện hàng "Số lượng xem · Lưới/Bảng", bảng dùng được, phân trang đầy đủ |
| ≥ 700px        | Lưới 3 cột                                                              |
| ≥ 720px (hero) | Hero 2 cột, thẻ "Đề đang làm" 320px bên phải                            |
| ≥ 900px        | Cột môn học 240px bên trái (dưới ngưỡng: ô chọn môn)                    |

Theo cửa sổ (đo 2026-09-30): cột môn hiện từ **1280px** (ở 1024px cột nội
dung chỉ ~690px). Bản mobile chi tiết (số đo thật 390/360): xem
`tests-listing-mobile.md`.

### 6.4. Luồng tương tác chính

1. **Mở trang** → môn đầu tiên (Toán), lưới 20 đề đầu, hero hiện thẻ "Đề
   đang làm" nếu có đề dở, không thì mascot.
2. **Đổi môn** → bấm môn ở cột trái (hoặc chọn ở ô chọn môn màn hẹp) →
   đường dẫn đổi sang `/tests/:subjectId`, danh sách + phân trang về trang 1.
3. **Tìm đề** → gõ từ khoá, Enter → lọc; xoá trắng ô → bỏ lọc ngay.
4. **Lọc** → chọn tỉnh / nhóm / trạng thái → danh sách lọc ngay, về trang 1;
   nút `Xóa bộ lọc` hiện khi có bộ lọc đang dùng.
5. **Đổi kiểu xem** → Lưới/Bảng; màn hẹp luôn lưới (bảng ẩn <640px).
6. **Mở đề** → chưa làm: modal hướng dẫn → "Bắt đầu" → màn làm bài; đang
   làm: vào thẳng màn làm bài; đã làm: màn kết quả.
7. **Làm tiếp đề dở** → nút `Làm tiếp` ở hero → thẳng màn làm bài.
8. **Chia sẻ / tải lại / Back** → đường dẫn giữ đúng môn + bộ lọc + trang
   đang xem.

## 7. Dữ liệu

### 7.1. Mô hình

```ts
// shared/models/test.types.ts
enum TestStatus {
  Todo = 0,
  Doing = 1,
  Finish = 2,
  BackStart = 3,
  CheckPoint = 4,
  NotYetStart = 5,
  RetryCheckPoint = 6,
  CheckpointAi = 7,
}

interface TestItem {
  testId: string;
  title: string;
  subjectId: string;
  duration: number; // PHÚT: 45 / 60 / 90 / 120
  status: TestStatus;
  hashtags: string[]; // "tinh:<cityId>" · "nhom:<code>" — để lọc
  isAccess: boolean;
}

interface ResumeTest {
  testId: string;
  title: string;
  subjectName: string;
  answered: number;
  total: number;
  remainingMinutes: number; // số phút còn lại
}

interface TestFilterValues {
  province: string; // "" = mọi tỉnh (lưu cityId dạng chuỗi)
  group: string; // "" = mọi nhóm (mã nhóm, vd "CUOI_HK1")
  status: TestStatus | null; // null = mọi trạng thái (0/1/2)
  q: string; // từ khoá, so khớp không dấu
  page: number; // mặc định 1
  pageSize: number; // 20 / 50, mặc định 20
  view: 'grid' | 'table'; // mặc định 'grid'
}
```

### 7.2. Nguồn dữ liệu (bản xem trước: dữ liệu mẫu, đồng bộ, không có API)

- `core/data/tests.json`: 11 tỉnh, 5 nhóm đề, 11 trường, 4 thời lượng,
  đề mẫu đang làm (`resumeTest`), 24 câu hỏi mẫu dùng chung mọi đề.
- `core/data/subjects.json`: 12 môn + số đề (Toán 412…).
- Đề **sinh** bằng `test-builder.ts` theo chỉ số (không random, không viết
  tay): ~2.500 đề cho 12 môn; tên đề ghép từ trường + nhóm + năm học.
- Tìm kiếm so khớp **không dấu** trên tên đề.
- **Phiên làm bài trong bộ nhớ** (`TestSessionStore`, `@Injectable`):
  trả lời, đi câu khác, quay lại vẫn còn; nộp xong đề chuyển "Đã làm" ở
  danh sách. **Tải lại trình duyệt là mất** — không có máy chủ. Không có
  trạng thái đang tải / lỗi mạng.

## 8. Yêu cầu phi chức năng (NFR)

- NFR-01. **Responsive:** tràn ngang **0px** ở 7 mốc (320 · 375 · 768 ·
  1024 · 1280 · 1440 · 1920px), cả 2 kiểu xem (lưới + bảng); 0 nút ra ngoài
  khung; 0 lỗi console.
- NFR-02. **Hiệu năng:** danh sách tính đồng bộ từ dữ liệu mẫu (không có
  gọi mạng); đổi lọc/tìm phản hồi ngay, không có trạng thái chờ.
- NFR-03. **Trợ năng:** nút đổi kiểu xem có `ariaLabel`; nhãn thời lượng có
  `aria-label`; tiêu đề cột bảng có `aria-sort`; nút mở đề ở bảng có
  `aria-label` kèm tên đề; ô tìm có `ariaLabel`; môn đang chọn có trạng
  thái active rõ.
- NFR-04. **Nhất quán DS:** mọi khối dùng component olkit (`ol-card`,
  `ol-dropdown`, `ol-input`, `ol-segmented`, `ol-pagination`, `ol-empty`,
  `ol-table`, `ol-button`, `ol-badge`); chỉ nhãn thời lượng là span riêng
  (vì `ol-badge` chỉ có 6 màu ngữ nghĩa, không đủ 4 màu theo thời lượng).
- NFR-05. **Chia sẻ được:** mọi trạng thái xem đều nằm trên đường dẫn
  (§5.11) — không trạng thái ẩn chỉ có trong bộ nhớ trang.

## 9. Tiêu chí nghiệm thu (dev + QE kiểm theo checklist này)

- [ ] Route `self-study/tests` và `self-study/tests/:subjectId` mở đúng môn;
      vai trò khác học sinh bị chặn.
- [ ] Hero: nền `#DBEAFE` + hoạ tiết; tiêu đề + dòng phụ đúng chữ; có đề dở
      thì hiện thẻ "Đề đang làm" (đúng tên đề, `13/24 câu`, `còn 42 phút`, nút
      `Làm tiếp` vào thẳng màn làm bài); không có đề dở thì hiện mascot.
- [ ] Cột môn: đủ 12 môn, icon đúng từng môn, môn đang xem active; tên dài
      cắt 1 dòng + `title` đầy đủ; màn hẹp thành ô chọn môn.
- [ ] Tìm kiếm: Enter mới lọc; xoá trắng ô bỏ lọc ngay; tìm không dấu ra đề.
- [ ] Lọc tỉnh / nhóm / trạng thái lọc đúng danh sách; đổi lọc về trang 1;
      `Xóa bộ lọc` chỉ hiện khi có lọc đang dùng và xoá hết (kể cả chữ đang gõ).
- [ ] Lưới: 2 cột < 700px, 3 cột ≥ 700px (bề ngang khối);
      thẻ cùng hàng cao bằng nhau, nút thẳng hàng.
- [ ] Thẻ đề: pill thời lượng đúng màu theo thời lượng (45 emerald · 60
      orange · 90 purple · 120 pink), cao 21px; tiêu đề tối đa 3 dòng; nút đúng
      theo trạng thái (Chưa làm `Làm ngay` secondary · Đang làm `Tiếp tục`
      warning outline · Đã làm `Xem kết quả` + icon mắt).
- [ ] Bảng: chỉ hiện khi chọn "Bảng" và khối ≥ 640px; đủ 4 cột + nút mũi
      tên; bấm tiêu đề cột sắp xếp trong trang, bấm lại đảo chiều, có
      `aria-sort`; bảng rộng thì cuộn ngang trong khối, trang không cuộn ngang.
- [ ] Phân trang: "Số lượng xem" 20/50 đổi đúng số đề mỗi trang; dòng
      `1–20 trong 412` đúng số; màn hẹp phân trang chỉ còn mũi tên.
- [ ] Trạng thái rỗng: lọc không ra đề → "Không tìm thấy đề phù hợp" +
      nút `Xoá bộ lọc`; môn không có đề → "Chưa có đề kiểm tra".
- [ ] Đường dẫn: tải lại trang / Back / gửi link giữ đúng môn + bộ lọc +
      trang; giá trị lạ về mặc định, trang vẫn mở được; chỉ ghi giá trị khác
      mặc định lên link.
- [ ] Modal hướng dẫn: chỉ mở khi bấm đề "Chưa làm"; "Bắt đầu" vào màn làm
      bài; đề đang làm / đã làm không mở modal.
- [ ] Responsive 7 mốc (320 · 375 · 768 · 1024 · 1280 · 1440 · 1920px):
      **0px tràn ngang**, 0 nút ra ngoài khung, 0 lỗi console; cột môn hiện
      từ 1280px.
- [ ] Tràn ngang 0px ở cả 2 kiểu xem (lưới + bảng).

## 10. Rủi ro & lệch đã biết

- R1. Nút Lưới/Bảng hiện trên mobile dù thiết kế ẩn <640px (nguyên nhân +
  hướng sửa: `tests-listing-mobile.md` §8.1) — chờ quyết.
- R2. Chip lọc đang chọn chỉ có nền `brand-softer`, Figma thêm viền navy.
- R3. Tên môn dài bị cắt 1 dòng (Figma 2 dòng) — tên đầy đủ trong `title`.
- R4. Sắp xếp ở bảng chỉ trong trang hiện tại (không sắp toàn bộ đề).
- R5. Dữ liệu mẫu trong bộ nhớ: tải lại trang mất phiên làm bài (chưa có
  máy chủ) — chấp nhận ở bản xem trước.

## 11. Câu hỏi mở (chưa quyết — dev không tự quyết)

1. Nút trigger lọc có hiện giá trị đang chọn không (vd `Tỉnh thành: Hà Nội`)
   hay giữ nhãn tĩnh như hiện tại?
2. Giữ vị trí cuộn khi đổi Lưới ↔ Bảng (đã tạm dừng theo lệnh user
   2026-11-04 — resume chỉ khi user nói tiếp)?
3. Có hiện lại số đề của từng môn ở cột môn học không (đã bỏ 2026-11-03)?

## 12. Tham chiếu

- Bản mobile (số đo thật 390/360, lệch Lưới/Bảng): `tests-listing-mobile.md`.
- Màn làm bài + kết quả: `exam-stitch-spec.md`, `exam-overview-spec.md`,
  `exam-result-v2-spec.md`.
- Tài liệu kỹ thuật (cấu trúc file, quyết định đã chốt, luật khi sửa trang):
  `self-study-tests.md`.

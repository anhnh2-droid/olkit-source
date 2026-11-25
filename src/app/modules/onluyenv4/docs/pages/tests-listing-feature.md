# Tính năng: Trang danh sách đề kiểm tra — `/onluyenv4/self-study/tests`

> Tài liệu tính năng cho dev code màn **danh sách đề** (trang Kiểm tra).
> Chỉ mô tả màn danh sách — màn làm bài và màn kết quả có spec riêng:
> `exam-stitch-spec.md` (SC01–SC06), `exam-overview-spec.md`,
> `exam-result-v2-spec.md`. Tài liệu kỹ thuật (cấu trúc file, quyết định đã
> chốt, lịch sử thay đổi): `self-study-tests.md`.
>
> Nguồn thiết kế: Figma `OckDRYqRuFcR2w0itFWLS6`, trang `8:3` "↳ Tự học" —
> lưới thẻ `458:35089`, bảng + modal `438:13582`, modal hướng dẫn `452:22029`,
> hero `458:35094`, cột môn `458:35096`, hàng lọc `458:35112`, popover tỉnh
> `475:8053`, popover nhóm đề `452:17058`. Figma chỉ có bản 1440px; bản hẹp
> theo §8.
>
> Ảnh đối chiếu: trang production `ol-kit.onluyen.vip/onluyenv4/self-study/tests`
> (ảnh user gửi 2026-11-25).

## 1. Tổng quan

### 1.1. Trang này để làm gì

Học sinh vào trang Kiểm tra để **tìm một đề và bắt đầu làm** (hoặc làm tiếp
đề đang dở, hoặc xem lại kết quả đề đã làm). Trang là danh sách đề theo môn,
có tìm kiếm + lọc + 2 kiểu xem (lưới thẻ / bảng).

### 1.2. Ai dùng, vào từ đâu

- Vai trò: học sinh (`student`). Route có `roleGuard(['student'])`.
- Lối vào:
  - Sidebar khung chính: Tự học → Kiểm tra.
  - Trang chủ học sinh: dải "Bài kiểm tra thịnh hành", thẻ "Đề thi thử",
    ô "lịch thi" ở hero → đều trỏ `/onluyenv4/self-study/tests`.
- Breadcrumb trong khung: Trang chủ › Tự học › Kiểm tra.

### 1.3. Route

| URL (`/onluyenv4/…`) | Hiển thị |
| --- | --- |
| `self-study/tests` | Môn đầu tiên trong danh sách môn (Toán) |
| `self-study/tests/:subjectId` | Môn trên đường dẫn |

Môn học nằm trên **đường dẫn** (mỗi môn là một liên kết thật). Các bộ lọc còn
lại nằm trên **query string** (§6). Trang chỉ đọc/ghi trạng thái qua đường
dẫn — không giữ bản sao trong signal riêng — nên tải lại trang, bấm Back,
gửi link đều ra đúng trang đang xem.

## 2. Bố cục

Khung nội dung rộng tối đa **1024px** (`max-w-5xl`), căn giữa. Thứ tự từ trên
xuống:

```
┌─────────────────────────────────────────────────────────┐
│ Hero (§3): tiêu đề + thẻ "Đề đang làm" / mascot         │
├──────────────────────┬──────────────────────────────────┤
│ Cột MÔN HỌC (§4)     │ Thanh lọc (§5)                   │
│ (240px, desktop)     │  ┌─────────────────────────────┐ │
│  · Toán              │  │ Lưới thẻ (§6) / Bảng (§7)   │ │
│  · Ngữ văn           │  │  3 cột · 2 cột · 1 cột      │ │
│  · …                 │  └─────────────────────────────┘ │
│                      │ Phân trang (§8)                  │
└──────────────────────┴──────────────────────────────────┘
```

- Màn hẹp: cột môn thành ô chọn môn (`ol-select`) dính trên đầu; thanh lọc
  dính dưới nó; danh sách 1 cột.
- Cuộn xuống: cột môn, ô chọn môn và thanh lọc **dính** phía trên (sticky)
  để đổi môn / tìm / lọc không cần cuộn ngược lên (§8).

## 3. Hero — "Đề thi sát cấu trúc"

Khối hero là `section` nền **`#DBEAFE`** + hoạ tiết SVG
(`test-hero-pattern.svg`, xuất từ Figma, đã cắt bỏ lớp chữ/thẻ trong symbol
`Watermarks` để chữ không hiện hai lần). Dark mode: `dark:bg-brand-soft`.

| Vùng | Nội dung |
| --- | --- |
| Trái | Eyebrow `KIỂM TRA` (chữ nhỏ, in hoa, màu brand) · Tiêu đề `Đề thi sát cấu trúc` (2xl, màn rộng 3xl, bold) · Dòng phụ `Hơn 8.000 đề kiểm tra từ các trường và Sở GD&ĐT.` |
| Phải (≥720px bề ngang khối: 2 cột, thẻ rộng 320px; hẹp hơn: thẻ xuống dưới, rộng hết) | **Có đề đang làm dở** → thẻ "Đề đang làm" (§3.1). **Không có** → mascot `test-hero-mascot.svg` (file user gửi, nhấp nhô nhẹ), cùng slot rộng 320px ở màn rộng |

### 3.1. Thẻ "Đề đang làm"

Card trắng, bóng md, bo lg:

| Hàng | Nội dung |
| --- | --- |
| 1 | Icon tài liệu trong ô vuông brand + nhãn `ĐỀ ĐANG LÀM` (in hoa, brand) · dòng `Toán · còn 42 phút` (số phút in đậm) |
| 2 | Tên đề, tối đa 2 dòng (`line-clamp-2`, semibold) |
| 3 | Thanh tiến độ + nhãn bên cạnh `13/24 câu` |
| 4 | Nút `Làm tiếp` (màu brand, rộng hết, icon play) |

Bấm `Làm tiếp` → **vào thẳng màn làm bài**, không qua modal hướng dẫn
(học sinh đã đọc lúc bắt đầu làm đề này).

Dữ liệu mẫu (khớp Figma): đề `TOANTHPT-0` — "Đề kiểm tra cuối học kì 1 -
THPT Nguyễn Khuyến - An Giang năm 25-26", môn Toán, đã làm 13/24 câu, còn
42 phút. (Tổng 24 = 22 trắc nghiệm + 2 Đúng/Sai; ảnh production user gửi
hiện "13/22" — dữ liệu cũ trước khi thêm 2 câu Đúng/Sai.)

## 4. Cột môn học

12 môn THPT: Toán, Ngữ văn, Tiếng Anh, Vật lí, Hoá học, Sinh học, Lịch sử,
Địa lí, Giáo dục kinh tế và Pháp luật, Giáo dục quốc phòng và an ninh, Công
nghệ, Tin học. Mỗi môn có icon riêng (`mon:<môn>`).

- **Màn rộng (≥900px bề ngang khối, tương đương cửa sổ ~1280px):** card
  `MÔN HỌC` 240px bên trái, `sticky top-0`, tối đa `100vh - 1rem`, cuộn
  trong để màn thấp vẫn tới được môn cuối. Mỗi môn là một `ol-sidebar-item`
  liên kết thật tới `/onluyenv4/self-study/tests/:subjectId` (Tab tới được,
  mở tab mới được). Môn đang chọn tô active.
- **Màn hẹp:** ô chọn môn `ol-select` một dòng (nhãn chỉ là tên môn), chọn
  môn khác thì điều hướng. Ô chọn dính dưới thanh trên của khung.
- Tên môn dài ("Giáo dục kinh tế và Pháp luật", "Giáo dục quốc phòng và an
  ninh") **cắt 1 dòng** (`truncate`); tên đầy đủ nằm trong `title` để rê
  chuột đọc được. **Không hiện số đề của môn** (đã bỏ theo quyết định
  2026-11-03).

## 5. Thanh lọc

Hai hàng, dính khi cuộn (§8). Component dùng sẵn của thư viện olkit.

### 5.1. Hàng trên: tìm kiếm + đổi kiểu xem

| Phần tử | Hành vi |
| --- | --- |
| Ô tìm `Tìm kiếm bài kiểm tra` (icon kính lúp trái, `ol-input size="sm"`) | Gõ rồi **nhấn Enter** mới lọc (không lọc mỗi phím — mỗi phím là một lượt gọi mạng + một dòng lịch sử trình duyệt). **Xoá trắng ô thì bỏ lọc ngay**, không bắt nhấn Enter trên ô rỗng. So khớp **không dấu** |
| Đổi kiểu xem `Lưới / Bảng` (`ol-segmented`, icon lưới + icon danh sách) | Thiết kế: ẩn dưới 640px bề ngang khối (màn hẹp luôn là lưới). **Thực tế đo 2026-11-25: vẫn hiện ở 390/360px** vì `OlSegmented` có host `[class]` ghi đè class `hidden` của trang — xem `tests-listing-mobile.md` §8.1 (chưa quyết cách sửa). Đổi kiểu xem **không** reset trang, không tính là "bộ lọc đang dùng" |

### 5.2. Hàng dưới: 3 bộ lọc + xoá bộ lọc

| Bộ lọc | Giao diện | Lựa chọn |
| --- | --- | --- |
| `Tỉnh thành` | `ol-dropdown`, popover chip radio 1 hàng | `Mặc định` (= mọi tỉnh) + 11 tỉnh |
| `Nhóm đề` | `ol-dropdown`, popover chip radio 1 hàng | `Tất cả` + 5 nhóm (giữa kì 1, cuối kì 1, giữa kì 2, cuối kì 2, chuyên đề) |
| `Trạng thái` | `ol-dropdown`, danh sách chọn | `Tất cả` / `Chưa làm` / `Đang làm` / `Đã làm` |

- Chip đang chọn: nền `brand-softer` (Figma thêm viền navy — lệch đã biết).
- Popover tỉnh/nhóm rộng tối đa `min(48rem, 100vw - 2rem)`, đệm 16px, có
  dòng chú thích nhỏ ("Lọc theo tỉnh/thành", "Lọc theo nhóm đề").
- Màn hẹp: 3 nút lọc cuộn ngang một hàng thay vì xuống dòng.
- Nút `Xóa bộ lọc` (icon refresh + chữ, chỉ hiện khi đang dùng **ít nhất
  một** bộ lọc: tỉnh, nhóm, trạng thái hoặc chữ tìm — kiểu xem không tính):
  xoá hết bộ lọc **kể cả chữ đang gõ dở**, về trang 1.
- **Đổi bất kỳ bộ lọc nào khác `page` thì về trang 1.** Nút trigger hiện
  chỉ hiện tên tĩnh ("Tỉnh thành" / "Nhóm đề" / "Trạng thái"), chưa hiện
  giá trị đang chọn — **câu hỏi mở** (§10).

## 6. Lưới thẻ đề

### 6.1. Số cột (theo bề ngang KHỐI, `@container`)

| Bề ngang khối | Số cột |
| --- | --- |
| < 440px | 1 |
| ≥ 440px | 2 |
| ≥ 700px | 3 |

Lưới dùng `content-start` để các hàng luôn dồn lên đầu. Đang chọn "Bảng"
thì lưới ẩn từ 640px (bảng hiện thay); hẹp hơn 640px thì lưới vẫn hiện.

### 6.2. Thẻ đề (`ol-card`, đệm md, bo lg, không bóng, cao hết ô)

| Phần tử | Quy định |
| --- | --- |
| Nhãn thời lượng | Pill bo tròn, cao **21px**, đệm ngang 6px, gap 6px, icon đồng hồ 14px, chữ 14px, chữ trắng. Màu **theo thời lượng, cùng bậc 500**: 45′ **emerald-500** · 60′ **orange-500** · 90′ **purple-500** · 120′ **pink-500**; thời lượng ngoài 4 giá trị này → gray-500. (`ol-badge` không làm được vì chỉ có 6 màu ngữ nghĩa.) Nhãn có `aria-label` "Thời gian làm bài X phút" |
| Tiêu đề | Tối đa **3 dòng** (`line-clamp-3`) + chiều cao tối thiểu 3 dòng (4.5rem) để thẻ cùng hàng cao bằng nhau và nút thẳng hàng, dù tên đề dài ngắn khác nhau |
| Nút hành động | Rộng hết thẻ, nhãn + icon mũi tên phải (§6.3) |

### 6.3. Trạng thái đề → nhãn và nút

Backend có 8 trạng thái (`enumTestLogStatus`); giao diện gộp về **3 nhãn**:

| Trạng thái (giao diện) | Gồm các giá trị backend | Nút trên thẻ | Màu nút | Bấm thì |
| --- | --- | --- | --- | --- |
| **Chưa làm** | `Todo` (0), `BackStart` (3), `NotYetStart` (5) | `Làm ngay →` | secondary | Mở **modal hướng dẫn**; bấm "Bắt đầu" trong modal mới vào làm bài |
| **Đang làm** | `Doing` (1) | `Tiếp tục →` | warning, viền (outline) | Vào thẳng màn làm bài (tiếp tục từ câu đang dở) |
| **Đã làm** | `Finish` (2), `CheckPoint` (4), `RetryCheckPoint` (6), `CheckpointAi` (7, đang chấm) | `Xem kết quả` + icon mắt | secondary | Vào màn kết quả (đề đang chấm thì màn kết quả tự báo "đang chấm") |

- Dữ liệu mẫu sinh theo chỉ số (không random): cứ 7 đề có 1 đề "Đã làm",
  có 1 đề mẫu "Đang làm".
- Đề **đã nộp** trong phiên thì danh sách đổi sang "Đã làm" ngay (phiên
  trong bộ nhớ, xem §9).

## 7. Bảng đề (kiểu xem "Bảng")

Hiện khi chọn "Bảng" **và** bề ngang khối ≥ 640px. Bảng rộng hơn khối thì
cuộn ngang **trong khối** (`overflow-x-auto`), trang không cuộn ngang.

| Cột | Nội dung | Sắp xếp |
| --- | --- | --- |
| Tên đề thi | Tên đề, semibold | Bấm tiêu đề cột để sắp xếp |
| Nhóm đề | Tên nhóm rút gọn: bỏ chữ "Đề" đầu ("Đề giữa học kì 1" → "Giữa học kì 1"), viết hoa chữ đầu; không rõ nhóm thì "—" | Bấm tiêu đề cột để sắp xếp |
| Thời gian | Icon đồng hồ + `45′` / `60′` / … | Bấm tiêu đề cột để sắp xếp |
| Trạng thái | Badge: Chưa làm gray · Đang làm warning · Đã làm success | Bấm tiêu đề cột để sắp xếp |
| (không tên cột) | Nút icon mũi tên phải (ghost, chỉ icon), `aria-label` = "nhãn hành động: tên đề" | — |

- Tiêu đề cột là nút ghost (có icon sắp xếp) — bấm để sắp xếp, bấm lại
  cùng cột thì **đảo chiều**; có `aria-sort` (`ascending` / `descending` /
  `none`).
- **Sắp xếp chỉ trong trang hiện tại** (không sắp trên toàn bộ đề).
- Bấm hàng/nút mũi tên thì đi theo cùng luật như thẻ (§6.3): chưa làm →
  modal hướng dẫn; đang làm → làm bài; đã làm → kết quả.

## 8. Phân trang + responsive

### 8.1. Phân trang

Hàng phân trang chỉ hiện khi có ít nhất 1 đề. Màn rộng (≥640px bề ngang
khối) xếp lưới 3 cột `1fr auto 1fr`:

| Vị trí | Nội dung |
| --- | --- |
| Trái | `Số lượng xem` + ô chọn **20 / 50** đề mỗi trang (mặc định 20) |
| Giữa | `ol-pagination` (đầy đủ số trang) |
| Phải | Dòng `1–20 trong 412` (dạng "từ–đến trong tổng"; 0 đề thì `0 đề`) |

Màn hẹp: phân trang chỉ còn **mũi tên trước/sau**; ô "Số lượng xem" và dòng
"từ–đến trong tổng" vẫn hiện (dòng tổng căn giữa ở màn hẹp).

### 8.2. Responsive (ngưỡng theo bề ngang KHỐI, không theo cửa sổ)

Bề ngang cột nội dung ≠ cửa sổ: menu trái của khung hiện từ 768px ăn
~334px; khung tối đa 1024px.

| Ngưỡng khối | Thay đổi |
| --- | --- |
| < 440px | Lưới 1 cột |
| ≥ 440px | Lưới 2 cột |
| ≥ 640px | Hiện hàng "Số lượng xem · Lưới/Bảng", bảng dùng được, phân trang đầy đủ |
| ≥ 700px | Lưới 3 cột |
| ≥ 720px (hero) | Hero 2 cột, thẻ "Đề đang làm" 320px bên phải |
| ≥ 900px | Cột môn học 240px bên trái (dưới ngưỡng: ô chọn môn) |

Theo cửa sổ (đo 2026-09-30): cột môn hiện từ **1280px** (ở 1024px cột nội
dung chỉ ~690px).

### 8.3. Dính khi cuộn (sticky)

- Cột môn học (desktop): `sticky top-0`, tối đa `100vh - 1rem`, cuộn trong.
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

## 9. Dữ liệu

### 9.1. Mô hình

```ts
// shared/models/test.types.ts
enum TestStatus { Todo=0, Doing=1, Finish=2, BackStart=3, CheckPoint=4,
                  NotYetStart=5, RetryCheckPoint=6, CheckpointAi=7 }

interface TestItem {
  testId: string;
  title: string;
  subjectId: string;
  duration: number;          // PHÚT: 45 / 60 / 90 / 120
  status: TestStatus;
  hashtags: string[];        // "tinh:<cityId>" · "nhom:<code>" — để lọc
  isAccess: boolean;
}

interface ResumeTest {
  testId: string; title: string; subjectName: string;
  answered: number; total: number;
  remainingMinutes: number;  // số phút còn lại
}

interface TestFilterValues {
  province: string;          // "" = mọi tỉnh (lưu cityId dạng chuỗi)
  group: string;             // "" = mọi nhóm (mã nhóm, vd "CUOI_HK1")
  status: TestStatus | null; // null = mọi trạng thái (0/1/2)
  q: string;                 // từ khoá, so khớp không dấu
  page: number;              // mặc định 1
  pageSize: number;          // 20 / 50, mặc định 20
  view: 'grid' | 'table';    // mặc định 'grid'
}
```

### 9.2. Nguồn dữ liệu (bản xem trước: dữ liệu mẫu, đồng bộ, không có API)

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

### 9.3. Trạng thái trên đường dẫn (query string)

Chỉ ghi giá trị **khác mặc định** để link gọn; giá trị lạ (link sửa tay,
link cũ) về mặc định chứ không ném lỗi — trang vẫn mở được.

| Tham số | Ý nghĩa | Mặc định (không ghi lên link) |
| --- | --- | --- |
| `province` | `cityId` tỉnh | rỗng = mọi tỉnh |
| `group` | mã nhóm đề (`CUOI_HK1`…) | rỗng = mọi nhóm |
| `status` | 0 chưa làm · 1 đang làm · 2 đã làm | rỗng = mọi trạng thái |
| `q` | từ khoá, so khớp không dấu | rỗng |
| `page` · `size` | trang · số đề mỗi trang (20 / 50) | 1 · 20 |
| `view` | `table` = bảng | lưới |

## 10. Luồng tương tác

1. **Mở trang** → môn đầu tiên (Toán), lưới 20 đề đầu, hero hiện thẻ "Đề
   đang làm" nếu có đề dở, không thì mascot.
2. **Đổi môn** → bấm môn ở cột trái (hoặc chọn ở ô chọn môn màn hẹp) →
   đường dẫn đổi sang `/tests/:subjectId`, danh sách + phân trang về trang 1.
3. **Tìm đề** → gõ từ khoá, Enter → lọc; xoá trắng ô → bỏ lọc ngay.
4. **Lọc** → chọn tỉnh / nhóm / trạng thái → danh sách lọc ngay, về trang 1;
   nút `Xóa bộ lọc` hiện khi có bộ lọc đang dùng.
5. **Đổi kiểu xem** → Lưới/Bảng; màn hẹp luôn lưới.
6. **Mở đề** → chưa làm: modal hướng dẫn → "Bắt đầu" → màn làm bài; đang
   làm: vào thẳng màn làm bài; đã làm: màn kết quả. (Modal hướng dẫn:
   `ol-modal` size base 672px, lề 20px, mascot 160px — chi tiết ở
   `exam-stitch-spec.md` §3.)
7. **Làm tiếp đề dở** → nút `Làm tiếp` ở hero → thẳng màn làm bài.
8. **Chia sẻ / tải lại / Back** → đường dẫn giữ đúng môn + bộ lọc + trang
   đang xem.

### Trạng thái rỗng

| Trường hợp | Hiện gì |
| --- | --- |
| Bộ lọc không ra đề | `ol-empty` "Không tìm thấy đề phù hợp" + "Thử bỏ bớt bộ lọc hoặc đổi từ khoá." + nút `Xoá bộ lọc` |
| Môn chưa có đề | `ol-empty` "Chưa có đề kiểm tra" + "Môn này chưa có đề nào. Chọn môn khác ở danh sách môn học." |
| Đề không tồn tại (vào thẳng attempt/result) | "Không tìm thấy bài kiểm tra" (màn làm bài / kết quả) |

## 11. Tiêu chí nghiệm thu (dev + QE kiểm theo checklist này)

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
- [ ] Lưới: 1 cột < 440px, 2 cột ≥ 440px, 3 cột ≥ 700px (bề ngang khối);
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

## 12. Ngoài phạm vi & câu hỏi mở

**Ngoài phạm vi doc này** (có spec riêng hoặc hạng mục riêng):

- Màn làm bài + màn kết quả: `exam-stitch-spec.md`, `exam-overview-spec.md`,
  `exam-result-v2-spec.md`.
- Hub `/onluyenv4/self-study` chưa dựng.
- API thật: bản này dùng dữ liệu mẫu đồng bộ trong bộ nhớ; chưa có trạng
  thái đang tải / lỗi mạng.
- In đề thật (màn kết quả hiện chỉ toast "Chưa hỗ trợ in trong bản xem
  trước").
- Dạng câu Tin học (`typeAnswer=1`) chưa hỗ trợ trên web.
- Sắp xếp ở bảng chỉ trong trang hiện tại (không sắp toàn bộ đề).

**Câu hỏi mở (chưa quyết — dev không tự quyết):**

1. Nút trigger lọc có hiện giá trị đang chọn không (vd `Tỉnh thành: Hà Nội`)
   hay giữ nhãn tĩnh như hiện tại?
2. Giữ vị trí cuộn khi đổi Lưới ↔ Bảng (đã tạm dừng theo lệnh user
   2026-11-04 — resume chỉ khi user nói tiếp)?
3. Có hiện lại số đề của từng môn ở cột môn học không (đã bỏ 2026-11-03)?

**Tham chiếu kỹ thuật:** `docs/pages/self-study-tests.md` (cấu trúc file,
quyết định đã chốt, luật khi sửa trang này).

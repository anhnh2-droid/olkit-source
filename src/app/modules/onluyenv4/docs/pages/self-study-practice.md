# Tự luyện — `/onluyenv4/self-study/practice`

Trạng thái: ☒ nghiên cứu · ☒ đã chốt (người dùng yêu cầu 2026-12-16) · ☒ đã dựng ·
☒ đã đo responsive · ☐ đã merge — nhánh `hungth-dev`

## 1. Route

| URL                                        | component         | vai (`canMatch`) | trong khung? |
| ------------------------------------------ | ----------------- | ---------------- | ------------ |
| `/onluyenv4/self-study/practice`           | `Practice`        | student          | có           |
| `/onluyenv4/self-study/practice/:courseId` | `PlaceholderPage` | student          | có           |

`header: { hideTitle: true }` — màn tự vẽ đầu trang (`app-practice-hero` có
`h1` "Tự luyện"); để cả hai thì tiêu đề hiện hai lần. `title` vẫn giữ vì
breadcrumb đọc nó.

Nguồn thiết kế: KHÔNG có Figma. Yêu cầu người dùng 2026-12-16 — "dựa trên
thiết kế của màn `/lessons` và `/tests`, vẫn motip header cùng danh sách các
khoá học, mỗi khoá có tiêu đề, thumbnail và CTA, nhưng thiết kế phải khác".

## 2. Thư mục và file

```
features/self-study/
├── self-study.routes.ts                                   dòng `practice` + `practice/:courseId`
└── pages/practice/
    ├── practice.ts|html|spec.ts                           màn: đầu trang + danh sách + hộp khoá
    ├── practice-hero/practice-hero.ts|html|spec.ts        đầu trang: tiêu đề, mô tả, chip lớp
    ├── practice-card/practice-card.ts|html|spec.ts        thẻ NGANG một môn
    └── practice-locked-modal/…ts|html|spec.ts             hộp "môn chưa có trong gói"
shared/models/practice.types.ts                            `PracticeCourse`
core/data/practice.json · practice-data.ts                 dữ liệu mẫu + bộ đọc
```

## 3. Dữ liệu mẫu — `core/data/practice.json`

| khoá             | nội dung                              | ghi chú                                                  |
| ---------------- | ------------------------------------- | -------------------------------------------------------- |
| `id`             | mã gói, trùng `id` của `courses.json` | cũng là đoạn cuối đường dẫn thẻ                          |
| `subjectId`      | khoá ngoại sang `TestSubject.id`      | quyết định THỨ TỰ thẻ                                    |
| `name`           | "Toán 12"                             | cùng tên với màn Bài giảng                               |
| `thumbnailUrl`   | `assets/images/courses/<môn>.svg`     | dùng chung ảnh với màn Bài giảng — mỗi môn một ảnh riêng |
| `hasPackage`     | quyền của người học                   | PHẢI khớp `courses.json` và `subjects.json`              |
| `chapterCount`   | số chương                             | con số thứ nhất của dòng thông tin                       |
| `lessonCount`    | số bài                                | PHẢI khớp `courses.json` — cùng cây chương trình         |
| `questionCount`  | tổng câu trong ngân hàng              | MẪU SỐ của thanh tiến độ, KHÔNG hiện thành chữ           |
| `practicedCount` | số câu đã luyện                       | TỬ SỐ                                                    |

Phủ đủ trạng thái nào: chưa luyện câu nào (Sinh học, 0%) · đang dở (8 môn) ·
luyện hết (Tiếng Anh, 100% → thanh xanh "xong", nút "Luyện lại") · chưa có gói
(4 môn cuối, đúng bốn môn khoá của màn Bài giảng và cột môn màn Kiểm tra).

## 4. Bố cục

### 4a. Khối → component olkit

| khối              | phần tử              | component olkit                           | olkit thiếu gì                                                                                                  |
| ----------------- | -------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| đầu trang         | khung nền + hoạ tiết | `section` + SVG `<pattern>`               | `ol-card` ghim nền riêng                                                                                        |
| đầu trang         | icon chip lớp        | `ol-icon`                                 |                                                                                                                 |
| thẻ môn           | khung thẻ            | `ol-card` (`padding="none"`)              |                                                                                                                 |
| thẻ môn           | ảnh bìa 1:1          | `ol-aspect-ratio [ratio]="1"`             |                                                                                                                 |
| thẻ môn           | thanh tiến độ        | `ol-progress` (`size="sm"`)               |                                                                                                                 |
| thẻ môn           | nút CTA              | `<span>` chép lớp `ol-button sm` + `w-33` | `ol-button` dựng `<button>`, lồng trong `<a>`/`<button>` là HTML sai; `ol-button` cũng không ghim được bề ngang |
| danh sách rỗng    | khối rỗng            | `ol-empty`                                |                                                                                                                 |
| hộp "chưa có gói" | hộp thoại + 2 nút    | `ol-modal` + `ol-button`                  |                                                                                                                 |

### 4b. Responsive

| khối             | 375px    | 768px (có menu trái) | 1024px   | 1440px   |
| ---------------- | -------- | -------------------- | -------- | -------- |
| lưới thẻ         | 1 cột    | 1 cột                | 2 cột    | 2 cột    |
| thẻ: ảnh         | 80px     | 80px                 | 96px     | 96px     |
| thẻ: tiến độ+nút | một hàng | một hàng             | một hàng | một hàng |
| thẻ: nút CTA     | 112px    | 112px                | 95px     | 112px    |

Nút 95px ở 1024px KHÔNG phải ngoại lệ: `w-28` tính theo `rem`, mà
`src/styles.css` hạ cỡ gốc xuống 85% trong khoảng 1024–1279px nên cả chữ lẫn
nút cùng co. 320px thì hàng tiến độ + nút tách làm hai dòng — đều cho cả 12
thẻ nên hàng vẫn thẳng.

Ngưỡng dùng: `@container` ở cả ba tầng — khối trang (`@[700px]` đổi 1→2 cột),
đầu trang (`@[560px]`), và CHÍNH thẻ (`@[420px]` đổi cỡ ảnh). Thẻ
phải có `@container` riêng vì bề ngang của nó không suy ra được từ bề ngang
khối trang (lưới 1 hay 2 cột).

### 4c. Trạng thái rỗng

| vùng           | khi nào rỗng                     | hiện gì                                               |
| -------------- | -------------------------------- | ----------------------------------------------------- |
| lưới thẻ       | `PRACTICE_COURSES` rỗng          | `ol-empty` "Chưa có nội dung tự luyện"                |
| dòng thông tin | `chapterCount`/`lessonCount` = 0 | mảnh đó biến mất, không in "0 chương"                 |
| thanh tiến độ  | `questionCount` = 0              | giấu thanh, hiện chữ "Chưa có câu hỏi" — "0%" nói sai |
| thanh tiến độ  | môn khoá                         | giấu thanh, hiện chữ "Chưa có trong gói"              |

## 5. Quyết định đã chốt

Những thứ trông như lỗi nhưng là chủ ý.

- **KHÔNG dùng lại `CourseItem`, `app-course-card`, `app-course-locked-modal`
  của màn Bài giảng** (2026-12-16). Yêu cầu là "thiết kế phải khác", và hai màn
  đo hai thứ khác nhau: Bài giảng đo video đã quay (số bài, sao đánh giá), Tự
  luyện đo câu hỏi và phần người học đã làm.
- **Thẻ NẰM NGANG, lưới tối đa 2 cột** — Bài giảng là thẻ dọc, lưới 2→3 cột.
  Ảnh ở đây chỉ còn việc nhận ra môn; chỗ trả lại dành cho thanh tiến độ.
- **Đầu trang nền SÁNG + hoạ tiết lưới chấm** — Bài giảng là khối chuyển màu
  TỐI + ba hình tròn, Kiểm tra là nền `#DBEAFE` + mascot/thẻ "đề đang làm".
- **KHÔNG có hàng ô số liệu, cũng KHÔNG có dòng mô tả** (người dùng bỏ cả hai,
  2026-12-16). Bản đầu có ba ô "môn đang mở · chuyên đề · câu đã luyện" dưới
  tiêu đề và một dòng mô tả. Dọn theo cả ba input của `PracticeHero`, phép
  cộng trong `Practice`, lớp bọc `flex-col gap-5` và `self-start` của chip —
  đầu trang giờ căn `items-center` vì cột chữ chỉ còn hai dòng. Đừng dựng lại
  một nửa.
- **Nền đầu trang dùng token ngữ nghĩa** (`bg-brand-soft` = `brand-100` ↔
  `brand-900`), không ghim bậc màu số như `app-lessons-hero`: khối kia buộc
  tối ở cả hai chế độ (chữ trắng), khối này lật theo chế độ nên chip lớp dùng
  được token. Đậm hơn MỘT bậc so với bản đầu (`brand-softer` = `brand-50`)
  theo yêu cầu người dùng 2026-12-16 — ở bậc nhạt khối gần như chìm vào nền
  trang.
- **Hoạ tiết là lưới chấm**, không phải ba hình tròn của Bài giảng.
- **Ổ khoá ở GÓC ảnh, đĩa 24px**, không phải đĩa 40px giữa ảnh: ảnh ở đây chỉ
  rộng 80–96px, đĩa 40px che gần nửa ảnh.
- **Chữ nút đổi theo tiến độ** (Luyện ngay · Luyện tiếp · Luyện lại · Mở khoá),
  khác chữ cố định "Vào học" của Bài giảng.
- **Nút có BA tông, xét theo thứ tự khoá → xong → đang dở**: xám
  (`bg-neutral-tertiary`) · xanh lá (`bg-success-surface`) · thương hiệu
  (`bg-brand`). Tông xanh lá dùng ĐÚNG token thanh tiến độ vẽ khi đủ 100%
  (`ol-progress [color]="success"`), người dùng yêu cầu 2026-12-16: nút và
  thanh nằm cùng một hàng cách nhau 12px, lệch màu thì hai thứ nói về cùng một
  trạng thái lại trông như hai trạng thái. Thứ tự KHÔNG đảo được — người học
  từng có gói rồi hết hạn vẫn còn dữ liệu "đã luyện hết", đảo thứ tự là nút ra
  xanh lá trong khi chữ trên nó là "Mở khoá".
- **Dòng thông tin đếm CHƯƠNG và BÀI** ("12 chương · 36 bài"), không phải
  "chuyên đề · câu" như bản đầu (người dùng đổi 2026-12-16): đó là cách người
  học nhìn chương trình, và cũng là đơn vị màn Bài giảng dùng ("36 bài học").
  Tổng số câu vẫn nằm trong dữ liệu vì nó là mẫu số của thanh tiến độ, chỉ
  thôi hiện thành chữ.
- **Nút cỡ `xs` của `ol-button`** (h-7 · px-3 · text-xs, icon 14) — bản đầu
  cỡ `sm`, người dùng cho nhỏ lại một bậc 2026-12-16. Đi đúng nấc của thư
  viện chứ không pha một cỡ ở giữa: cỡ tự chế thì không tra ra ở đâu được.
- **Nút GHIM bề ngang `w-28` (7rem = 112px)** — người dùng yêu cầu 2026-12-16
  cho bốn nhãn ra cùng một cỡ; tự co theo chữ thì mỗi nhãn một cỡ và mép trái
  của nút so le từng hàng. Đổi con số này phải ĐO ở CẢ hai cỡ gốc (16px và
  13.6px) vì icon 14px trong nút không co theo `rem`. Trần là 136px: quá đó
  thì ở thẻ một cột 390px hàng tự xuống dòng. KHÔNG dùng `min-w-*` vì nhãn
  dài vẫn nở ra, tức lại không bằng nhau.
- **Phần trăm đứng TRƯỚC thanh, rộng cố định `w-10` + `tabular-nums`** (người
  dùng yêu cầu 2026-12-16). Để nó co theo chữ thì "7%" và "100%" lệch ~18px và
  mười hai thanh bắt đầu ở mười hai vị trí khác nhau.
- **Cụm tiến độ có CẢ sàn lẫn trần** (`min-w-24` 96px · `max-w-48` 192px), và
  hàng dưới cùng dùng `gap-3` trong khi bên trong cụm là `gap-2`. Ba quyết
  định đi cùng nhau sau khi nút nhỏ lại:
  - sàn — đo Chrome 2026-12-16, thẻ một cột ở 390px: cột chữ 240px, nút 112px,
    `gap-3` 12px, còn 116px; `min-w-32` (128px) vượt ngưỡng và đẩy nút xuống
    dòng riêng, làm thẻ "Sinh học 12" cao hơn hàng xóm một bậc;
  - trần — không có nó thì ở thẻ hai cột 1440px cụm nở ra 252px, thanh thành
    một sợi chỉ chạy sát mép nút, mất cân với nút cao 28px bên cạnh;
  - hai mức khoảng cách — làm phần trăm + thanh đọc ra MỘT cụm tách khỏi nút;
    để bằng nhau thì ba thứ dàn đều.
- **`practice/:courseId` là `PlaceholderPage`**: màn luyện của một gói chưa
  dựng, nhưng quy ước module là không để trang trắng chứ không phải tắt đường
  đi.

Số đo responsive thật (320 · 390 · 1100 · 1280 · 1440px, Chrome qua
Playwright, 2026-12-16): không tràn ngang, không phần tử bị cắt, không chữ nào
tràn viền nút, không lỗi console. Chế độ tối đã kiểm ở 1440px. Chưa đo 768 ·
1920px.

## 6. Còn nợ

- Màn luyện của MỘT gói (`practice/:courseId`) — chưa dựng.
- Chưa có API: `practice.json` là dữ liệu mẫu tĩnh.
- Chưa đo responsive ở 320 · 768 · 1024 · 1280 · 1920px.
- Chưa có e2e (`e2e/onluyenv4-self-study-practice.spec.ts`).
- Chưa có bộ lọc / tìm kiếm — màn mới chỉ có đầu trang + danh sách.

## 7. Test

| file                            | gác gì                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `practice.spec.ts`              | mỗi môn đúng một thẻ · thứ tự môn · môn khoá TRÙNG ba màn Tự học · lưới 1→2 cột · một hộp cho cả danh sách                                                                                                                                                                                                                                                                  |
| `practice-card.spec.ts`         | tiêu đề + ảnh + CTA · công thức % (48%) · kẹp trần 100% · bốn nhánh chữ nút · `hasPackage` vắng mặt thì KHOÁ · ổ khoá tên trần · hai lối rơi về ô dự phòng · `aria-label` đủ số · dòng thông tin đếm chương/bài và KHÔNG hiện số câu · nút ghim `w-28` cho cả bốn nhãn · ba tông màu nút và thứ tự xét khoá-trước · phần trăm đứng trước thanh · cụm tiến độ có sàn và trần |
| `practice-hero.spec.ts`         | tiêu đề + chip lớp · đổi lớp thì chip đổi · KHÔNG còn hàng ô số liệu · KHÔNG còn dòng mô tả · nền `brand-soft` (đọc qua `classList`, vì chuỗi "softer" chứa "soft")                                                                                                                                                                                                         |
| `practice-locked-modal.spec.ts` | gọi đúng tên môn · không có tên thì nói chung chung · chữ nói về TỰ LUYỆN chứ không "bài giảng" · nút phát sự kiện, không tự điều hướng                                                                                                                                                                                                                                     |

## 8. Luật khi sửa trang này

- Thẻ ở màn này NẰM NGANG và lưới tối đa 2 cột; đổi sang thẻ dọc là quay về
  đúng thiết kế màn Bài giảng — thứ yêu cầu 2026-12-16 nói phải khác.
- `hasPackage` của `practice.json` phải khớp `courses.json` và `isAccess` của
  `subjects.json`; `practice.spec.ts` gác điều này.
- Định dạng số nhóm hàng nghìn phải tự viết, KHÔNG `toLocaleString('vi-VN')` —
  kết quả phụ thuộc dữ liệu ICU của máy chạy.
- Icon ổ khoá phải dùng tên TRẦN `lock`; tên `solar:lock-*` kéo theo gói icon
  30MB và hiện trễ.
- CTA phải là `<span>` chép lớp `ol-button`, không phải `ol-button`: `<button>`
  lồng trong `<a>` hay `<button>` là HTML sai.
- Bề ngang nút và bề ngang ô phần trăm đều GHIM; đổi hai con số đó phải đo lại
  ở CẢ hai cỡ gốc (16px và 13.6px), vì icon 14px trong nút không co theo `rem`.
- `lessonCount` của `practice.json` phải khớp `courses.json` cho cùng một môn:
  hai màn đọc cùng cây chương trình, lệch nhau thì người học tưởng phần luyện
  tập thiếu bài so với phần bài giảng.
- Mọi con số trên thẻ phải có trong `ariaLabel()`: `aria-label` của thẻ bọc che
  hết chữ bên trong.
- Màu "xong" của nút và của thanh phải là CÙNG một token
  (`bg-success-surface`); đổi một bên thì đổi cả hai.

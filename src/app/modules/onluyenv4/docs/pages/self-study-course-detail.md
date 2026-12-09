# Màn học khoá mẫu — `/onluyenv4/self-study/lessons/course-detail`

Trạng thái: ☑ nghiên cứu · ☑ đã chốt (ảnh thiết kế người dùng gửi 2026-12-02) ·
☑ đã dựng · ☑ đã đo responsive · ☐ đã merge

Màn học một khoá: bấm một thẻ ở [Bài giảng](#) là vào đây. Thanh trên (Thoát ·
tên mục · công tắc mục lục), khung phát bên trái, mục lục chương → bài → mục
bên phải.

## 1. Route

| URL                                           | component      | vai (`canMatch`)      | trong khung?                         |
| --------------------------------------------- | -------------- | --------------------- | ------------------------------------ |
| `/onluyenv4/self-study/lessons/course-detail` | `CourseDetail` | student (nhóm Tự học) | có, nhưng `chrome: 'player'` ẩn menu |

Tham số truy vấn: `?lesson=<mã mục>` — mục đang học, tham số DUY NHẤT của màn.
Thiếu hoặc sai thì rơi về mục đầu tiên của khoá.

**MỘT đường dẫn cho mọi môn** (quyết 2026-12-08, người dùng): 12 thẻ ở màn
danh sách đều trỏ về đây, đường dẫn KHÔNG mang mã khoá. Hệ quả: bấm thẻ "Vật
lí 12" cũng mở ra khoá mẫu, nên tiêu đề trong mục lục là "Toán - Lớp 12 -
KNTT" chứ không phải tên môn vừa bấm — đây là màn mẫu, chưa phải nội dung
thật. Trả `:courseId` lại cho đường dẫn khi có nội dung thật theo môn.

Nguồn thiết kế: ảnh chụp người dùng gửi trong hội thoại 2026-12-02 (một khung,
trạng thái "đang xem một bài giảng của Toán 12 KNTT"). KHÔNG có file Figma.

## 2. Thư mục và file

```
features/self-study/
├── self-study.routes.ts                            + route lessons/course-detail
└── pages/course-detail/
    ├── course-detail.ts|html|spec.ts               trang: đọc route, ghép ba mảnh
    ├── course-player-bar/                          thanh trên
    ├── course-video/                               khung phát (trình phát GIẢ)
    └── course-outline/                             mục lục bên phải
shared/models/course-detail.types.ts                CourseDetail · Chapter · Unit · Lesson · LessonRef
shared/models/course-lesson-kind.ts                 BẢY loại mục: nhãn · icon · có trình phát không
shared/utils/course-outline.ts|spec.ts              duỗi cây, mục đang mở, % đã học, đồng hồ
core/data/course-detail.json                        KHUNG mục lục (chỉ tên)
core/data/course-detail-data.ts|spec.ts             sinh id · thời lượng · trạng thái, tra theo mã khoá
shared/models/header.types.ts                       `chrome` thêm giá trị `'player'`
layouts/main-layout/main-layout.ts                  `isExamChrome` → `isFullscreenChrome`
```

## 3. Dữ liệu mẫu — `core/data/course-detail.json`

| khoá                  | nội dung                                      | ghi chú                                         |
| --------------------- | --------------------------------------------- | ----------------------------------------------- |
| `bookSeries`          | 3 bộ sách (KNTT · CTST · Cánh diều)           | dùng chung cho mọi khoá                         |
| `defaultBookSeriesId` | bộ sách mặc định                              | `kntt`                                          |
| `outline`             | **MỘT** mục lục mẫu — 3 chương, 7 bài, 36 mục | nội dung Toán 12 KNTT, dùng CHUNG cho cả 12 môn |

**Một mục lục mẫu cho mọi môn** (quyết 2026-12-08, người dùng): màn chi tiết
chỉ cần một bộ nội dung mẫu đầy đủ. Bản trước có `outlines.math` cho Toán và
`defaultOutline` với chỗ trống `{subject}` sinh ra 11 mục lục kiểu "Chương 1.
Kiến thức nền tảng Vật lí 12" — 11 bộ dữ liệu phải nuôi mà không nói thêm
được gì so với một bộ. **Đã xoá cả `defaultOutline` lẫn khung thay chuỗi.**

Phần KHÁC nhau giữa các khoá vẫn giữ: mã khoá, tên khoá, ảnh bìa, và mã của
từng chương · bài · mục (tiền tố bằng mã khoá). Bấm thẻ "Vật lí 12" vẫn mở
đúng khoá Vật lí với tên và bìa của nó, và `?lesson=` không trỏ nhầm khoá.

Có nội dung thật theo môn thì cho `outline` nhận dạng `Record<mã khoá, …>`
trở lại, hoặc gọi API — chỗ sửa nằm gọn trong `course-detail-data.ts`.

`id`, `durationSeconds` và `completed` **KHÔNG nằm trong JSON** — sinh trong
`course-detail-data.ts` theo chỉ số (không `Math.random()`, tải lại ra đúng dữ
liệu cũ): sai một `id` thì mục lục im lặng trỏ nhầm bài.

### Bảy loại mục — `shared/models/course-lesson-kind.ts`

| `kind`        | nhãn      | icon                                 | trình phát |
| ------------- | --------- | ------------------------------------ | ---------- |
| `video`       | Video     | `solar_play_circle_bold`             | **có**     |
| `practice`    | Tự luyện  | `solar_pen_new_square_bold_duotone`  | không      |
| `quiz`        | Kiểm tra  | `solar_clipboard_check_bold_duotone` | không      |
| `document`    | Tài liệu  | `solar_document_text_bold_duotone`   | không      |
| `interactive` | Tương tác | `solar_cursor_square_bold_duotone`   | không      |
| `speaking`    | Speaking  | `solar_microphone_3_bold_duotone`    | không      |
| `media`       | Media     | `solar_gallery_wide_bold_duotone`    | không      |

Mục lục mẫu có **ít nhất một mục mỗi loại** (người dùng 2026-12-08), xếp vào
đúng chỗ hợp lý của bài Toán 12 chứ không dồn thành một "bài trưng bày". Tên
của năm mục loại mới mở đầu bằng chính tên loại ("Kiểm tra 15 phút…",
"Media: …"): đây là màn mẫu để NHÌN cho biết có những dạng nào, mà chip loại
mục ở mép phải hàng thì đã gỡ.

Nhãn và icon chỉ khai ở `COURSE_LESSON_KIND_META` — mục lục và trình phát đều
tra bảng đó. `Record<CourseLessonKind, …>` ép khai đủ: thêm loại thứ tám mà
quên bảng thì TypeScript báo ngay.

Phủ đủ trạng thái: **bảy loại mục**; mục **đã học** (40% đầu) / **chưa học**;
khoá **có ảnh bìa** / **không có ảnh bìa**.

## 4. Bố cục

### 4a. Khối → component olkit

| khối                | phần tử                        | component olkit                       | olkit thiếu gì                                                                                                                                          |
| ------------------- | ------------------------------ | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| thanh trên          | nút Thoát                      | `ol-button color="ghost"` + `ol-icon` |                                                                                                                                                         |
| thanh trên          | viên thuốc tên mục             | `<p>` + class                         | olkit không có "pill tiêu đề"; `ol-badge` quá nhỏ                                                                                                       |
| thanh trên          | công tắc mục lục               | `ol-toggle color="green"`             | **không cắm được icon vào núm** như thiết kế                                                                                                            |
| khung phát          | khung 16:9                     | `ol-aspect-ratio`                     |                                                                                                                                                         |
| khung phát          | thanh tiến trình               | `ol-progress size="sm"`               |                                                                                                                                                         |
| khung phát          | nút phát · toàn màn hình       | `<button>` + `ol-icon`                | `ol-button` không có biến thể ghost TRẮNG trên nền tối (cùng khoảng trống đã ghi ở màn thi)                                                             |
| mục lục             | tiến độ khoá                   | `ol-progress color="success"`         |                                                                                                                                                         |
| mục lục             | dòng số liệu đầu thẻ           | `<p>` + `ol-icon`                     |                                                                                                                                                         |
| mục lục             | icon mục · dấu tích · icon môn | `ol-icon`                             |                                                                                                                                                         |
| mục lục             | khối chương (gập/mở)           | `<li>` + `<button>` + class           | `ol-accordion-item.title` là **chuỗi phẳng**, không có khe cắm cho đầu hàng — không dựng được số chương trong vòng tròn + "12/18 mục" + nhãn "Đang học" |
| mục lục             | hàng mục học                   | `<button>` + class                    | `ol-list-group` không có trạng thái "đang chọn + icon + nhãn phụ"                                                                                       |
| không tìm thấy khoá | trạng thái rỗng                | `app-page-state`                      |                                                                                                                                                         |

### 4b. Responsive

Ngưỡng đo theo **bề ngang khối** (`@container`), không theo cửa sổ.

| khối       | 375px                                                | 768px                                                 | 1024px                                              | 1440px                      |
| ---------- | ---------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------- | --------------------------- |
| thanh trên | Thoát + công tắc (ẩn tên mục, ẩn nhãn "Xem mục lục") | + nhãn "Xem mục lục" (từ 520px), + tên mục (từ 640px) | như 768px                                           | như 768px                   |
| bố cục     | một cột, mục lục XUỐNG DƯỚI                          | một cột                                               | hai cột: phát + mục lục 352px                       | mục lục 400px (từ 1280px)   |
| khung phát | tràn bề ngang cột                                    | tràn bề ngang cột                                     | trần 896px (mục lục mở)                             | trần 1152px khi tắt mục lục |
| mục lục    | thẻ dài hết nội dung, cả trang cuộn                  | như 375px                                             | thẻ cao cố định (`max-h`), DANH SÁCH cuộn bên trong | như 1024px                  |
| đầu thẻ    | `sticky` dưới thanh trên                             | như 375px                                             | đứng yên sẵn (anh em của vùng cuộn)                 | như 1024px                  |

### 4c. Trạng thái rỗng

| vùng       | khi nào rỗng                 | hiện gì                                                          |
| ---------- | ---------------------------- | ---------------------------------------------------------------- |
| cả màn     | _không còn_                  | đường dẫn không mang mã khoá nên không có nhánh rỗng             |
| khung phát | mục đang mở KHÔNG phải video | tấm "Mục &lt;tên loại&gt; đang được xây dựng" + icon của loại đó |
| ảnh bìa    | `coverUrl` rỗng              | nền tối trơn (khung phát) / icon môn (thẻ sách)                  |

## 5. Quyết định đã chốt

Những thứ trông như lỗi nhưng là chủ ý:

- **Trình phát là GIẢ** (2026-12-02). Chưa có API bài giảng nên không có đường
  dẫn video; khung vẽ lại phần vỏ và chạy đồng hồ bằng `setInterval`. Nhìn màn
  hình KHÔNG phân biệt được với video thật. Nối API: bỏ `tick`, thay bằng
  `(timeupdate)` của `<video>`, phần vỏ giữ nguyên.
- **Mục đang học nằm trên URL** (`?lesson=`), không trong signal: gửi link mở
  đúng mục, F5 không nhảy về đầu khoá, Back đi ngược đúng thứ tự.
- **Mỗi chương là MỘT KHỐI có viền** (2026-12-02): dải đầu xanh nhạt (số
  chương · tên · "12/18 mục" · mũi tên) + ruột trắng chứa các bài. Bản trước
  là danh sách phẳng, chương chỉ khác bài ở chỗ có viên thuốc xanh — cuộn
  giữa chừng thì không biết mình đang ở chương nào.
- **Bỏ đường kẻ dọc nối trong chương**: khối có viền đã cho ranh giới thấy
  được, mà đường đó mảnh 1px nên trên nền trắng gần như không thấy.
- **Bỏ thụt lề 48px (`pl-12`) của danh sách bài**: khối có viền đã nói rõ
  "những bài này thuộc chương trên", còn 48px ở cột 352px là một phần bảy bề
  ngang — chính nó đẩy tên mục xuống ba dòng.
- **Mục đang học có vạch dọc bám mép trái** ngoài nền xanh nhạt: giữa một cột
  31 hàng, chỉ đổi nền thì vẫn phải dò.
- **Vòng tròn icon đổi màu theo trạng thái** (brand = đang học, xanh lá nhạt =
  đã học, trung tính = chưa học) để quét mắt một lượt là thấy học tới đâu.
  Dùng bậc `success-medium`, KHÔNG `success-surface`: trong bộ token này
  `*-surface` là mặt ĐẶC (emerald-700) và icon đặt lên đó chìm hẳn.
- **KHÔNG còn chip nào ở mép phải hàng mục** (người dùng 2026-12-02, gỡ hai
  đợt: chip thời lượng trước, rồi chip "Tự luyện"). Hàng chỉ còn icon + tên
  mục, nhờ vậy tên dùng trọn bề ngang — ở cột 352px nhiều hàng rút từ ba
  dòng xuống hai. Thời lượng vẫn hiện trên đồng hồ của trình phát.
  **HỆ QUẢ phải biết**: loại mục nay CHỈ còn icon nói, nên bảy loại phải giữ
  bảy icon khác hình nhau (có ca spec gác), và mỗi hàng mang thêm một nhãn
  `sr-only` ("Video.", "Kiểm tra.") cho trình đọc màn hình — SVG của registry
  không đọc ra được.
- **BẢY loại mục** (người dùng 2026-12-08): Video · Tự luyện · Kiểm tra · Tài
  liệu · Tương tác · Speaking · Media. Nhãn và icon khai MỘT chỗ
  (`COURSE_LESSON_KIND_META`), không rải `if` ở chỗ vẽ: mục lục cần icon,
  trình phát cần nhãn và cần biết có dựng khung phát không — ba chỗ tự đoán
  thì thêm loại thứ tám mà quên một nơi sẽ không có lỗi biên dịch nào, chỉ là
  một mục im lặng hiện icon video.
- **Tên bài là ĐẦU MỤC, không phải dòng mờ nhất khối** (đổi 2026-12-08, người
  dùng): chữ 13px đậm màu chữ chính + huy hiệu icon nền xanh nhạt + `pt-3`
  tách khỏi bài trên. Bản trước là chữ 12px `text-body-subtle` kèm gạch đứng
  2px — cạnh những hàng mục 14px đậm hơn nó, đầu mục lại là dòng mờ nhất, đúng
  ngược vai trò.
- **Các mục cùng một bài nối nhau bằng đường dọc, và thụt vào** (người dùng
  2026-12-08): đường mọc từ tâm huy hiệu của tên bài (`ms-4` khớp `px-1.5` +
  huy hiệu 20px), mỗi mục có một gạch ngang 8px đâm vào giữa icon
  (`before:top-5` = nửa chiều cao hàng, nên vẫn đúng khi tên mục xuống hai
  dòng). Vì sao cần: một chương mở ra có tới 11 mục của ba bài xếp liền mạch,
  không có gì vẽ ranh giới thì cuộn tới giữa không biết mục đang đọc thuộc bài
  nào, mà tên bài đã trôi lên trên. Gạch ngang vẽ bằng `before:` chứ không
  thêm `<span>`: thuần trang trí, thêm phần tử thật thì trình đọc màn hình
  phải bước qua 36 thẻ rỗng.
- **BÀI không bấm được** — nó chỉ gom nhóm, dựng thành nút là hứa một hành
  động không có thật. **CHƯƠNG thì bấm được**: cả dải đầu là nút gập/mở (đổi
  2026-12-02, trước đó không gập được).
- **Gập chương, KHÔNG gập bài**: chương là đơn vị người học nhảy qua cả cụm;
  bài chỉ 3–10 mục, gập thêm một tầng là mỗi lần tìm một mục phải mở hai lần.
- **Trạng thái gập KHÔNG lên URL** (khác mục đang học): nó là cách NHÌN mục
  lục, không phải nội dung đang học.
- **Chương gập mà chứa mục đang học thì đeo dấu "Đang học"**: hàng tô nền
  biến mất, không có dấu gì thì người học tưởng vừa tắt mất bài đang xem.
- **Dấu đó là một CHẤM xanh lá ở góc vòng tròn số chương**, không phải viên
  thuốc chữ (người dùng 2026-12-08). Viên thuốc cũ nằm dưới tên chương là một
  DÒNG THẬT, nên gập/mở chương làm hàng cao lên rồi thấp đi ~22px và cả cột
  mục lục xô lệch; chấm `absolute` thì không chiếm ô nào của bố cục. Đặt chấm
  thành một ô của hàng (cạnh mũi tên) cũng không được: ô đó ăn ~70px bề ngang,
  tên chương ở cột 352px lại xuống hai dòng — vẫn xô lệch, chỉ đổi chiều.
  **HỆ QUẢ cố ý**: dấu cho MẮT nay chỉ còn chấm; chữ "Đang học" ở lại dạng
  `sr-only` cho trình đọc màn hình. Lưu ý xanh lá ở đây KHÁC nghĩa xanh lá
  trong danh sách mục (ở đó là _đã học_) — hai chỗ không bao giờ hiện cùng lúc.
- **Dải đầu chương CHỈ còn tên chương** — dòng "12/18 mục" đã gỡ (người dùng
  2026-12-08). **HỆ QUẢ cố ý**: gập chương lại thì không còn biết chương đó
  học tới đâu; tiến độ chỉ đọc ở đầu thẻ, cho cả khoá. Đổi ý thì trả
  `chapterMeta()` lại vào `course-outline.ts`.
- **Đầu thẻ xếp HAI CỘT** (2026-12-02): bìa sách bên trái, tên khoá + thanh
  tiến độ + dòng số liệu xếp dọc bên phải. Bản ba tầng trước đó (bìa + tên ·
  số liệu · thanh · dòng động viên) để lại một mảng vàng trống dưới bìa và
  cao **157px**; dồn sang cột phải thì chính khoảng trống đó thành chỗ cho
  thanh tiến độ, còn **101px** mà không bỏ thông tin nào (đo 2026-12-02).
- **Cột phải của đầu thẻ xếp BA TẦNG, thứ tự chốt 2026-12-08** (người dùng):
  tên khoá → "12/36 mục đã học" → thanh tiến độ.
- **Dòng số liệu chỉ còn ĐÚNG MỘT con số** (người dùng 2026-12-08): vế động
  viên đổi theo chặng ("· còn 19 mục nữa" · "· bắt đầu thôi!" · "· xong cả
  khoá rồi!") đã gỡ — nó suy ra được từ chính con số bên trái, mà lại là phần
  dài nhất của dòng nên ở cột 352px hay đẩy dòng xuống hai hàng. Khoá rỗng
  vẫn có câu riêng ("Khoá học chưa có bài giảng nào"): "0/0 mục đã học" đọc
  như một lỗi.
- **Thanh tiến độ KHÔNG còn con số phần trăm ở mép phải** (người dùng
  2026-12-08): "12/36 mục đã học" ngay trên nó đã là cùng một phép tính.
  Phần trăm vẫn nằm trong `aria-label` của thanh — trình đọc màn hình không
  "thấy" được chiều dài thanh, bỏ luôn thì nó thành một vệt câm (e2e/spec
  gác nhãn này).
- **Bỏ nhãn "KHOÁ HỌC"** phía trên tên khoá: nó chiếm trọn một dòng để nói
  lại thứ cả cột bên phải đã nói.
- **Nền đầu thẻ: chuyển màu ba điểm dừng + ba vòng tròn trắng mờ** tràn mép
  (2026-12-02) — cùng lối trang trí với đầu trang "Bài giảng"
  (`app-lessons-hero`) nên hai màn đi liền nhau trông cùng một bộ.
  `ol-pattern` KHÔNG dùng được: 20 hoạ tiết của kit là hình cỡ trang
  (~1512×776) phủ bằng `mask-size: cover`, trong khối 400×104 chỉ thấy một
  mẩu cắt ra — đã dựng thử cả `cover` lẫn `repeat`, cả hai ra một mảng phẳng
  không nhận ra hoa văn.
- **Chữ trên nền vàng dùng `text-fg-black`**, không `text-heading` hay
  `text-fg-warning-strong`. Nền vàng là mặt SÁNG CỐ ĐỊNH ở cả hai chế độ
  (yellow-400→600 sáng, yellow-500→700 tối) nên chữ phải tối ở cả hai; hai
  token kia lật màu theo chế độ và đo được **1,83:1** (tiêu đề) · **1,50:1**
  (dòng số liệu) ở chế độ tối — dưới xa ngưỡng 4,5:1. Sau khi ghim:
  **8,69:1** sáng · **4,92:1** tối (đo 2026-12-02, e2e gác lại cả hai chế độ).
  Cùng lý do với chip khối lớp của `app-lessons-hero`.
- **Cả mục lục là MỘT thẻ** (2026-12-02): đầu thẻ (bìa · tên khoá · tiến độ)
  - vùng danh sách cuộn bên dưới. Tiến độ nằm TRONG đầu thẻ vì cuộn tới chương
    3 mà mất tên khoá + tiến độ thì hai thứ người học liếc nhiều nhất lại là
    hai thứ biến mất sớm nhất.
- **Khung thẻ ở `host`, không ở `<nav>`**: trang cha phải chặn chiều cao và
  tắt tràn theo bố cục, mà nó chỉ với tới thẻ host. Để khung ở trong thì viền
  cuộn mất cùng nội dung. Hệ quả: trang cha KHÔNG được đặt `block` lên
  `app-course-outline` nữa (chọi với `flex` của host).
- **Đầu thẻ đứng yên bằng HAI cơ chế**: hai cột — danh sách cuộn bên trong nên
  đầu thẻ đứng yên sẵn; một cột — `sticky`, mốc lấy từ `--outline-top` do
  trang cha đặt. Một khai báo `sticky` phục vụ cả hai; mục lục không tự suy ra
  được mình ở bố cục nào vì cột một-cột lại RỘNG hơn cột hai-cột.
- **Mốc dính là chiều cao ĐO ĐƯỢC của thanh trên** (`ResizeObserver`), không
  ghim số: thanh cao 57px ở điện thoại, 59px từ tablet — ghim số nào cũng sai
  một bên, thiếu thì thanh đè lên đầu thẻ, dư thì hở một lát chữ của hàng
  đang trôi qua.
- **Danh sách GIẤU thanh cuộn**: thẻ hẹp 352px, thanh cuộn 8–15px đẩy nhãn
  thời lượng sát chữ. Bánh xe, kéo chạm, Page Up/Down và Tab vẫn cuộn bình
  thường. `!` là bắt buộc (xem `board-scrollbar.ts`).
- **`overflow-hidden` CHỈ bật ở hai cột**: bật luôn ở một cột thì thẻ thành
  vùng cuộn và `sticky` của đầu thẻ dính vào thẻ (vốn không cuộn) thay vì vào
  trang — tức là mất hẳn tác dụng.
- **Dấu tích "đã học" chồng LÊN icon loại mục**, không thay icon: người học
  cần biết cả hai thứ ở mỗi hàng.
- **KHÔNG có ô chọn bộ sách** (gỡ 2026-12-02 theo yêu cầu người dùng). Dữ liệu
  mẫu mới có mục lục của MỘT bộ sách nên ô đó chỉ đổi được nhãn của chính nó —
  một ô chọn bấm vào mà mục lục không đổi còn khó hiểu hơn là không có.
  `CourseDetail.bookSeries` trong dữ liệu GIỮ NGUYÊN để dựng lại khi có API.
- **Toàn màn hình phóng riêng khung phát**, không phóng cả trang như màn thi —
  phóng cả trang thì mục lục cũng phóng theo, chiếm 1/3 màn hình.
- **Trần bề ngang khung phát đổi theo công tắc mục lục** (896 → 1152px): trần
  cố định thì tắt mục lục ở màn rộng chẳng đổi gì, người học tưởng công tắc hỏng.
- **Cột nội dung của khung KHÔNG có lề ở màn này** (người dùng 2026-12-08):
  `columnPadding()` của `MainLayout` trả chuỗi rỗng khi `chrome: 'player'`,
  nên thanh trên chạy sát mép trên và hai mép bên như thanh của một trình
  phát thật. Màn THI (`chrome: 'exam'`) vẫn giữ lề — component của nó tràn ra
  khỏi lề bằng `-mx-4 -mt-4`, bỏ lề ở đó thì chúng tràn ra ngoài cửa sổ.
- **`chrome` thêm giá trị `'player'`** thay vì dùng lại `'exam'`: khung giống
  hệt nhau nhưng ý định khác, và khung đọc được ý định đó khi hai loại màn cần
  lệch nhau. `isExamChrome` của `MainLayout` đổi tên thành `isFullscreenChrome`.
- **Chuyển mục / Thoát khoá hỏi lại KHI VÀ CHỈ KHI mục hiện tại đang xem dở**
  (người dùng 2026-12-08).
  - **Dở** = đồng hồ đã chạy được một phần và chưa tới cuối. Chưa bấm phát ·
    đã xem hết · mục không có trình phát (Tự luyện, Tài liệu…) đều đi thẳng,
    không hỏi. **Tạm dừng VẪN tính là dở**: chỗ đang xem cũng mất y như đang
    phát. Hỏi mọi lần bấm thì mục lục 36 mục thành 36 cái bẫy, mà duyệt mục
    lục là thao tác thường xuyên nhất của màn này.
  - Điều kiện do CHÍNH trình phát trả lời (`CourseVideo.inProgress`, công khai
    trong khi `elapsed`/`playing` vẫn `protected`). Trang cha đọc qua
    `viewChild` chứ không nhận output bơm lên mỗi giây — bơm lên thì mỗi nhịp
    đồng hồ là một lần dựng lại cả mục lục.
  - Bấm lại CHÍNH mục đang mở thì không hỏi và không điều hướng.
  - Câu mô tả mang TÊN MỤC đang mở — người học mở 36 mục một buổi, hộp nào
    cũng giống hộp nào thì đọc xong vẫn không biết mình sắp bỏ cái gì.
- **Kiểu hộp: dùng lại `app-exam-confirm-modal`, KHÔNG dùng `DialogService`**
  (người dùng chốt 2026-12-08, kèm ảnh mẫu hộp "Rời khỏi bài làm?" của màn
  thi). Thẻ trắng · tiêu đề đậm · nút X ở góc · mô tả xám · hai nút dồn phải
  (phụ viền + chính nền xanh đậm).
  - Bản đầu đi qua `DialogService.confirm()` → `ol-alert-dialog`: hộp CẢNH BÁO
    có vòng icon màu theo `tone` và nút chính đổi màu theo đó. Đúng cho hành
    động phá huỷ, nhưng khác hẳn mẫu. `ExamConfirmModal` vốn đã đúng hình đó
    và đã dùng ở `test-player` + `test-result-overview`, nên dựng thêm một hộp
    nữa chỉ để giống nó là nhân bản. Component nay là hộp xác nhận dùng chung
    của cả khu `self-study`; tên mang chữ "exam" vì gốc của nó — giữ nguyên,
    đổi tên phải sửa 3 màn + spec mà người học không thấy khác gì.
  - **Đổi lại**: hộp nằm trong template màn này chứ không ở `MainLayout`, nên
    trang tự giữ `leaveOpen` + `pendingLeave`. Mọi đường ĐÓNG (nút "Ở lại",
    nút X, Esc, bấm nền) đều đi qua `onLeaveOpenChange` để bỏ việc đang chờ —
    thiếu nhánh đó thì bấm Thoát ở lần sau lại chạy việc chuyển mục của lần
    trước. Có ca thử riêng gác chỗ này.

**Số đo responsive thật** (đo 2026-12-02, Chromium, `e2e/onluyenv4-self-study-course-detail.spec.ts`):
tràn ngang = **0px** ở cả 320 · 375 · 768 · 1024 · 1280 · 1440 · 1920px;
0 lỗi console khi mở màn và đổi mục.

## 6. Còn nợ

- **olkit thiếu**: `ol-toggle` không cắm được icon vào núm (thiết kế có icon
  mục lục trong núm) → icon đang đặt cạnh nhãn chữ. Chưa sửa `projects/olkit/`.
- **olkit thiếu**: `ol-button` không có biến thể ghost TRẮNG trên nền tối →
  hai nút trên thanh điều khiển video là `<button>` trần (giống màn thi).
- **olkit thiếu**: `ol-pattern` không có input cỡ hoạ tiết, nên chỉ dùng được
  cho nền cỡ trang. Hoạ tiết của đầu thẻ đang là SVG vẽ tay (giống
  `app-lessons-hero`).
- **Chưa chọn được bộ sách**: ô chọn đã gỡ (mục 5). Dựng lại khi API trả mục
  lục theo từng bộ sách — dữ liệu `bookSeries` vẫn còn.
- **Mốc dính chỉ đúng khi có `ResizeObserver`**: không có (dựng phía máy chủ,
  jsdom) thì rơi về `3.75rem` ≈ 60px. Đủ dùng vì nhánh một-cột chỉ chạy trên
  trình duyệt thật, nhưng là một số ghim nằm trong `course-detail.html`.
- **Sáu loại mục chưa có màn riêng** (Tự luyện · Kiểm tra · Tài liệu · Tương
  tác · Speaking · Media) — đang hiện tấm "Mục &lt;tên loại&gt; đang được xây
  dựng". Chỉ `video` có trình phát.
- **Chưa có API**: `core/data/course-detail-data.ts` là nguồn duy nhất cần thay.
- **Chưa có tiến độ xem thật**: `completed` là dữ liệu mẫu, bấm xem hết video
  không đánh dấu đã học.
- **Hộp xác nhận KHÔNG chặn nút Back của trình duyệt, gõ đường dẫn khác hay
  đóng tab** — chỉ chặn hai lối ra do màn tự vẽ (hàng mục lục và nút Thoát).
  Hai lối kia cần hai cơ chế khác hẳn và đều có bẫy: `CanDeactivate` cho Back
  (mặc định KHÔNG chạy khi chỉ đổi tham số truy vấn, nên phải tự phân biệt
  "đổi mục" với "rời màn") và `beforeunload` cho đóng tab (trình duyệt chỉ
  hiện câu chữ của chính nó, không hiện được hộp này). Dựng khi trình phát lưu
  tiến độ thật — lúc này chỗ đang xem vốn chưa được lưu ở đâu cả.
- **Đồng hồ vẫn chạy sau lưng hộp xác nhận**: hộp mở mà video không tự tạm
  dừng. Chọn "Ở lại" là xem tiếp đúng chỗ nên không sai, nhưng với video thật
  thì nên tạm dừng khi mở hộp.
- **Cả 12 môn dùng CHUNG một đường dẫn và một khoá mẫu** — bấm thẻ nào cũng
  ra "Toán - Lớp 12 - KNTT". Chờ nội dung thật theo từng môn thì trả
  `:courseId` lại cho đường dẫn.

## 7. Test

| file                                             | gác gì                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shared/utils/course-outline.spec.ts`            | duỗi cây qua ranh giới bài/chương, mục đang mở rơi về mục đầu, % làm tròn xuống, đồng hồ                                                                                                                                                                                                                                                                                                                                                                                     |
| `core/data/course-detail-data.spec.ts`           | 3 chương · 7 bài · 36 mục, **đủ BẢY loại mục**, mã DUY NHẤT và không mang tiền tố mã khoá, chỉ loại có trình phát mới có thời lượng, phủ đủ trạng thái đã học                                                                                                                                                                                                                                                                                                                |
| `pages/course-detail/course-detail.spec.ts`      | đọc `?lesson=` (qua `RouterTestingHarness`), luôn mở khoá mẫu, chọn mục ghi vào URL, toàn màn hình phóng đúng khung, **hộp xác nhận khi rời mục đang xem dở — cả chiều CÓ hỏi lẫn chiều KHÔNG hỏi** (chưa xem gì · xem hết · mục không có trình phát · bấm lại chính mục đang mở), bấm nút THẬT trong hộp (`app-exam-confirm-modal`, không giả lập service), Ở lại thì không điều hướng, câu hỏi mang tên mục, **đóng bằng X rồi mở lối khác không chạy việc của lần trước** |
| `pages/course-detail/course-player-bar.spec.ts`  | Thoát phát sự kiện, công tắc hai chiều, tên mục có `title`, công tắc có tên trợ năng                                                                                                                                                                                                                                                                                                                                                                                         |
| `pages/course-detail/course-video.spec.ts`       | đồng hồ chạy/dừng, không vượt thời lượng, đổi mục reset về 0, **sáu loại không có trình phát đều gọi đúng tên loại của mình**                                                                                                                                                                                                                                                                                                                                                |
| `pages/course-detail/course-outline.spec.ts`     | gập/mở từng chương (`aria-expanded` · `aria-controls` · **chấm "Đang học" + nhãn `sr-only` kèm theo**), bài không bấm được, `aria-current`, dấu tích, **thứ tự ba tầng của đầu thẻ**, dòng số liệu chỉ còn một con số, phần trăm chỉ còn trong `aria-label`, **tên bài nổi hơn hàng mục + đường dọc nối các mục cùng bài**, nhãn `sr-only` loại mục, lớp bọc giữ `line-clamp`, ô dự phòng ảnh bìa, KHÔNG còn `ol-select`                                                     |
| `layouts/main-layout/main-layout.spec.ts`        | `chrome: 'player'` cũng ẩn khung như `'exam'`                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `e2e/onluyenv4-self-study-course-detail.spec.ts` | khung nhường trọn bề ngang, **danh sách cuộn trong thẻ ≥1024px và KHÔNG hiện thanh cuộn**, đầu thẻ đứng yên ở cả hai bố cục (một cột: dính sát dưới thanh trên, không hở), gập chương, F5 giữ mục, tràn ngang 7 mốc                                                                                                                                                                                                                                                          |

## 8. Luật khi sửa trang này

- Mục đang học ghi vào `?lesson=` trên URL — đừng đổi sang signal nội bộ, màn
  sẽ mất khả năng gửi link và F5 giữ chỗ.
- Trình phát là GIẢ (`setInterval`). Thay bằng video thật thì bỏ `tick` trong
  `CourseVideo` và nối `(timeupdate)`; phần vỏ không phải sửa.
- BÀI trong mục lục KHÔNG được dựng thành nút — nó chỉ gom nhóm. CHƯƠNG thì
  là nút gập/mở, và phải giữ `aria-expanded` + `aria-controls`.
- Gập tới tầng CHƯƠNG là hết; đừng gập thêm tầng bài.
- Chương gập mà chứa mục đang học thì phải còn dấu "Đang học" — bỏ dấu là
  người học mất dấu bài đang xem. Dấu đó phải KHÔNG chiếm chỗ trong bố cục
  (nay là chấm `absolute`): dựng lại thành một dòng hay một ô của hàng là
  mục lục xô lệch mỗi lần gập/mở. Giữ nhãn `sr-only` đi kèm — chấm không đọc
  ra được.
- Hộp xác nhận rời mục chỉ bật khi `CourseVideo.inProgress()` đúng. Đừng đổi
  thành hỏi mọi lần: duyệt mục lục là thao tác thường xuyên nhất của màn này.
  Và đừng suy lại điều kiện "đang xem dở" ở trang cha — đồng hồ nằm trong
  trình phát, suy hai nơi là hai nơi lệch nhau.
- Hộp đó là `app-exam-confirm-modal`. Đừng chuyển sang `DialogService`: kiểu
  hộp do người dùng chốt theo ảnh mẫu, mà `DialogService` mở `ol-alert-dialog`
  với vòng icon màu — khác hẳn. Thêm lối ra mới thì phải nối qua
  `askBeforeLeave`, và MỌI đường đóng phải bỏ `pendingLeave`.
- Khung thẻ của mục lục nằm ở `host` của `CourseOutline`; chặn chiều cao và
  `overflow-hidden` do trang cha đặt theo bố cục. Đừng bật `overflow-hidden`
  ở host: nó giết `sticky` của đầu thẻ ở bố cục một cột.
- Mốc dính của đầu thẻ lấy từ `--outline-top` do trang cha đặt. Đừng ghim
  `top-0` trong component: ở bố cục một cột thanh trên sẽ đè lên đầu thẻ.
- Chữ trên nền vàng của đầu thẻ dùng `text-fg-black`. Đừng đổi sang
  `text-heading` / `text-fg-warning-strong`: hai token đó lật màu theo chế độ
  và chữ sẽ chìm vào nền ở chế độ tối (e2e gác tỉ lệ ≥ 4,5:1 ở cả hai chế độ).
- Tên khoá trong đầu thẻ phải nằm trong một lớp bọc block: `line-clamp` chạy
  bằng `display: -webkit-box`, mà flex item bị blockify nên đặt thẳng lên
  `<h2>` thì việc cắt dòng im lặng mất tác dụng.
- Vùng danh sách giấu thanh cuộn bằng `[scrollbar-width:none]!` +
  `[&::-webkit-scrollbar]:hidden!` — phải có `!`, `isolation.css` của olkit
  nằm ngoài layer nên thắng class Tailwind thường.
- Nhãn và icon của loại mục chỉ khai ở `shared/models/course-lesson-kind.ts`.
  Đừng viết thẳng chuỗi "Tự luyện"/"Kiểm tra" hay tên icon vào template: bảy
  loại mà mỗi nơi tự đặt tên thì mục lục và trình phát sẽ gọi cùng một loại
  bằng hai tên khác nhau. Thêm loại mới thì thêm vào bảng đó là xong — và
  thêm ít nhất một mục của nó vào `course-detail.json` (ca spec gác đủ bảy).
- Chỉ loại có `hasPlayer` mới sinh thời lượng và mới dựng trình phát. Đừng
  gán `durationSeconds` cho mục tự luyện hay tài liệu: chẳng chỗ nào vẽ nó ra,
  chỉ còn là một con số sai nằm trong dữ liệu chờ ai đó tin theo.
- Tên bài phải NỔI HƠN hàng mục bên dưới nó, và các mục cùng một bài phải
  thụt vào + nối bằng đường dọc. Đây là thứ duy nhất nói "những mục này cùng
  một bài" khi tên bài đã cuộn khuất lên trên.
- Dấu tích "đã học" chồng lên icon loại mục; đừng đổi icon theo trạng thái,
  mỗi hàng phải nói được CẢ loại mục lẫn đã học hay chưa. Vòng tròn đổi màu
  là tín hiệu THỨ HAI, không được thay dấu tích — màu không bao giờ là tín
  hiệu duy nhất.
- Nền trạng thái lấy bậc `*-medium` / `*-soft`, KHÔNG lấy `*-surface`: trong
  bộ token này `*-surface` là mặt đặc, icon và chữ đặt lên sẽ chìm.
- Toàn màn hình gọi trên khối sân khấu của `CourseVideo`, KHÔNG trên
  `document.documentElement` — phóng cả trang thì mục lục phóng theo.
- `id`, thời lượng và trạng thái đã học SINH trong `course-detail-data.ts`,
  không viết tay vào JSON; JSON chỉ giữ tên chương · bài · mục.
- Màn dùng MỘT đường dẫn `lessons/course-detail` cho mọi môn — đừng thêm lại
  `:courseId` nếu dữ liệu vẫn chỉ có một khoá mẫu: tham số đó sẽ không phân
  biệt được gì, mà kéo theo cả nhánh "không tìm thấy khoá học" phải nuôi.
- JSON giữ ĐÚNG MỘT `outline` dùng chung cho cả 12 môn. Đừng dựng lại khung
  sinh mục lục theo môn (`{subject}`): 11 bộ dữ liệu đó chỉ khác nhau ở tên
  môn thay vào. Có nội dung thật theo môn thì đổi `outline` thành
  `Record<mã khoá, …>` hoặc gọi API.
- Bề ngang khung phát phải có trần, và trần đó phải đổi theo công tắc mục lục.
- Màn dùng `chrome: 'player'`; đừng đổi sang `'exam'` (ý định khác) hay bỏ đi
  (menu trái sẽ chen vào, khung video còn chưa đầy 600px ở 1280px).

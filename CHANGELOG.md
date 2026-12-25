# Nhật ký thay đổi

Mọi thay đổi đáng kể của `@edmicro/olkit`.

Bản này viết cho người dùng gói: chỉ kể thứ đi vào `dist/olkit`. Sửa ở docs app
(`src/`) không có trong đây vì gói publish không chứa nó.

---

## Chưa phát hành

### Đã thêm

- Theme `tieu-hoc` (sáng + `.dark`) và `thpt` (sáng + `.dark`) trong `tokens.css`, cùng bộ token
  component `--ol-btn-min-h`, `--ol-pagination-size`, `--ol-pagination-active-bg`,
  `--ol-pagination-active-color`, `--ol-field-bg`, `--ol-field-border`.
- `ol-button [popoverTarget]`: truyền `[attr.popovertarget]` xuống `<button>`; `[data-noi-dung]`
  dùng `inline-flex items-center justify-center gap-2`; hỗ trợ `--ol-btn-min-h`.
- `ol-pagination`: trang hiện tại dùng `--ol-pagination-active-bg` / `--ol-pagination-active-color`
  và kích thước nút theo `--ol-pagination-size`.
- `ol-input`, `ol-select`: hỗ trợ `--ol-field-bg` và `--ol-field-border` với fallback về token cũ.
- `ol-app-nav [size]="'lg'"`: ô menu dọc cao 48px cho giao diện tiểu học.
- `ol-modal`: thêm slot `[modalHero]` phía trên khung hộp thoại; `mobileSheet` đổi breakpoint sang
  `max-md:` (767px).
- `ol-chart`: thêm `[expandable]` (mặc định `true`) để ẩn/hiện cụm zoom và `[bare]` (mặc định
  `false`) để bỏ khung card bọc ngoài.
- `ol-segmented`: thêm `[size]="'lg'"` (48px) và `[pill]` (`rounded-full`).
- `ol-button [align]="'start'"`: nút dạng dòng, chữ canh trái và xuống dòng được. `[active]`: nền
  nhạt màu thương hiệu. `[dashed]`: viền đứt. `[disabledReason]`: nút khóa vẫn nhận chuột và Tab
  để hiện lý do, đọc bằng `aria-disabled`.
- `ol-drawer [floating]`: khung nổi cách mép, bo bốn góc. Khoảng hở: `--ol-drawer-gap`.
- `OL_CLOSE_HINT`: in phím (vd "Esc") cạnh dấu ✕ của `ol-drawer`, `ol-modal`, khai một lần cho cả app.
- `ol-app-nav [size]="'sm'"`: menu dọc gọn. `[footerPlacement]="'bottom'"`: khe chân menu nằm sát
  thẻ tài khoản.
- `ol-segmented [iconOnly]`: chỉ hiện icon, nhãn vào tooltip.
- `ol-data-table [headerStyle]`: kiểu tiêu đề tách khỏi `appearance`. `cellOverflow="wrap-all"`:
  hiện đủ mọi chữ. `(exportCancel)`: báo khi file xuất bị bỏ vì bộ lọc đổi. `[rowSelectable]`:
  khóa ô chọn của từng dòng, trả chuỗi thì hiện làm lý do.
- `ol-card [fullHeight]`: thẻ cao hết khung chứa.
- `ol-kbd [tone]="'inherit'"`: phím trên nền màu đậm.
- `ol-input [(passwordVisible)]`: app tự mở ô mật khẩu.
- `olEdgeFade` (`core`): mờ mép còn cuộn ngang được; `ol-tabs`, `ol-segmented` đã dùng.
- `--ol-modal-radius`: bo góc khung `ol-modal`.

### Đã đổi

- Lớp mặc định: `--z-drawer-backdrop` 52, `--z-drawer` 54, `--z-dropdown` 56 (trước là 30, 40, 50),
  để ngăn kéo mở từ `ol-modal` không nằm dưới nó. App tự đặt `z-index` 30–55 cần xem lại.
- `ol-data-table [selectable]`: dạng thẻ cũng có ô chọn, "Chọn cả trang" và thanh hàng loạt.
  Muốn như cũ thì đặt `[cardSelectable]="false"`.
- `ol-segmented` tràn ngang thì tự cuộn mục đang chọn vào giữa.
- `ol-kbd size="sm"`: bỏ viền, bo 6px, chữ thường thay chữ đơn cách.

### Đã sửa

- **`olTooltip`**: guard trước `ngOnInit` để tránh lỗi `NG0950` khi nút nhận `focus` sớm trước
  lần vẽ đầu tiên.
- **`provideOlIcons` lồng nhau**: icon đặt trong nút mở của `ol-dropdown` và component có bảng
  riêng không còn trống ở bản production. Cần `@edmicro/olkit-icons` cùng đợt.
- **`ol-data-table` xuất nhầm dữ liệu** khi bộ lọc đổi trong lúc chờ `fetchAll`: nay bỏ kết quả cũ.
- **Nút "Chọn tất cả N" của `ol-data-table`** không còn hiện mãi khi `fetchAll` có trần.
- **Chữ dài trong thẻ của `ol-data-table`** xuống dòng thay vì cắt "…".
- **`ol-tabs` chỉ nối `selectedIndex`** nay về được tab đầu khi app đặt lại 0.
- **⌘/Ctrl + Enter ở `ol-tag-input`, `ol-autocomplete`** để biểu mẫu nhận phím gửi.
- **`ol-autocomplete` truyền `[value]`** nay hiện đúng nhãn, trước đây ô trống.
- **Vùng chạm từ 44px trên màn cảm ứng**: lịch của `ol-datepicker`, `ol-tabs`, `ol-button size="xs"`, nút ✕ của `ol-badge`,
  `ol-toast`, ô `ol-checkbox` không nhãn.
- **`ol-checkbox` không nhãn** thẳng hàng với chữ đứng cạnh.
- **Ô nhập trên màn cảm ứng** cao từ 44px, chữ 16px để Safari không tự phóng to trang.
- **`ol-app-nav`** bỏ nút Menu ở thanh đáy khi khay không có gì.

## 2.2.13 — 2026-12-25

### Đã thêm

- `ol-data-table [paginationUnit]`: đơn vị ở chân bảng, mặc định "bản ghi".
- `ol-data-table [columnsResizable]`: nhớ bề rộng theo `storageKey`, kéo được bằng phím
  ←/→, `resetPrefs()` trả về mặc định; mép kéo báo bề rộng cho trình đọc màn hình.
- `ol-data-table [loadingMode]`: mặc định `'keep'`, tải lại khi đang có dòng thì giữ dòng
  cũ (mờ, khóa bấm, vạch chạy ở mép trên) thay vì đổi sang khung xương. Muốn như cũ:
  `'skeleton'`.
- `ol-data-table [rowLabel]`: tên dòng cho bộ đọc màn hình, dùng khi cột đầu là mã.
- `--ol-modal-body-gap`: khoảng cách từ tiêu đề và hàng nút tới nội dung `ol-modal`;
  không đặt thì như cũ.
- `OlToastService.show({ id })` trùng `id` đang hiện: đổi nội dung tại chỗ. Thêm `pause(id)`,
  `resume(id)` và `ol-toast (pausedChange)`.
- `ol-modal [ariaLabel]`: tên cho bộ đọc màn hình khi tiêu đề tự vẽ trong thân.
- `ol-drawer`, `ol-modal` `[beforeClose]`: hỏi trước khi người dùng đóng bằng Esc, nền hoặc ✕;
  trả `false` hay Promise ra `false` thì ở lại. Đóng bằng mã không hỏi.
- `ol-modal [headless]`: chỉ còn khung, nơi dùng tự vẽ phần đầu và thân.
- `ol-input [passwordToggle]`: nút hiện, ẩn mật khẩu khi `type="password"`.
- `ol-button [fullWidth]`: nút giãn hết khối chứa.
- `ol-segmented [equalWidth]`: các mục rộng bằng mục dài nhất.
- `ol-kbd size="sm"`: phím cao 20px.

### Đã sửa

- **⌘/Ctrl + Enter ở `ol-select` mở danh sách** thay vì để biểu mẫu nhận phím gửi.
- **Nhãn của `ol-datepicker` thấp hơn `ol-input` cùng hàng 4px.**
- **Nút ✕ của `ol-drawer`, `ol-modal`, mục `ol-segmented`** có vùng chạm từ 44px, nút gỡ thẻ của
  `ol-tag-input` từ 32px trên màn cảm ứng.
- **`ol-tag-input` khóa làm mờ cả thẻ**, chữ thẻ khó đọc. Nay chỉ đổi nền ô.
- **Lớp nổi đóng cái là biến mất**: dropdown, select, popover, lịch, menu dòng của bảng nay
  mờ và thu nhẹ trong 110ms, khớp với hiệu ứng lúc mở. Panel thật vẫn gỡ ngay, phần mờ là
  bản sao không nhận chuột và focus. `OlOverlayContainer.fadeOut()` để lớp tự dựng dùng chung.
- **Nền tối: ô chưa tích của `ol-checkbox`, `ol-radio` trắng đặc** trông như đã chọn. Nay
  xám nổi; nền sáng giữ nguyên.
- **Nền tối: mục đang chọn của `ol-segmented` chìm dưới rãnh.** Nay sáng hơn rãnh.
- **Thẻ đã chọn của `ol-select [multiple]`, `ol-autocomplete` tràn khỏi ô khi nhãn dài.** Nay
  cắt "…"; nút gỡ thẻ có vùng chạm 32px trên màn cảm ứng.
- **`ol-toast` tắt không có hiệu ứng**: nay bay ra đúng mép đã bay vào, 220ms, các toast còn
  lại trượt vào chỗ trống thay vì giật.
- **Thanh thời gian của `ol-toast` nhảy từng nấc 50ms**: nay chạy bằng CSS. Bỏ `progress` của
  `OlToast`.
- **Rê chuột vào `ol-toast` thì thanh dừng mà toast vẫn tắt**: nay dừng cả giờ tắt.
- **Thanh thao tác hàng loạt của `ol-data-table`** mờ vào, mờ ra thay vì bật tắt.
- **Khung xương của `ol-data-table` lệch với hàng thật**: có ô chọn, căn theo cột, cao
  bằng hàng một dòng; tối đa 20 dòng thay vì 10.
- **`olTooltip` giật khi rê chuột nhanh**: mỗi lúc chỉ một tooltip, sang phần tử kế thì
  hiện ngay thay cái cũ, rời đi thì mờ dần 100ms; tooltip không còn hứng chuột.
- **Kéo mép cột của `ol-data-table` chạy lệch chuột** khi cột đứng sau cột co giãn, và
  cột co giãn bị bóp mất khi kéo cột khác rộng ra.
- **Thanh đáy của `ol-app-nav` không ô nào sáng** khi trang đang xem chỉ có trong
  khay. Nay nút Menu sáng.
- **Nút của `ol-modal [mobileSheet]` dồn góc phải trên điện thoại.** Nay chia đều
  bề ngang như `ol-drawer-footer`.
- **Thẻ của `ol-data-table` có dấu "-" đứng một mình** khi cột huy hiệu dùng
  template mà không có giá trị. Nay huy hiệu có `value()` rỗng thì ẩn.
- **Hộp thoại mở từ menu tài khoản của `ol-app-nav` bị đóng ngay.** Bấm "Đăng
  xuất" rồi mở hộp xác nhận trong `(userAction)` thì không thấy gì. Nay menu đóng
  xong mới phát.
- **`ol-data-table` đổi trang vẫn đứng ở giữa danh sách.** Nay cuộn về dòng đầu
  khi đổi trang, cỡ trang, từ khoá hoặc bộ lọc.
- **`ol-data-table` xuất toàn bộ ghép sai cột** khi cột đổi trong lúc chờ. Nay
  file theo cột lúc bấm xuất.
- **`ol-pagination` giữ số trang cũ khi nơi dùng đặt `pageIndex` về 1.** Bấm
  sang trang 3 rồi đổi bộ lọc thì danh sách về trang 1 mà chân trang vẫn "Trang
  3". Nay theo giá trị vừa đổi. `ol-data-table` hết lỗi này theo.
- **`ol-alert-dialog` có tên "Hộp thoại" với bộ đọc màn hình.** Nay đọc đúng
  `heading`. Hộp bị huỷ khi đang mở cũng không còn nuốt phím Esc của lớp dưới.
- **`ol-data-table [fitViewport]` sai chiều cao sau khi đổi cỡ cửa sổ.** Mở ở cỡ
  điện thoại rồi phóng rộng (hoặc xoay máy tính bảng) thì bảng bị ngắn hay dài
  quá trang tới khi tải lại. Nay tìm lại khối cuộn bao ngoài mỗi lần đo.
- **Chân bảng `ol-pagination appearance="ghost"` mỗi thứ một cỡ.** Nút trang, dấu
  "…" và ô chọn số dòng nay cùng cao 36px, chữ 14px (cảm ứng 44px). Ô chọn số
  dòng dùng `ol-select` thay cho `<select>` gốc nên giống mọi ô chọn khác. Màn
  hẹp: số trang sát trái, ô chọn sát phải. `appearance="outline"` giữ nguyên.
- **Menu tài khoản của `ol-app-nav` sát nhau.** Mỗi dòng cao 36px, đường kẻ cách
  chữ 4px và chạy hết bề ngang, icon cách chữ 10px.
- **Thanh chọn nhiều của bảng: nút 48px và xếp hai hàng dù đang dùng chuột.**
  Bảng coi mọi khối hẹp hơn 768px là màn cảm ứng. Nay nút chỉ to (`'l'`) khi
  thiết bị cảm ứng (`pointer: coarse`); dùng chuột thì `'sm'`, thanh nằm một
  hàng từ 480px. `buttonSize` của `olDataTableBulkActions` và
  `olDataTableCardActions` theo cùng quy tắc.
- **Danh sách chọn tô hai dòng cùng lúc khi rê chuột.** `ol-select`,
  `ol-cascade-select`, `ol-autocomplete`: nền đánh dấu nay chạy theo chuột và
  bàn phím chung một chỗ (cách của ReUI/shadcn), mục đang chọn chỉ còn dấu ✓.
  Phím ↑↓/Enter đi tiếp từ dòng đang rê.
- **Menu và danh sách chọn quá dày.** `ol-dropdown-item`, menu dòng của bảng,
  `ol-select`, `ol-cascade-select`, `ol-autocomplete` theo số đo ReUI/shadcn:
  dòng 28px (trước 36px), đệm khung 4px, chữ thường, các dòng sát nhau. Thiết bị
  cảm ứng giữ 44px. Menu dòng của bảng không còn phình 44px khi cửa sổ hẹp mà
  dùng chuột.
- **Menu dòng của bảng lồi ra ngoài nút "⋯".** Panel được đo khi chưa
  `position: fixed` nên ra 160px thay vì bề rộng thật; nay đặt trước khi đo.
- **Nút sao chép (`ol-clipboard`) làm lại.** Input mới `text`: giá trị và biểu
  tượng nằm chung một nút, rê vào nền ôm cả hai, bấm vào chữ cũng chép. Biểu tượng
  nét mảnh chuyển mượt sang dấu ✓ được vẽ dần, nền ngả xanh rồi tự trả về; tôn
  trọng `prefers-reduced-motion`. Trình duyệt từ chối thì báo hỏng (`failedText`),
  trước đây im lặng. `copiedText` thành chú thích và lời đọc cho trình đọc màn
  hình, không chèn chữ làm lệch hàng.
- **Thanh đáy điện thoại và khay menu (`ol-app-nav`).** Mục đang xem có viên nền
  màu thương hiệu nở ra quanh icon, nhãn đậm hơn; nhấn thì icon lún nhẹ. Nút Menu
  xoay ba vạch thành ✕ khi khay mở. Khay trượt lên và xuống trọn chiều cao trong
  300ms, bo góc trên lớn hơn; bật giảm chuyển động thì chỉ mờ dần.
- **Rê chuột không thấy nền.** Nút sao chép và nút "⋯" trong bảng có nền trùng màu
  dòng đang rê, nay đậm hơn dòng một bậc. Mục chưa chọn của `ol-segmented` và
  tiêu đề cột sắp xếp được của `ol-data-table` trước đó không có nền.
- **Chế độ Gọn giống hệt chế độ Bảng** khi app đặt `density="compact"`. Gọn nay
  luôn thấp hơn Bảng một bậc: hàng 32px (chuột), màn cảm ứng giữ vùng chạm 44px.
- Thẻ của bảng: nhãn–giá trị tự chia cột theo bề rộng thẻ, giá trị đậm màu hơn nhãn.
- Thêm biến `--bg-menu-highlight` (mặc định theo `--bg-tertiary-medium`): nền
  dòng đang rê của danh sách chọn, `ol-dropdown-item`, `ol-command`, menu dòng
  của bảng. App chỉnh nhạt hơn mà không đổi nền hover của nút.
- **Thanh chọn nhiều nằm khuất sau thanh điều hướng cố định ở đáy trang.** Thêm
  biến CSS `--ol-data-table-sticky-bottom` (mặc định `0px`): app đặt bằng chiều
  cao thanh đáy.

- Build gói không còn vỡ vì TS2308 (`matchesSearch` vừa ở `@edmicro/olkit/core`
  vừa ở `@edmicro/olkit/data-table`): hàm lọc dòng nội bộ của bảng đổi tên thành
  `matchesRowSearch` và không export; spec `data-table-entry.spec.ts` chặn entry
  bảng export tên trùng `core`.

- **Hộp thoại, dropdown, popover, lịch, menu dòng không có hiệu ứng mở.** Class
  `animate-in fade-in zoom-in-95` thuộc gói tailwindcss-animate mà olkit không
  cài, nên không chạy gì. Nay dùng keyframes thật: `ol-modal` mờ + phóng nhẹ khi
  mở (200ms) và khi đóng (150ms); lớp nổi mở bằng utility `ol-pop` (140ms) trong
  `styles/theme.css`. Có nhánh giảm chuyển động (`prefers-reduced-motion`).
- `ol-modal` dài hơn màn: chỉ thân cuộn, tiêu đề và chân đứng yên (trước đó cả
  hộp cuộn, nút Lưu nằm ngoài màn).
- `ol-data-table [fitViewport]` trong khối cuộn riêng (`<main>` cao 100dvh) đo
  sai, bảng cao bằng nội dung và mất phân trang.
- `ol-data-table [columnsResizable]` làm tiêu đề cột hết dính khi cuộn.
- `olTooltip` ẩn khi bấm phần tử, không còn đè lên menu vừa mở.
- `ol-drawer-footer` bố cục 2 và 3 nút: nút giãn đều hết cột.

### Thêm mới

**Lớp phủ và bảng theo kiểu gọn (opt-in, mặc định cũ giữ nguyên).**

- `ol-modal [mobileSheet]`: dưới 640px thành tấm trượt từ đáy.
- `ol-drawer-header [sticky]`, `ol-drawer-footer [sticky]`: ghim khi thân cuộn.
- Biến CSS `--ol-overlay-padding` (mặc định 12px): đệm chung của modal và drawer.
- `ol-data-table appearance="plain"`, `ol-pagination appearance="ghost"`.
- `ol-data-table`: `striped`, `cellBorder`, `stickyActions`, `columnsResizable`,
  cột `maxLines`. `ol-tabs variant="segmented"`. `ol-button` xs/sm có vùng chạm
  44px trên màn cảm ứng.

**`ol-data-table` — bảng gọn, cao vừa màn, chữ mịn.** Mọi mặc định cũ giữ nguyên
(trừ đệm ngang/cỡ chữ của mật độ `compact`, xem dưới).

- `fitViewport` (mặc định `false`): khung cao vừa khung nhìn — bảng đo đỉnh
  khung và phần nằm dưới, đặt chiều cao để chạm đáy màn; thân cuộn trong khung,
  tiêu đề dính, phân trang luôn ở đáy. `fitViewportMinWidth` (768) dưới mức này
  thì theo nội dung; `fitViewportMinHeight` (360) chặn dưới. `height` thắng.
- `bordered` (mặc định `true`): `false` bỏ viền + bo góc khung, cho bảng sát
  mép trong thẻ đã có viền (trước đó hai lớp viền, lộ góc bo 12px ở tiêu đề).
- `cellOverflow` (`'wrap' | 'truncate'`, mặc định `'wrap'`) và cột `wrap?`:
  một dòng cắt "…", rê chuột hiện đủ qua `title` chỉ khi ô thật sự bị cắt.
- Khung luôn `antialiased` (chữ mịn trên macOS).
- Mật độ `compact`: ô và tiêu đề `px-3` (trước `px-4`), chữ ô 13px (trước 14px,
  bằng bảng Mantine `fontSizes.sm`), chân phân trang `px-3 py-2`. Hàng một dòng
  vẫn 40px.

**`ol-drawer` — thêm các input/output theo PrimeNG Drawer.** Mọi input cũ giữ
nguyên tên và mặc định.

- `width` (`number | null`, mặc định `null`): phần trăm màn hình theo trục
  trượt — chiều ngang với `left`/`right`, chiều cao với `top`/`bottom`. Có giá
  trị thì thay `size`. `<= 0` hoặc không phải số hữu hạn thì coi như chưa đặt,
  dùng `size`; trên 100 kẹp về 100, lẻ dưới 1 (vd `0.5`) kẹp lên 1.
- `fullScreen` (mặc định `false`): phủ kín màn hình, bỏ qua `size`/`width`.
- `modal` (mặc định `true`): `false` thì không lớp phủ, không giữ focus trong
  ngăn kéo, không khoá cuộn trang, không `aria-modal`. Escape vẫn đóng nếu
  `closeOnEscape`.
- `heading`, `description`, `icon`, `headingLevel` (mặc định `2`): có `heading`
  mà không lắp `<ol-drawer-header>` thì ngăn kéo tự dựng phần đầu; nút ✕ của nó
  đóng ngăn kéo và theo `showClose`.
- `closeLabel` (mặc định `'Đóng'`): tên trình đọc màn hình của nút đóng.
- `panelClass`, `backdropClass`: class nối thêm vào panel / lớp phủ, không
  thay class sẵn có.
- `appendTo` (`'self' | 'body'`, mặc định `'self'`): `'body'` chuyển lớp phủ +
  panel vào `.ol-overlay-container` khi mở, thoát khỏi tổ tiên có
  `transform`/`overflow`.
- `headless` (mặc định `false`): không đệm, không nút đóng, không phần đầu mặc
  định — tự vẽ hết qua `ng-content`.
- `(opened)`: phát khi ngăn kéo mở.
- Panel có tiêu đề (phần đầu mặc định hoặc `<ol-drawer-header heading>`) thì
  gắn `aria-labelledby` tới tiêu đề và `aria-describedby` tới dòng mô tả;
  không có tiêu đề thì vẫn dùng `ariaLabel`.

**`ol-drawer-header` — `headingId`, `descriptionId`, `closeLabel`,
`autoClose`.** `id` của tiêu đề và dòng mô tả (tự sinh, truyền vào khi cần id
cố định) và tên trình đọc màn hình của nút ✕ (mặc định `'Đóng'`). Nút ✕ có
thêm `data-ol-dismiss` nên mở ngăn kéo thì focus vào ô nhập đầu tiên chứ không
vào nút đóng. `autoClose` (mặc định `true`): xem mục Thay đổi bên dưới.

**`ol-select`, `ol-cascade-select` — input `searchFn`.** Hàm lọc riêng
`(option, query) => boolean` (`query` là chữ đang gõ, đã `trim()`), thay hẳn
cách lọc mặc định. `null` (mặc định) thì dùng `matchesSearch`. Ở
`ol-cascade-select` hàm áp cho cả hai bên; ở `ol-select` bị bỏ qua khi
`remoteSearch` (nơi gọi tự lọc).

**`@edmicro/olkit/core` — `matchesSearch(text, query)` và kiểu `OlSearchFn`.**
Hàm so khớp ô tìm mà hai component trên dùng làm mặc định; export để app tự
ghép vào `searchFn` của mình.

**`ol-modal-header`, `ol-drawer-header` — `size`, `iconColor`, khe
`[headingSuffix]`.** Hai header dùng chung một API:

- `size` (`OlHeaderSize`: `'sm' | 'base' | 'lg'`, mặc định `'base'`): đổi cùng
  lúc khung icon, cỡ tiêu đề, cỡ mô tả và nút ✕.

  | `size` | Khung icon | Tiêu đề    | Mô tả       | Nút ✕ |
  | ------ | ---------- | ---------- | ----------- | ----- |
  | `sm`   | 36px       | `text-lg`  | `text-sm`   | 32px  |
  | `base` | 48px       | `text-xl`  | `text-sm`   | 36px  |
  | `lg`   | 64px       | `text-2xl` | `text-base` | 40px  |

- `iconColor` (`IconShapeColor`, mặc định `'white'` — nền trắng có viền như
  Figma): `'brand'`, `'red'`, `'yellow'`, `'green'` cho khung icon nền nhạt
  không viền, vd hộp xác nhận. Trước đây màu khoá cứng `white`, phải đè bằng
  `::ng-deep`.
- Khe `[headingSuffix]`: nội dung (vd badge trạng thái) nằm cùng hàng, ngay sau
  tiêu đề; tiêu đề dài vẫn cắt `…`. Chỉ hiện khi có `heading`. Trước đây
  `<ng-content>` chỉ chiếu xuống DƯỚI tiêu đề, nên muốn badge cạnh tiêu đề phải
  bỏ `heading` và tự vẽ thẻ tiêu đề.

`ol-modal` và `ol-drawer` thêm `headerSize` và `iconColor`, chuyển xuống phần
đầu chúng tự dựng (đặt `headerSize` vì `size` đã là bề rộng panel). Lắp
`<ol-modal-header>`/`<ol-drawer-header>` riêng thì đặt thẳng trên header đó.

**`@edmicro/olkit/core` — kiểu `OlHeaderSize` và bảng
`OL_HEADER_SIZE_CLASSES`.** Thang cỡ dùng chung của hai header trên.

### Thay đổi

**`ol-drawer-header` — tiêu đề to bằng `ol-modal-header`.** Hai header giờ
chung một thang cỡ (thang của Figma `ol-modal-header`), nên ở cỡ mặc định tiêu
đề ngăn kéo đổi từ `text-base` semibold (16px) sang `text-xl` bold (20px), nút ✕
từ 32px lên 36px. Áp cho cả phần đầu `ol-drawer` tự dựng từ `heading`. Ngăn kéo
hẹp có tiêu đề dài sẽ cắt `…` sớm hơn — kiểm lại bằng mắt; cần nhỏ lại thì đặt
`size="sm"` (hoặc `headerSize="sm"` trên `ol-drawer`).

**`ol-modal-header`, `ol-drawer-header` — căn giữa khi không có mô tả.** Không
có `description` thì icon, tiêu đề và nút ✕ căn giữa theo chiều dọc; trước đây
tiêu đề một dòng nằm sát mép trên khung icon 48px. Có mô tả thì vẫn căn trên vì
mô tả dài có thể xuống dòng.

**`ol-select`, `ol-cascade-select` — tìm theo đầu từ và chữ cái đầu.** Ngoài
chuỗi con không dấu như trước, giờ còn khớp khi MỌI từ gõ vào là đầu của một từ
trong nhãn, bỏ qua dấu câu (`10 ly hoa` → `10 LÝ - HÓA`), hoặc là chữ cái đầu
của các từ liền nhau (`12 sn` → `12 SONG NGỮ`). Mục nào trước đây khớp thì vẫn
khớp; kết quả chỉ rộng thêm. Cần cách cũ thì truyền `searchFn`.

**`ol-drawer` — `(closed)` phát ở MỌI lần đóng**, kể cả khi cha ghi thẳng
`[(isOpen)]`/`[isOpen]` về `false`; trước đây chỉ phát khi gọi `close()`. Gọi
`close()` vẫn chỉ phát một lần.

**`ol-drawer-header` — nút ✕ trong `ol-drawer` tự đóng ngăn kéo.** Trước đây ✕
chỉ phát `(closeClick)`; không nối `(closeClick)="d.close()"` thì bấm ✕ không
có gì xảy ra. Giờ ✕ phát `(closeClick)` rồi đóng ngăn kéo chứa nó. Nơi đã nối
`(closeClick)="d.close()"` vẫn chạy, `(closed)` vẫn phát đúng một lần. Cần hỏi
xác nhận trước khi đóng thì đặt `[autoClose]="false"`: ✕ chỉ phát
`(closeClick)` như cũ. Header đứng ngoài `ol-drawer` không đổi.

**`ol-drawer` — chiều cao theo `dvh`.** Chiều cao đầy đủ dùng `dvh` thay
`100vh` (`h-screen`), trần chiều cao panel `top`/`bottom` là `max-h-dvh` thay
`max-h-full`, nên trên điện thoại đáy panel không bị thanh địa chỉ che. `width`
cũng theo cùng trần, không tràn khỏi màn hình. Panel `top`/`bottom` bo góc
phía trong (`rounded-b-lg` / `rounded-t-lg`).

### Sửa lỗi

**`ol-drawer` hiện/ẩn tức thì, không trượt.** Panel và lớp phủ nằm trong
`@if (isOpen())` nên bị thêm/gỡ ngay, class `transition-transform` không có gì
để chạy. Giờ panel trượt vào/ra theo cạnh (`placement`), lớp phủ mờ vào/ra, chế
độ `fullScreen` mờ + phóng nhẹ; panel ở lại trong trang tới khi hoạt họa ra xong.
Người dùng bật "giảm chuyển động" thì chỉ còn mờ ngắn. Xem
`documents/bugs/BUG-038-drawer-hien-an-tuc-thi-khong-truot.md`.

**`ol-drawer` đóng có thể nhả focus và khoá cuộn của lớp khác.** Ngăn kéo gọi
`OlFocusTrapService.release()` cả khi chưa từng giữ focus, nên dựng một ngăn
kéo đang đóng trong lúc modal mở làm nền trang cuộn lại và focus thoát khỏi
modal. Giờ chỉ nhả khi chính nó đã giữ.

**`ol-select`, `ol-autocomplete`, `ol-timepicker` — panel lệch khỏi ô nhập.**
Panel neo vào cả host (nhãn + ô + chữ trợ giúp) thay vì ô nhập, nên: host bị
hàng flex/grid kéo cao thì panel cách ô một khoảng trống; có `helperText` /
`errorText` thì panel mở dưới chữ trợ giúp; `labelPosition="left"` thì panel
bắt đầu ở mép nhãn và (với `matchTriggerWidth`) rộng bằng nhãn + ô. Giờ panel
neo vào ô có viền — với `ol-timepicker` là cả cụm addon + ô — và
`matchTriggerWidth` đo trên ô. Khi hết chỗ phía dưới và panel lật lên trên,
panel vẫn nằm TRÊN nhãn `top` / hàng nhãn nổi như trước, không đè lên chúng —
nhờ tuỳ chọn mới `topEdgeEl` của `trackOverlayPosition`
(`@edmicro/olkit/core`): mép trên lấy từ phần tử này, còn trái/rộng/đáy vẫn
theo ô neo. Riêng nhãn nổi kiểu `outlined` (vắt ngang viền trên) vẫn bị panel
lật lên đè 4–6px như trước. Xem
`documents/bugs/BUG-039-panel-neo-vao-host-thay-vi-o-nhap.md`.

**`ol-datepicker`, `ol-date-range-picker` — popup lịch lệch khỏi ô nhập.**
Cùng lỗi với BUG-039, bản sửa đó bỏ sót họ datepicker: popup neo vào cả host,
nên host bị hàng flex/grid kéo cao thì popup cách ô một khoảng trống; có
`helperText` thì popup mở dưới chữ trợ giúp; `labelPosition="left"` thì popup
bắt đầu ở mép nhãn. Giờ popup neo vào ô nhập — với `ol-date-range-picker`
`joined` là khung chứa hai ô, với `dual-inputs` là lưới bọc hai cột "Từ" /
"Đến" — và khi lật lên trên vẫn nằm TRÊN nhãn (`topEdgeEl`). Riêng
`dual-inputs` + `labelPosition="left"`, popup vẫn bắt đầu ở mép nhãn "Từ".
Xem `documents/bugs/BUG-040-popup-lich-neo-vao-host-thay-vi-o-nhap.md`.

**`ol-datepicker`, `ol-date-range-picker`, `input[olDatepicker]` — lịch nhảy
cóc tháng khi đang xem từ ngày 29/30/31.** Tháng đang xem được lưu kèm ngày,
nên khi tháng đích ngắn hơn thì tràn sang tháng sau nữa: `ol-date-range-picker
inline` hai lịch bấm 31/08 làm lịch bên phải nhảy sang tháng 10 (không còn thấy
06/09 để chốt dải); nút "tháng sau" từ 31/01 ra tháng 3; chọn năm khi đang xem
29/02 ra tháng 3. Giờ tháng đang xem luôn ghim về ngày 1. Ai đọc
`OlDatepickerStateService.viewDate()` trực tiếp sẽ thấy nó luôn là ngày 1 của
tháng, không còn là ngày được chọn. Xem
`documents/bugs/BUG-041-lich-nhay-thang-tu-ngay-cuoi-thang.md`.

**`ol-modal` — `<ol-modal-header>` tự lắp rơi vào khối thân.** Header lắp
riêng bị chiếu vào trong khối thân (`p-3 space-y-4`) thay vì chỗ phần đầu mặc
định: đệm cộng hai lần (tiêu đề lùi vào thêm 12px), header ăn kiểu chữ của
thân, nội dung ngay sau bị đẩy xuống 16px, không ghim được khi thân cuộn. Giờ
header tự lắp nằm ngoài thân, đúng chỗ phần đầu mặc định. Header phải là con
trực tiếp của `<ol-modal>` (hoặc mang `ngProjectAs="ol-modal-header"`). Nơi đã
vá bằng CSS (gỡ đệm khối thân qua `::ng-deep`, margin âm) nên gỡ phần vá. Xem
`documents/bugs/BUG-042-header-tu-lap-roi-vao-than-modal.md`.

---

## 2.2.0 — 2026-12-08

Gộp mọi thay đổi từ sau 2.1.27 (các bản 2.1.28–2.1.34 đã lên npm nhưng chưa
ghi riêng ở đây) cùng `ol-data-table` mới. Chạy với `@edmicro/olkit-icons`
1.0.27 trở lên (phụ thuộc peer giữ `^1.0.0`), không bắt nâng icons.

Không đổi API cũ, không đổi giá trị mặc định. Thay đổi hành vi nhỏ người dùng
có thể thấy: `ol-drawer` cỡ `lg`/`xl` không còn rộng quá khung nhìn trên màn
hẹp; bẫy focus của ngăn kéo/hộp thoại không vòng đầu–cuối khi lớp con đã tự xử
lý Tab; thanh zoom của `ol-chart` dùng token nền (khác màu nhẹ ở chế độ tối);
mũi tên tooltip của `ol-range` dùng token `dark`.

### Thêm mới

**`@edmicro/olkit/data-table` — `ol-data-table`**: bảng dữ liệu cho màn quản
trị. Hai chế độ: server (app tự gọi API khi đổi trang/sắp/lọc) và client (bảng
tự tìm không dấu, lọc nhiều giá trị, sắp xếp tiếng Việt). Chọn nhiều + thanh
thao tác hàng loạt, menu dòng, xuất theo phạm vi, ẩn/hiện cột, bốn kiểu xem
Bảng/Gọn/Thẻ/Lưới (tự sang thẻ khi khối hẹp hoặc màn cảm ứng), lưu tuỳ chọn
người dùng theo `storageKey`. Ví dụ và bảng API ở trang `/data-table`.

**`ol-app-nav` — `expandAll`** (mặc định `false`, không đổi hành vi cũ). Bật
thì mọi mục cha (mọi cấp, cả menu dọc lẫn khay mobile) mở sẵn và bỏ luật
accordion — các nhánh mở/đóng độc lập. Nhánh người dùng đã đóng giữ đóng khi
`config` dựng lại hay đổi trang; chỉ đường tới trang đang mở và mục cha mới
xuất hiện là tự mở.

**`ol-select`, `ol-cascade-select` — `multipleToggle`** (mặc định `false`,
không đổi hành vi cũ). Bật thì trong ô, ngay sau giá trị/placeholder và trước
nút ✕/⌄, có một công tắc nhỏ (không chữ) để người dùng tự bật/tắt đa chọn. Ở
`ol-cascade-select` công tắc chỉ nằm ở bên con. Đi kèm `multipleToggleText`
(mặc định `'Chọn nhiều'`, là `aria-label` của công tắc) và
`multipleToggleTooltip` (mặc định `'Bật để chọn nhiều mục cùng lúc'`).

Có `multipleToggle` thì giá trị form (ở `ol-cascade-select` là giá trị con)
**luôn là mảng**, ở cả hai chế độ — kiểu form không đổi khi người dùng gạt
công tắc, khai báo `FormControl<T[]>` là đủ.

- Đơn chọn: mảng tối đa một mục. Chọn mục `v` → `[v]`, kể cả mục giá trị rỗng
  như "Tất cả" → `[null]` (hiện nhãn và nút ✕). Nút ✕ → `[]`; đổi cha ở
  `ol-cascade-select` → con về `[]`. `[]` nghĩa là chưa chọn gì.
- Bật công tắc: giữ nguyên mảng; các lần chọn sau giữ panel mở.
- Tắt công tắc: giữ mục **đầu tiên** dưới dạng `[a]` (không có thì `[]`); lần
  chọn kế tiếp đóng panel.
- Form ghi vào: giá trị đơn `v` → `[v]`, rỗng → `[]`; ở đơn chọn, mảng bị cắt
  còn mục đầu. Việc bọc này nằm trong component, không gọi `onChange` — giá trị
  trong form giữ như đã ghi cho tới thao tác kế tiếp của người dùng.
- Gạt công tắc không mở/đóng panel. Tab tới được; Space/Enter để gạt.

**`@edmicro/olkit/forms-shared` — `FIELD_SWITCH_ICON_RESERVE_END`**: đệm phải
theo `size` chừa chỗ cho công tắc + một icon ở mép phải ô.

**`ol-drawer` — `closeOnClickOutside`** (mặc định `false`, không đổi hành vi
cũ: ngăn kéo vẫn chỉ đóng khi bấm nền mờ, theo `closeOnBackdrop`). Bật thì bấm
ra ngoài panel là đóng, kể cả khi `backdrop=false`; nền mờ cũng tính là ngoài,
kể cả khi `closeOnBackdrop=false`. Bấm vào panel `ol-select`, `ol-datepicker`,
`ol-dropdown`… mở từ trong ngăn kéo (treo ra `.ol-overlay-container`) KHÔNG
tính là ngoài. Lớp con có khai vùng bấm (vd `ol-datepicker`) đang mở thì cú bấm
ngoài đầu tiên chỉ đóng lớp con. Bật cờ này cùng `closeOnEscape=false` thì
Escape không đóng ngăn kéo và cũng không bị ngăn kéo nuốt: phím đi tiếp tới lớp
nhận Escape bên dưới hoặc handler `(keydown.escape)`/`document` của trang. Đổi
hai cờ khi ngăn kéo đang mở không làm sai thứ tự lớp (lớp con mở sau vẫn đóng
trước).

Giới hạn: lớp mở sau ngăn kéo mà không khai vùng bấm với ngăn xếp (`ol-select`,
modal/alert-dialog khai báo ngoài ngăn kéo) thì cú bấm ra ngoài có thể đóng cả
ngăn kéo cùng lượt. Ngăn kéo chứa **biểu mẫu** nên để `closeOnClickOutside` là
`false` và đặt thêm `[closeOnBackdrop]="false"` — lỡ bấm ra ngoài là mất dữ
liệu đang điền. Ví dụ "Biểu mẫu trong ngăn kéo" ở trang `/drawer` dùng đúng cấu
hình này.

**`OlOverlayContainer.register()` — tham số thứ ba `options`** (`escape`,
`clickOutside`, đều là hàm hỏi lại mỗi lần): lớp trả `false` bị ngăn xếp bỏ
qua cho đường tương ứng thay vì nuốt sự kiện.

### Thay đổi

**`ol-select` — công tắc `multipleToggle` giờ là nút icon** thay cho công tắc
viên thuốc (rãnh + núm trượt): tắt là icon viền `mynaui_select_multiple`, bật
là icon đặc `mynaui_select_multiple_solid`, cả hai màu brand; cỡ 16px như nút
✕. Vẫn là `role="switch"` với `aria-checked`, tooltip, phím và
hành vi giữ nguyên. `FIELD_SWITCH_ICON_RESERVE_END` thu theo cỡ nút mới:
58 / 60 / 62 / 64px (`pe-14.5` · `pe-15` · `pe-15.5` · `pe-16`, trước là
70–76px).

**`ol-cascade-select` — công tắc `multipleToggle` giờ là nút icon** thay cho
công tắc viên thuốc (rãnh + núm trượt), luôn màu brand: tắt là icon viền
`mynaui_select_multiple`, bật là icon đặc `mynaui_select_multiple_solid`; cỡ
16px như nút ✕. Vẫn là `role="switch"` với `aria-checked`, tooltip, phím và
hành vi giữ nguyên.

**`ol-select`, `ol-cascade-select` — `multiple` giờ là `model()`**, dùng được
`[(multiple)]` và có sự kiện `multipleChange`. `[multiple]="x"` vẫn chạy như cũ.
Không có `multipleToggle` thì nơi gọi tự đổi `[multiple]` bằng mã phải tự ghi
giá trị đúng kiểu.

**`ol-select`, `ol-cascade-select` — đa chọn: mục giá trị rỗng ("Tất cả")
loại trừ các mục khác**, có hay không có `multipleToggle`. Trước đây chọn được
cả `[null, 102]`.

- Chọn "Tất cả" → `[null]`, mọi mục khác bị bỏ (ở `ol-select` bỏ cả mục
  `locked`). Chọn lại "Tất cả" khi đang `[null]` → `[]`.
- Chọn mục thường khi đang có giá trị rỗng → bỏ giá trị rỗng, thêm mục đó:
  `[null]` + 102 → `[102]`. Mục đã có thì giữ, không bị bỏ chọn.
- `ol-select` phát `(removed)` cho từng mục bị bỏ, rồi mới `(added)` (chỉ khi
  mục chưa có). `maxSelectedItems` tính sau khi đã bỏ: giới hạn 1 vẫn đổi được
  `[null]` → `[b]`.
- Chỉ thao tác chọn mới áp luật; form ghi `[null, 102]` vào thì giữ nguyên.
- Đa chọn chỉ đánh dấu mục có trong mảng: `[]` không còn đánh dấu "Tất cả"
  (`ol-cascade-select`).

**`olTooltip` giờ treo vào lớp nổi chung (`.ol-overlay-container`)** thay vì
thẳng vào `<body>`, và nhận z-index từ `nextZIndex()` (từ 1001) thay cho
`--z-tooltip: 90`. Tooltip vì thế nằm trên mọi thứ dưới mốc 1000, kể cả toast.

### Sửa lỗi

**`olTooltip` bị panel/modal che mất.** Tooltip của phần tử nằm TRONG một lớp
nổi treo ở `<body>` (panel `ol-select`, modal…) vẽ dưới lớp đó: tooltip ở
z-index 90, còn lớp nổi ở 1000+. Giờ tooltip luôn nằm trên lớp nổi đã mở trước
nó. Xem `documents/bugs/BUG-036-tooltip-bi-lop-noi-che.md`.

**`ol-cascade-select` — cụm ✕ / ⌄ / công tắc lệch tâm khi đa chọn.** Có chip
dưới nhãn nổi (sm/base), cả cụm bị đẩy xuống ~3px theo chip. Giờ chỉ chip dời
để tránh nhãn, cụm cuối luôn đúng tâm ô — như `ol-select`. Xem
`documents/bugs/BUG-037-cascade-select-cum-x-lech-tam-khi-da-chon.md`.

**`ol-cascade-select` — Enter/Space trên nút × của chip và nút xoá.** Trước đây
phím bị ô chọn bắt (mở danh sách) nên không gỡ được chip bằng bàn phím. Giờ
phím từ nút bên trong ô để nút tự xử lý.

**`@edmicro/olkit-icons/olkit` — `olkit_moon` lệch bản docs.** File entry
`olkit/collections/moon.ts` còn bản tô đặc cũ, trong khi `collections/olkit.json`
(nguồn của trang /icons và bộ lõi) đã là bản nét. Giờ entry chép lại từ JSON;
guard `npm run check:icon-entries` gác cả bốn bộ (13.895 file entry + barrel).

**Bẫy focus (`ol-drawer`, `ol-modal`…) — một phím Tab đi hai bước.** Tab ở mục
cuối menu `ol-dropdown` đặt trong ngăn kéo/hộp thoại: dropdown đã đưa focus
sang phần tử ngay sau nút trigger, nhưng nếu đó là phần tử cuối của bẫy (nút
"Lưu" ở chân) thì bẫy lại vòng focus về nút ✕ ở đầu. Giờ phím Tab đã bị lớp
con `preventDefault()` thì bẫy không vòng đầu–cuối nữa, nhưng vẫn kéo focus về
(đầu khi Tab, cuối khi Shift+Tab) nếu lớp con đã đưa nó ra ngoài bẫy — trigger
là phần tử cuối của ngăn kéo/hộp thoại và trang còn phần tử sau đó.

**`ol-drawer` — `size="lg"`/`"xl"` bị cắt mép trên màn hẹp.** `lg` rộng 384px,
màn 375px thì panel thò ra mép trái 9px, nhãn và ô nhập bị cắt. Giờ panel không
rộng (trái/phải) hay cao (trên/dưới) quá khung nhìn.

---

## 2.1.27 — 2026-11-27

### Thêm mới

**`ol-breadcrumb` — `size`**: `xs` · `sm` · `base` · `lg` · `xl`, mặc định
`base` (14px, không đổi hành vi cũ). Cỡ chữ, khoảng cách, icon, dấu ngăn và đệm
của `variant="background"` đổi theo. `ol-breadcrumb-item` nhận `size` của
`ol-breadcrumb` cha, hoặc tự đặt `size` riêng để ghi đè. Bảng giá trị xuất ra
qua `BREADCRUMB_SIZES` và `BreadcrumbSize`.

**`ol-sidebar` — `railPlacement`**: `'outside'` (mặc định, như cũ) · `'inside'`.
`inside` đặt thanh kéo nằm trong mép sidebar, rộng 28px, và không chừa thêm 16px
(`me-4`) bên cạnh.

**`ol-sidebar` — `bodyPadding`**: `'default'` (mặc định, `px-3 py-4`) ·
`'compact'` (`p-2`).

**`ol-sidebar-submenu` — `variant`**: `'default'` · `'header'`. `header` biến
nút mở thành tiêu đề nhóm: chữ hoa (chỉ bằng CSS, trình đọc màn hình vẫn đọc
chuỗi gốc), 12px, màu `text-body-subtle`, không tô nền khi mở.

### Sửa lỗi

**`ol-select`, `ol-autocomplete`, `ol-cascade-select` — `multiple` +
`floatingLabel` lệch xuống 3px.** Ô chọn nhiều luôn
có đệm trên 10px và dưới 4px để chừa chỗ cho nhãn nổi, kể cả khi chưa có chip
nào. Nhãn lúc nằm trong ô, placeholder và ô tìm kiếm vì vậy thấp hơn tâm 3px ở
mọi `size`, lệch so với chế độ chọn một và với `ol-input`. Giờ đệm chỉ lệch khi
đang có chip. Ở `lg`/`xl`, chip được căn giữa và ô giữ đúng chiều cao chuẩn.

### Thay đổi

**`ol-sidebar` thu gọn giờ đổi luôn cả nội dung bên trong.** Trước đây
`collapsed` chỉ thu hẹp `<aside>`, nên chữ của các mục bị cắt và icon không nằm
giữa. Giờ:

- `ol-sidebar-item` chỉ còn icon, căn giữa. Nhãn bị ẩn khỏi màn hình nhưng vẫn
  là tên truy cập của liên kết, và hiện thành tooltip (`title`) khi rê chuột.
  Badge nằm ở góc trên của icon.
- `ol-sidebar-submenu` ẩn nút mở và hiện thẳng các mục con, kể cả khi
  `isOpen` là `false`.
- `ol-sidebar`, `ol-sidebar-item` và `ol-sidebar-submenu` có class `collapsed`
  và `data-collapsed` trên host khi đang thu gọn. Không cần tự gắn
  `[class.collapsed]` nữa.

**`ol-sidebar-submenu` đang mở không còn được tô như mục active.** Chỉ
`[active]="true"` mới tô nền. Mũi tên xoay vẫn cho biết submenu đang mở.

**`ol-sidebar-submenu` thụt lề ít hơn:** khối mục con thụt `ms-3 ps-2` (trước là
`ml-5 pl-4 pr-1`), viền trái 1px (trước 2px). Mục con rộng thêm 21px.

**Badge trong `ol-sidebar-item` và `ol-sidebar-submenu`** cao 20px, không viền,
tròn với số một chữ số và giãn thành viên thuốc khi số dài hơn.

**`ol-breadcrumb` có `shrink-0` trên host**, nên không bị ép thấp khi nằm trong
một cột flex có chiều cao cố định. Ngoài flex thì class này không có tác dụng.

---

## 2.1.24 — 2026-11-13

### Sửa lỗi

**`ol-progress-bar-top` không bao giờ chạy tới 100% và về 0 khi các request
nối tiếp nhau.** Thanh bị gỡ khỏi DOM ngay khi việc cuối xong, nên người dùng
chỉ thấy thanh bò tới khoảng 30% rồi biến mất. Màn gọi request nối tiếp
(A xong → B bắt đầu) thì thanh liên tục hiện, biến mất rồi chạy lại từ 0.

Giờ khi việc cuối xong, thanh chờ 100ms. Nếu có việc mới bắt đầu trong lúc
đó, thanh chạy tiếp từ chỗ đang dừng trong cùng một lượt. Nếu không, thanh
đầy tới 100%, giữ thêm 300ms cho hiệu ứng chạy hết rồi mới ẩn. Các request
song song vẫn chỉ chạy một lượt, tới 100% khi việc cuối cùng xong.

**`OlProgressBarService.barVisible`** (mới): thanh còn trên màn hình hay không,
tính cả lúc đang kết thúc. Hành vi của `visible` không đổi: vẫn tắt ngay khi
việc cuối xong, nên dùng tiếp cho chặn thao tác hay `aria-busy`. Muốn vẽ thanh
riêng thì dùng `barVisible`. `reset()` vẫn ẩn thanh ngay lập tức.

---

## 2.1.9 — 2026-10-19

### Thêm mới

**`ol-app-nav` — `mobileParentTiles`** (mặc định `false`, không đổi hành vi cũ).
Bật thì mục CHA được lên thanh đáy mobile (cả `mobilePrimaryCount` lẫn
`config.mobileBar`). Ô cha là nút `aria-expanded`: chạm thì mở khay với đúng
nhánh đó mở sẵn, chạm lần nữa thì đóng; ô được tô `text-fg-brand` khi trang
đang xem nằm trong nhánh. Mục cha vẫn ở khay. Trước đây app mà mọi mục chính
đều có con thì thanh đáy chỉ còn nút Menu.

---

## 1.3.0 — 2026-10-07

Bản minor: thêm `ol-app-header`, `ol-pattern` (20 hoạ tiết Figma),
`config.mobileBar`, `mobileUserMenu`, ngữ cảnh `part` cho `olAppNavUserMenu` —
không gỡ gì. **Nên nâng sớm:** sửa lỗi nút chỉ-icon không
bấm được trên điện thoại (`ol-tooltip`).

### Thêm mới (header, hoạ tiết)

**`ol-app-header` — thanh trên của trang trong app** (đi cặp `ol-app-nav`; khác
`ol-navbar` là navbar trang web). Một hàng [←] [tiêu đề] [ô tìm co theo chỗ]
[hành động].

- `variant`: `plain` (trong suốt) · `solid` (nền trắng + viền dưới) · `floating`
  (thẻ bo góc + bóng nhẹ); `size` `base` 64px · `sm` 56px.
- `mobileSolid` (mặc định bật): dưới `md` dính đỉnh + nền đặc + viền dưới.
  `sticky`: dính cả desktop. Host `display: contents` để `sticky` dính theo cột
  trang; `headerClass` gắn class lên `<header>`.
- `breadcrumbs` (`{ label, link? }[]`): đường dẫn phía trên tiêu đề, thay
  `subtitle` khi ≥ 2 mục; mục cuối là trang hiện tại.
- Quay lại: `backLink` (tự điều hướng) hoặc `showBack` + `(back)`; `backLabel`.
- Ô tìm co giãn: `showSearch`, `searchCollapseAt` `lg`|`xl` — từ mốc nằm giữa
  hàng, dưới mốc là nút kính lúp mở ô; `[(searchValue)]`, `(search)`.
- Khe `olAppHeaderTitle` · `olAppHeaderActions` · `olAppHeaderContent` (thay
  toàn bộ ruột, khung giữ — thanh làm bài); gom trong `OL_APP_HEADER_TEMPLATES`.

**`ol-pattern` — 20 hoạ tiết nền của Figma "Pattern"** (#1240:55097): lines ·
rounded-lines · creative · diamond-right · diamond-left · vertical-lines ·
oblique-lines · dots · lines-modern · squares · modern · comb · tech ·
tech-square · tech-squares · technology · comb-linear · big-comb ·
lines-oblique · technology-top (`OL_PATTERN_TYPES`).

- Vẽ bằng CSS `mask-image` → màu theo `currentColor` (class `text-*`), độ
  đậm `opacity`; `fit` `cover`|`contain`|`repeat`; `position`
  `absolute`|`fixed`.
- 20 SVG (lọc nền frame Figma, nén SVGO: 2,8 MB → 1,1 MB) là file RIÊNG
  trong `styles/patterns/`, kèm `styles/patterns.css` — **không** nằm trong
  `olkit.css`. Muốn dùng thì thêm vào `angular.json`:
  `"node_modules/@edmicro/olkit/styles/patterns.css"`. Trình duyệt chỉ tải
  kiểu đang hiện.
- Guard `check:patterns`: đủ SVG + luật CSS, SVG không còn nền frame, gói chép SVG.
- Trang docs Patterns viết lại bằng 20 kiểu thật (bản cũ là 2 mẫu viết tay
  không có trong Figma).

### Thêm mới

**`ol-app-nav` — `mobileUserMenu="split"`.** Trong khay mobile, việc thường của
tài khoản (Trang cá nhân, Đổi mật khẩu… — mục không `danger`) lên ĐẦU khay ngay
dưới thẻ tài khoản; mục `danger` (Đăng xuất) thành nút chỉ-icon đỏ bên phải thẻ
tài khoản. Template `olAppNavUserMenu` nhận thêm `part: 'all' | 'top' |
'bottom'` để tự chia. Mặc định `"bottom"` — giữ như cũ.

**`AppNavConfig.mobileBar` — sắp thanh đáy mobile riêng, desktop giữ nguyên.**
Danh sách `id` theo đúng thứ tự muốn hiện; lấy được mục mọi cấp, mọi nhóm (kể
cả con của mục cha), miễn có `route` và không có con. Mục gốc đã lên thanh đáy
không lặp trong khay. Khai thì `mobilePrimaryCount` bị bỏ qua; không khai thì
chạy như cũ. Id lạ / mục cha bị bỏ qua kèm `console.warn` (chế độ dev).

```ts
const TEACHER_MENU: AppNavConfig = {
  mobileBar: ['home-teachers', 'homeroom', 'live-classes', 'material-builder'],
  groups: [/* thứ tự desktop */],
};
```

### Sửa lỗi

**`ol-button` màu `ghost` / disabled còn bóng mờ.** Lớp nền gắn `shadow-xs`,
biến thể gắn `shadow-none`, `shadow-xs` thắng theo thứ tự CSS. Nay bỏ
`shadow-xs` khi biến thể đã chọn `shadow-none`.

**Nút chỉ-icon không bấm được trên điện thoại.** `olTooltip` gọi
`preventDefault()` ở `touchstart` — trình duyệt huỷ luôn cú `click` sinh từ cú
chạm. Mọi `ol-button` chỉ-icon tự gắn tooltip từ `ariaLabel`, nên chạm vào không
có tác dụng (gặp ở bộ chọn Giao diện trong khay menu). Nay: chạm nhanh là bấm,
không hiện tooltip; **nhấn giữ 500ms** mới hiện tooltip (tự ẩn sau 2s); vuốt huỷ
nhấn giữ; `mouseenter`/`focus` trình duyệt tự sinh ngay sau cú chạm không bật
tooltip.

**`ol-app-nav` — khay mobile không còn dải trống.** Khe `olAppNavHeader` /
`olAppNavFooter` có template nhưng không vẽ gì (vd. bộ chọn vai chỉ hiện với
tài khoản hai vai) để lại một dải 24px kẹp giữa hai đường kẻ; khung bọc nay ẩn
khi rỗng (`empty:hidden`).

### Thay đổi

**Icon Đăng xuất mặc định đổi sang `solar:logout-linear`** (mũi tên chỉ RA
ngoài; bản cũ `logout-2-linear` chỉ vào trong) — `APP_NAV_DEFAULT_USER_ACTIONS`.
Nút Đăng xuất trên thẻ tài khoản ở khay (`split`) là `ol-button` `danger`
viền (`outline`), không còn ghost nhạt.

**`ol-app-nav` — khay mobile đẹp hơn bên trong, trượt lên/xuống, đầu khay đứng yên.**
Khung giữ như cũ (kéo hết bề ngang, bo 2 góc trên). Bên trong `px-2`: mỗi dòng
bo 12px, nền rê chuột / đang chọn là một viên bo tròn. Mở thì trượt LÊN, đóng
thì trượt XUỐNG (200ms — `@starting-style` + `animate.leave`), lớp phủ hiện /
mờ dần. Menu dài: phần ĐẦU (thẻ tài khoản, nút Đăng xuất, phần `top` của menu
tài khoản) đứng yên, chỉ phần THÂN cuộn.

**`ol-app-nav` — khay mobile nằm TRÊN thanh đáy.** Khi khay mở, thanh đáy vẫn
thấy và bấm được (thanh z-50, khay và lớp phủ dừng ở mép trên thanh); bấm
"Menu" lần nữa thì đóng, mục khác chuyển trang luôn. Khay cao tối đa
`100dvh − thanh đáy − 4rem`.

**Khay gọn lại, một nhịp:** mọi dòng cao 40px, chữ 14px `font-medium`, icon
16px (trước ~48px, icon 20px); cấp 2 · 3 thụt `ps-10` · `ps-14` thẳng hàng chữ
cấp 1; thẻ tài khoản đầu khay avatar 32px. Mục `role="menuitem"` trong
`olAppNavUserMenu` (vd. `ol-dropdown-item`, 36px) được ép `min-h-10` cho bằng
dòng khay.

---

## 1.2.0 — 2026-10-06

Bản minor: chỉ THÊM input/export, không gỡ gì. Vài thay đổi hành vi và kích
thước của `ol-app-nav` — xem mục **Cần biết khi nâng cấp**.

### Thêm mới

**`ol-logo` — logo Ôn Luyện thật, 4 bản** (Figma `Logo ol` #6603:1269): dài /
vuông × màu / trắng, SVG nhúng sẵn trong gói (bản dài ~14 KB, vuông ~4 KB) —
không phải chép ảnh vào `assets/`.

```html
<!-- dài, tone="auto", cao 32px -->
<ol-logo />
<ol-logo variant="mark" tone="white" [height]="40" />
```

`tone` chọn theo **màu nền**: `color` trên nền sáng, `white` trên nền tối/brand,
`auto` khi nền đổi theo chế độ (màu ở sáng, trắng ở `.dark`).

**`ol-app-nav` — khe `ng-template` cho từng vùng.** Đều không bắt buộc; gom sẵn
`OL_APP_NAV_TEMPLATES` để import một lần:

| template                            | thay                                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| `olAppNavItem`                      | ruột mỗi mục (menu dọc · khay · thanh đáy), ngữ cảnh có `active`, `variant`, `level`, `expanded` |
| `olAppNavLogo`                      | logo, `let-collapsed`                                                                            |
| `olAppNavHeader` · `olAppNavFooter` | khe dưới logo / cuối danh sách (bộ chọn vai, ô niên khoá…)                                       |
| `olAppNavUser` · `olAppNavUserMenu` | thẻ tài khoản / ruột popup tài khoản                                                             |

Vỏ mục (`<a>`/`<button>`, mục đang chọn, tooltip khi thu gọn) vẫn do component giữ.

**`ol-app-nav` — menu tài khoản.** Bấm thẻ tài khoản mở popup sang phải, cạnh
menu: đầu popup là avatar + tên + email, mặc định Trang cá nhân · Đổi mật khẩu
· Đăng xuất (`APP_NAV_DEFAULT_USER_ACTIONS`). Tự khai bằng `config.user.actions`
(`AppNavUserAction`: `id`, `label`, `icon`, `route`, `danger`, `dividerBefore`).
Output `userAction`, `[(userMenuOpen)]`.

**`ol-app-nav` — bố cục mobile.** `layout`: `'desktop'` (mặc định, như cũ) ·
`'auto'` (dưới `md`: thanh đáy + khay trượt) · `'mobile'`. Kèm
`mobilePrimaryCount`, `[(mobileMenuOpen)]`, `mobileMenuLabel`. Khay vào ngăn
xếp Escape chung (`OlOverlayContainer`).

**`ol-app-nav` — menu nhiều cấp.**

- `AppNavGroup.label`: tiêu đề nhóm (ẩn khi thu gọn); vùng mục cuộn được.
- `AppNavItem.children` tới 3 cấp, kiểu accordion: mỗi cấp chỉ một nhánh mở,
  nhánh chứa trang đang xem tự mở; mục cha đang mở có nền nổi + chữ đậm.
- Thu gọn + mục cha: rê chuột / bấm / Enter mở menu con NỔI bên phải.
- `AppNavItem.extraText` (nhãn phụ, vd. "beta"), `activeRoutes`, `shortLabel`.
- Mục đang chọn tính từ URL (`route` · `activeRoutes` · `activeId`), khớp theo
  đoạn đường dẫn.

**`ol-app-nav` — logo.** Mặc định dùng `ol-logo`: mở → bản dài cao 32px, thu gọn
→ bản vuông 40px. Input mới `logoMarkSrc` (ảnh vuông khi thu gọn) và `logoTone`
(mặc định `auto` — chế độ sáng logo màu, tối logo trắng). `logoSrc` và
`olAppNavLogo` vẫn thắng logo của kit.

**`ol-dropdown`:** 4 vị trí mới `right-start` · `right-end` · `left-start` ·
`left-end`; input `offset` (px, mặc định 8 — giữ khoảng cách cũ).

**`ol-segmented`:** `variant="inverse"` cho nền tối / màu (rãnh trắng 15% lộ
màu nền, mục chọn nền trắng); `trackClass` để truyền nền rãnh tuỳ ý.

### Cần biết khi nâng cấp

- **Bấm thẻ tài khoản của `ol-app-nav` giờ mở popup** thay vì chỉ phát
  `userClick`. Muốn hành vi cũ: `config.user.actions = []` — khi đó bấm thẻ chỉ
  phát `userClick` như trước.
- **Mục menu cao 40px, chữ 16px**, mọi cấp bằng nhau; khi thu gọn ô vuông 40px.
  Khe giữa các mục 4px, logo → danh sách 20px. Gọn hơn bản trước (Figma 44px) —
  chỉnh có chủ ý theo sản phẩm.
- **Logo mặc định là `ol-logo`** thay chữ "Ônluyện" / "ÔL" — nơi không truyền
  `logoSrc` sẽ thấy logo đổi.
- **Thu gọn rồi bấm mục cha không còn mở rộng cả menu** — menu con hiện nổi bên
  cạnh.

---

## 1.1.8 — 2026-09-29

### Thêm mới

**Icon tree-shake được — bộ lõi + import từng icon.** Đo 2026-09-29 trên app
production tối thiểu (ô nhập + select + nút + alert): trình duyệt tải
**12,9 MB JS**, trong đó 10,4 MB là bộ Solar — mỗi icon component tự vẽ (✕,
mũi tên, kính lúp…) nạp NGUYÊN bộ chứa nó.

- **Bộ lõi** (`core.icons.ts`, 58 icon, sinh bởi `scripts/gen-core-icons.mjs`):
  SVG của đúng các icon thư viện dùng, đóng gói sẵn. Cùng trang đó nay tải
  **338 KB, 0 file icon**. Không cần làm gì.
- **Import từng icon**: bốn entry mới `@edmicro/olkit/icons/solar` · `/lucide` ·
  `/mynaui` · `/olkit`, kèm `provideOlIcons()`. Đăng ký 2 icon Solar → main.js
  **167 KB**, không tải bộ nào.

```ts
import { provideOlIcons } from '@edmicro/olkit';
import { SOLAR_STAR_BOLD } from '@edmicro/olkit/icons/solar';
providers: [provideOlIcons({ 'solar:star-bold': SOLAR_STAR_BOLD })];
```

Cách dùng cũ `name="solar:..."` không đăng ký vẫn chạy (tải bộ lúc cần). Gói
npm lớn hơn vì SVG có hai bản (registry lazy + entry import riêng) — hai phía
không dùng chung được một module, xem `scripts/sync-icon-entries.mjs`.

Guard mới: `check:icon-core` (bộ lõi khớp icon thư viện dùng),
`check:icon-entries` (entry import riêng khớp nguồn từng byte).

> **Gói npm lớn hơn:** 6,0 MB → 14,3 MB (giải nén 35 → 86 MB). SVG có hai bản
> (registry lazy + entry import riêng) kèm source map, cộng 1.158 icon Solar
> mới. Chỉ tốn chỗ cài — dung lượng trình duyệt tải GIẢM (xem số đo trên).

**Bộ Solar đồng bộ với Iconify — thêm 1.158 icon và 211 bí danh.** So với
danh sách chính thức (8.706 icon): tên của mình đúng hết, nhưng thiếu 193 icon
Solar thêm sau này (× kiểu nét) như `chevron-first`, `arrow-down-to-line`,
`table`, `kanban`, `file-code`. Thêm cả bí danh — tên cũ Solar đã đổi, vd
`magnifer-linear` → `magnifier-linear`, `4k-bold` → `four-k-bold` — để tên chép
từ tài liệu cũ vẫn vẽ được. Registry Solar 7.759 → 9.128 khoá; danh mục `/icons`
8.766 icon. Sinh bởi `scripts/sync-solar-upstream.mjs` (chạy lại ra y hệt).

### Nội bộ

**Repo commit `package-lock.json`.** File này từng nằm trong `.gitignore`: clone
mới với npm 10.9 (đi kèm Node 22) sập ngay ở `npm install` — lỗi `edgesOut` của
npm khi tự tính cây peer — và mỗi lần clone kéo bản khác (bản sạch ra Angular
22.2.0, máy dev 22.1.6). Nay `npm ci` chạy được với npm 10.

### Sửa lỗi

**`olkit.css` có một luật CSS rác (từ 1.1.7).** Tailwind v4 tự quét cả thư
mục `e2e/`, đọc chuỗi selector `'[role="menu"]:visible'` trong test như một
class và sinh luật sai cú pháp — build docs báo 2 cảnh báo `Unexpected "="`,
`olkit.css` trong gói mang luật `:is()` rỗng. Nay loại `e2e/` khỏi phạm vi quét;
`olkit.css` bớt đúng 3 luật (luật rác và 2 class chỉ có trong test).

**Trang `/icons` — gõ tên có tiền tố thì icon đúng tên không lên đầu.** Gõ
`solar:star-bold` (hay hằng `SOLAR_STAR_BOLD`) ra `star-2-bold` đầu, `star-bold`
ngoài top 5, vì từ "solar" giữ lại làm hỏng bậc "trùng hẳn". Nay bỏ tên bộ ở
đầu câu tìm; gõ tên bí danh thì icon gốc đứng đầu.

## 1.1.7 — 2026-09-29

> **Số hiệu là patch nhưng có một thay đổi PHÁ VỠ** — `ol-floating-label` đã
> gỡ (xem khối ⚠ ngay dưới). Nơi còn dùng `<ol-floating-label>` mà để
> `"@edmicro/olkit": "^1.1.x"` sẽ tự nâng lên bản này và hỏng build. Ghim
> `1.1.6` hoặc đổi sang `[floatingLabel]` trước khi nâng.

> ### ⚠ THAY ĐỔI PHÁ VỠ — `ol-floating-label` đã gỡ
>
> Nhãn nổi không còn là component riêng. Nó là chế độ `[floatingLabel]` của
> **tám ô nhập**: `ol-input`, `ol-textarea`, `ol-select`, `ol-autocomplete`,
> `ol-datepicker`, `ol-date-range-picker`, `ol-timepicker`, `ol-tag-input`.
>
> ```html
> <!-- TRƯỚC -->
> <ol-floating-label label="Email" variant="filled" [(value)]="email" />
>
> <!-- SAU -->
> <ol-input label="Email" [floatingLabel]="true" floatingVariant="filled" [(value)]="email" />
> ```
>
> | `ol-floating-label`         | thay bằng                                              |
> | --------------------------- | ------------------------------------------------------ |
> | `variant`                   | `floatingVariant` (`outlined` · `filled` · `standard`) |
> | `labelBg` (chuỗi class)     | biến CSS `--ol-field-surface` đặt trên phần tử cha     |
> | `prefixIcon` / `suffixIcon` | nội dung `[leftIcon]` / `[rightIcon]` của `ol-input`   |
> | `errorText`                 | `helperText` + `state="error"`                         |
>
> Lý do gỡ thay vì giữ song song: nó tự vẽ `<input>` một dòng nên không dùng
> được cho textarea, ô chọn hay bộ chọn ngày; và mang ~12 lỗi — nhãn đè icon ở
> cỡ `xl`, thiếu đệm một bên khi chỉ có icon trước hoặc sau, kiểu `filled` bỏ
> qua cỡ, `aria-describedby` trỏ vào id không tồn tại, giá trị `0` coi như
> rỗng, trình duyệt tự điền thì nhãn đè lên chữ.
>
> **Cũng đổi:** field `state` (service lịch) của `OlDatepicker` và
> `OlDateRangePicker` đổi tên thành `pickerState`, nhường tên `state` cho input
> trạng thái mới. Chỉ ảnh hưởng mã đọc thẳng `component.state` từ ngoài.

### Thêm mới

**Tìm kiếm và trạng thái trong menu — `ol-dropdown-search`, `ol-dropdown-state`.**
Theo Figma `ol-dropdown-header` Type=Form và `ol-dropdown` Type=Đang tải /
Rỗng / Không có kết quả.

- `ol-dropdown-search`: ô tìm (`ol-input` cỡ sm, icon tìm) ở đầu menu. Mở
  menu là con trỏ vào ô tìm; ↓ xuống mục đầu, Enter chọn mục đầu; đóng menu
  thì xoá từ khoá. Tự ghim trên đỉnh khi menu cuộn. KHÔNG tự lọc — nơi dùng
  lọc theo `[(query)]`, tại chỗ hoặc gọi máy chủ.
- `ol-dropdown-state type="loading" | "empty" | "no-results"`: ba thanh xương
  khi đang tải; câu mặc định "Chưa có mục nào" và "Không tìm thấy “…”", đổi được
  bằng `heading` / `description`. `role="status"` để trình đọc màn hình báo.

```html
<ol-dropdown label="Môn học">
  <ol-dropdown-search [(query)]="query" />
  @for (s of filtered(); track s) { <ol-dropdown-item [label]="s" /> } @empty {
  <ol-dropdown-state type="no-results" [query]="query()" /> }
</ol-dropdown>
```

Tìm không dấu dùng `stripDiacritics` có sẵn ("ha" khớp "Hà").

**Nhãn nằm ngang — `labelPosition="left"` + `labelWidth`.** Tám ô nhập
(`ol-input`, `ol-textarea`, `ol-select`, `ol-autocomplete`, `ol-timepicker`,
`ol-tag-input`, `ol-datepicker`, `ol-date-range-picker`) đặt được nhãn cùng
hàng, bên trái ô. `labelWidth` nhận độ dài CSS bất kỳ (`140px`, `10rem`,
`30%`); bỏ trống là 8rem. Các ô cùng `labelWidth` thì mép ô thẳng hàng; dòng
gợi ý/lỗi nằm dưới ô, thẳng mép ô; chữ nhãn căn giữa dọc với ô, nhãn dài
xuống dòng trong cột. Mặc định vẫn `top` — không đổi giao diện nơi đang dùng.
Nhãn nổi (`floatingLabel`) thắng khi bật cùng lúc.

```html
<ol-input label="Họ và tên" labelPosition="left" labelWidth="140px" />
```

**Nhãn nổi cho mọi ô nhập — `[floatingLabel]` + `floatingVariant`.** Ba kiểu
theo Figma `ol-floating-label` (#1149:50454): `outlined` (Bordered — nhãn nổi
đè viền), `filled` (With background), `standard` (Default — chỉ gạch chân).
Đủ bốn cỡ và mọi trạng thái. Một mảnh dùng chung `OlFieldFrame`:

- Nhãn nổi khi focus, có giá trị (kể cả `0`), mở bảng chọn, hoặc trình duyệt
  tự điền (bắt qua `animationstart` — autofill không bắn sự kiện `input`).
- Vị trí nhãn nằm yên được ĐO từ ô chữ bên trong, nên tự đúng với icon đầu,
  addon, chip, textarea nhiều dòng — không phải khai toạ độ từng ô.
- Chọn nhiều (`ol-select`, `ol-autocomplete`, `ol-tag-input`): nhãn nổi không
  đẩy thẻ xuống.
- `filled`/`standard` luôn giữ sẵn hàng nhãn 20px — **lệch Figma có chủ ý**:
  Figma cho khung cao thêm 20px khi focus, tức form nhảy xuống mỗi lần bấm.
- Nhãn nổi Bordered cắt viền bằng nền hai nửa: trên theo `--ol-field-surface`
  (nền trang), dưới theo nền khung — đúng cả khi ô bị khoá hay nằm trên nền màu.

**`ol-datepicker`, `ol-date-range-picker` có `state`** (`default` · `error` ·
`success`) như mọi ô nhập khác — trước đây tên `state` bị service lịch chiếm.

### Sửa lỗi

**`ol-select` — bấm mở rồi gõ, chữ không vào ô tìm.** Ô tìm (lối `inline`,
mặc định) hiện ra nhưng tiêu điểm ở lại khung combobox, phải bấm thêm một lần
vào ô tìm mới gõ được. Nay mở là con trỏ vào ô tìm, ở cả hai lối `inline` và
`panel`. Kèm theo:

- Tìm **không dấu**: "van" ra "Ngữ văn", "dang" ra "Đặng" (bản cũ chỉ đổi chữ
  thường).
- `loading` hiện **khung xương** trong danh sách; bản cũ báo "Không tìm thấy
  kết quả phù hợp" trong lúc câu trả lời chưa về.
- Danh sách rỗng theo Figma (`ol-dropdown-state`): có từ khoá → "Không tìm
  thấy “…”", chưa có mục nào → "Chưa có mục nào". `emptyText` mặc định đổi từ
  câu cũ thành rỗng; nơi đã truyền `emptyText` vẫn thấy câu của mình.
- `stripDiacritics` chuyển sang `shared/text`; `ol-command` vẫn export lại, API
  công khai không đổi.

**`ol-input` — icon `[leftIcon]` không bao giờ hiện.** Hai `<ng-content>` cùng
`select="[leftIcon]"` (một trong nhánh `addOnIcon`): Angular chiếu vào slot đầu
tiên khớp — slot nằm trong nhánh đang tắt — nên icon mất hẳn. Nay chiếu một lần
vào `ng-template` rồi dựng lại ở nhánh cần hiện.

**`ol-date-range-picker` dạng hai ô — nhãn "Từ" / "Đến" không nối với ô.** Nhãn
không có `for`, ô không có id: bấm nhãn không focus, trình đọc màn hình đọc hai
ô không tên. Nay mỗi ô có id riêng và nhãn nối đúng.

**Icon trong ô nhập cách chữ đúng 8px, nằm ở lề theo cỡ — mọi họ.** Figma
(`ol-input`, `ol-timepicker`) ghi icon ↔ chữ 8px, icon cách viền 10 / 12 /
14 / 16px theo cỡ. Code lệch từng họ:

| họ                             | icon → chữ trước                                | ghi chú                                 |
| ------------------------------ | ----------------------------------------------- | --------------------------------------- |
| `ol-input`                     | **18px** (cả icon đầu lẫn icon trạng thái cuối) | khung `gap-2` cộng đệm ô gõ `ps/pe-2.5` |
| `ol-timepicker`                | 10px                                            |                                         |
| `ol-select`, `ol-autocomplete` | 6px; chữ → chevron của autocomplete 18px        |                                         |
| `ol-datepicker`, khoảng ngày   | 9px; icon lịch cách viền cố định 13px mọi cỡ    | nút xoá đè lên chữ dài                  |

Autocomplete chọn nhiều: icon kính lúp nay cách viền theo cỡ như ô đơn (trước
là 6px). Token mới trong `field-tokens.ts`: `FIELD_PADDING_START/END`,
`FIELD_ICON_GAP`, `FIELD_ICON_RESERVE_*`, `FIELD_CLEAR_RESERVE_END`,
`PICKER_ICON_RESERVE_START`.

### Nội bộ

**Nhãn phía trên của tám ô nhập dùng chung `ol-field-label`.** Trước đây mỗi ô
tự chép một đoạn markup nhãn, và chúng đã lệch thành ba phiên bản. Vị trí, cỡ
chữ, màu và dấu `*` giữ nguyên: đo 139 nhãn trước và sau, chỉ khác bề rộng
vùng bấm. Nhãn giờ rộng vừa chữ, không còn chiếm hết hàng. Icon `?` cạnh nhãn
"Từ" / "Đến" của khoảng ngày nay có màu `text-body-subtle` như icon `?` ở các ô
khác.

---

## 1.1.6 — 2026-09-28

> ### ⚠ HAI THAY ĐỔI LÀM GIAO DIỆN KHÁC ĐI — đọc trước khi nâng cấp
>
> Số hiệu là **patch**, không xoá input công khai nào. Nhưng hai mặc định đổi,
> nên màn đang chạy sẽ trông khác mà không sửa một dòng mã nào.
>
> **1. Tooltip mặc định đổi từ nền tối sang nền Primary 50.** `tooltipTheme`
> mặc định `'dark'` → `'subtle'` (theme mới, xem bên dưới). Mọi `olTooltip`
> không truyền theme đổi màu.
>
> ```html
> <!-- Muốn giữ nền tối như cũ -->
> <button olTooltip="Lưu" tooltipTheme="dark">…</button>
> ```
>
> **2. `ol-navbar` đổi bố cục theo bề rộng THANH, không theo màn hình.** Bản
> cũ dùng breakpoint màn hình (`xl:`), nên thanh nằm cạnh sidebar — màn 1440px
> mà khung chỉ ~980px — vẫn vẽ bố cục desktop, chật và tràn. Nay dùng container
> query: khung dưới 78rem (≈1248px) thì mục menu gập vào ☰. Kèm theo:
>
> - Menu ☰ **nổi đè lên nội dung**, không còn đẩy trang xuống.
> - Không khai `slot="mobile-links"` thì ☰ hiện **chính các mục menu desktop**
>   xếp dọc. Trước đây ☰ mở ra bảng trống — đo 7 thanh mẫu: 5 thanh như vậy.
> - Host thành `block w-full`: `@container` khoá bề rộng nội tại về 0, đặt
>   thanh trong khung `flex justify-center` là nó co về **0px**.
>
> **Phải làm gì:** mở các màn có navbar ở khung hẹp (cạnh sidebar, trên máy
> tính bảng) xem lại. Nơi gọi tự viết class `sm:`/`md:` cho nội dung trong
> slot vẫn chạy, nhưng nên đổi sang `@lg:`… để cùng theo bề rộng thanh.

### Thêm mới

**`ol-image-preview`** — xem ảnh phóng to trên lớp phủ toàn màn. Nhiều ảnh thì
nút ‹ ›, phím ← →, số thứ tự "2 / 5" và dải ảnh nhỏ ở đáy (tự cuộn tới ảnh đang
xem khi dải tràn trên điện thoại). Phóng to/thu nhỏ 100%–400%: bấm ảnh để phóng
2× đúng chỗ bấm, nút − / + , phím `+` `-` `0`, cuộn chuột, chụm hai ngón; đang
phóng thì kéo để xem chỗ khác. Giữ tiêu điểm trong lớp phủ, Escape đi qua ngăn
xếp lớp nổi — mở trong modal thì Escape chỉ đóng trình xem.

**Họ tải tệp — `ol-file-upload`, `ol-file-item`, `ol-file-dropzone`.** Khung có
tiêu đề (Figma `ol-file-input-form`) với năm chế độ: `single` · `multiple`
(chip) · `image` (một ảnh bìa, bấm để xem) · `images` (lưới nhiều ảnh, mỗi ô có
✕, ô "Thêm ảnh") · `list` (dòng có thanh tiến trình, nút thử lại). Tự kiểm
`accept` / `maxSize` / `maxFiles` — kể cả tệp kéo thả, thứ `accept` của trình
duyệt không lọc — và báo lý do từng tệp bị loại qua `(rejected)`. Nhận diện 11
loại tệp theo đuôi trước, MIME sau (`detectFileKind`, `formatFileSize`,
`validateFiles` cũng export ra dùng riêng). Component **không** tự gọi HTTP:
phát `(filesAdded)`, nơi gọi tải lên và cập nhật `status`/`progress` qua
`[(files)]`.

**Dán tệp bằng Ctrl+V / ⌘V** vào `ol-file-upload` và `ol-file-input`. Ảnh chụp
màn hình dán vào luôn tên `image.png`; đổi thành "Ảnh dán 14-32-05.png" để dán
nhiều lần không trùng tên. `[pasteFromPage]` nhận dán ở bất kỳ đâu trên trang
(trừ lúc đang gõ trong ô nhập chữ).

**`ol-segmented`** — chọn một trong vài chế độ loại trừ nhau, mục đang chọn nổi
nền trắng trên rãnh xám. Khác `ol-tabs` (chuyển panel) và `ol-toggle` (bật/tắt):
đây chọn giá trị, có `ControlValueAccessor`. Trợ năng theo radio group: mũi tên
chuyển và chọn, bỏ qua mục khoá, Home/End.

**`ol-pagination [withDropdown]`** — ô "10 mỗi trang" nay là cờ riêng, gắn được
vào MỌI type (`arrows`, `two-buttons`, `with-input`…). Trước đây nó chỉ có ở
type `with-dropdown`. Type đó vẫn dùng được — nay là bí danh của
`text-buttons` + `withDropdown`; `showSizeChanger` thành bí danh
(`@deprecated`) của `withDropdown`.

**`olTooltip` theme `subtle`** — nền Primary 50 (`bg-brand-softer`), chữ
`text-fg-brand-strong`, viền `border-brand-subtle`. Ba token đều có khối
`.dark` (tối: brand-950 / brand-300 / brand-800), không ghim `dark:`.

**`ol-nav-dropdown` thành mega-menu** — `columns` (2–4) xếp panel thành lưới,
dưới `md` luôn một cột; `fullWidth` giãn panel hết bề ngang thanh. Thêm input
`active` để phân hệ đang mở sáng lên như `ol-navbar-item`.

**Sáu component đối chiếu reui:**

- `ol-menubar` — thanh menu kiểu ứng dụng để bàn: mở một menu rồi rê sang menu
  kế là mở luôn, mũi tên trái/phải đi giữa các menu, chỉ một panel mở.
- `ol-resizable` — hai khung cạnh nhau, kéo thanh giữa đổi tỉ lệ. Tỉ lệ theo
  phần trăm (`[(ratio)]`, `(resizeEnd)`), đi được bằng bàn phím, vùng bấm 24px.
- `ol-scrollspy` — mục lục tự đánh dấu phần đang xem, dùng
  `IntersectionObserver`; nội dung cuộn trong khung riêng thì truyền khung đó
  qua `scrollRoot`.
- `ol-item` — dòng nội dung: khe `[lead]` · tiêu đề + mô tả · khe `[actions]`.
  Đứng một mình được, không bắt bọc `<ul>` như `ol-list-group-item`.
- `ol-icon-stack` — chồng icon/logo kèm số đếm "+N", viền mang màu nền trang
  nên không thành đường kẻ chói ở chế độ tối.
- `ol-frame` — khung xếp nhiều mảng với khoảng cách đều.

### Sửa lỗi

**Mũi tên tooltip theme `light` hiện thành hình thoi lấn vào hộp.** Mũi tên là
ô vuông 8px xoay 45°, viền cả bốn cạnh — nửa nằm trong hộp cũng có viền. Nay
chỉ viền hai cạnh quay ra ngoài, theo hướng THẬT sau khi tự lật
(`OlPositioningService.applyArrowPosition` ghi vào `data-side`).

**Popup focus vào nút ✕ thay vì ô nhập.** `ol-modal`, `ol-drawer` mở ra thì
tiêu điểm nhảy vào nút đóng. Nay thứ tự chọn: `[autofocus]` /
`[data-autofocus]` → phần tử nhận tiêu điểm đầu tiên KHÔNG thuộc
`[data-ol-dismiss]` → phần tử đầu tiên. Bỏ phép thử `offsetParent` (luôn `null`
với phần tử `position: fixed`), dùng `checkVisibility()`.

**`ol-dropdown`, `ol-popover` — Tab không vào được panel.** Panel treo ra cuối
`<body>` nên theo thứ tự DOM nó nằm sau cả trang: đo 8 lượt Tab, không lượt nào
vào panel. Nay Tab trên nút dẫn vào mục đầu, Tab ở mục cuối đóng panel và đi
tiếp, Shift+Tab về nút; Escape trả tiêu điểm cả cho nút đặt qua slot.

**`ol-dropdown` lệch Figma.** Khung không có lề ngang (nền mục đang chọn chạm
sát mép), các dòng dính nhau, `shadow-2xl`. Nay lề 8px, dòng cách 6px,
`shadow-lg`; mục đang chọn nền `bg-brand-soft` chữ đậm. `ol-nav-dropdown` dùng
cùng vỏ.

**`ol-navbar-item` không có link là thẻ trần.** Không `routerLink`/`href` thì
nay render `<button type="button">` — Tab tới được, Enter/Space bấm được.

**`ol-file-input`** — vùng kéo thả dùng chung `ol-file-dropzone`, thêm
`maxSize`, `ctaLabel`, `state` và `(rejected)`; đồng bộ lại ô tệp gốc sau khi
xoá tệp; sửa `id` dòng gợi ý (`aria-describedby` trỏ vào phần tử không tồn tại).

---

## 1.1.5 — 2026-09-25

### Sửa lỗi

**Khai thiếu `peerDependencies`.** Gói import 8 package nhưng chỉ khai 2. Nay
khai đủ `@angular/forms`, `@angular/router`, `@angular/platform-browser`,
`rxjs`. Rủi ro thật là `forms` và `router`: dự án không dùng form hay router sẽ
không có chúng, cài olkit xong vỡ lúc CHẠY chứ không phải lúc cài. Lỗi có từ
1.1.4 trở về trước.

**Tooltip nội dung dài tràn khỏi hộp.** `whitespace-nowrap` và `max-w-xs` đứng
cạnh nhau thì `nowrap` thắng: hộp bó 320px mà chữ chạy ra 1070px. Bỏ `nowrap`,
thêm `break-words` cho từ đơn dài (URL, mã lớp). Tooltip ngắn không đổi.

**`olkit.css` cảnh báo `Unexpected token Delim('.')` khi build.** Tailwind quét
file thô, không phân biệt chú thích với mã: tên class `max-h-` viết trong chú
thích kèm ba chấm ASCII sinh ra luật chết `max-height: var(...)`. Đã đổi chú
thích; build không còn cảnh báo, bốn luật thật vẫn đủ.

---

## 1.1.4 — 2026-09-24

> ### ⚠ MỘT THAY ĐỔI PHÁ VỠ — `[dismissible]="false"` không còn ẩn nút X
>
> Số hiệu là **patch**, nhưng bản này có một thay đổi phá vỡ.
>
> `ol-modal` trước đây để `dismissible` gánh BỐN việc cùng lúc: hiện nút X,
> đóng bằng Escape, đóng khi bấm nền mờ, và quyết định có dựng phần đầu. Nên
> `[dismissible]="false"` — vốn chỉ để chặn bấm-ra-ngoài — kéo theo MẤT nút
> đóng, và người dùng phải tự lắp `ol-modal-header` để lấy lại, tức khai lại
> tiêu đề vốn đã truyền qua `title`.
>
> Nay tách thành `showClose` (mặc định `true`):
>
> ```html
> <!-- TRƯỚC: mất nút X -->
> <ol-modal [dismissible]="false" title="Xác nhận xoá">…</ol-modal>
>
> <!-- SAU: vẫn có nút X. Muốn giữ hành vi cũ thì thêm showClose -->
> <ol-modal [dismissible]="false" [showClose]="false" title="Xác nhận xoá">…</ol-modal>
> ```
>
> **Phải làm gì:** tìm mọi chỗ dùng `[dismissible]="false"`. Chỗ nào thật sự
> muốn không có lối thoát nào thì thêm `[showClose]="false"`; chỗ nào chỉ muốn
> chặn bấm-ra-ngoài thì không phải sửa gì — nút X hiện lại chính là thứ bản này
> sửa. `ol-alert-dialog` trong thư viện đã được cập nhật sẵn.

### Thêm mới

**`ol-modal` nhận thẳng `icon` và `description`** — không cần lắp
`ol-modal-header` thủ công nữa chỉ để có icon hay dòng mô tả. Trước đây lắp
header riêng thì `title` bị bỏ qua, phải khai lại qua `heading`. Phần đầu mặc
định nay dùng lại chính `ol-modal-header` thay vì chép khuôn riêng, nên một chỗ
sửa là cả hai nơi khớp.

**`ol-breadcrumb-item` thêm `[clickable]` và `(itemClick)`** — chặn điều hướng
mà VẪN giữ thẻ `<a>`: Tab tới được, trình đọc màn hình vẫn đọc là liên kết, vẫn
xem được đích ở thanh trạng thái. Khác `disabled`, vốn bỏ hẳn thẻ `<a>`. Dùng
khi cần hỏi xác nhận trước khi rời trang đang sửa dở.

### Sửa lỗi

**`ol-modal` — nút ở đáy dính nhau.** Đo `/modal`: hai nút cách nhau đúng
**0px**. Khung slot footer có `gap-3` nhưng `gap` chỉ áp giữa khung và con TRỰC
TIẾP, mà nơi dùng gần như luôn bọc nút trong một `<div footer>` — nên gap áp
giữa `div` đó và anh em của nó, không phải giữa hai nút bên trong. Quét repo:
13 chỗ dùng `<div footer>`, chỉ 1 chỗ tự nhớ thêm `class="flex gap-2"`. Nay
component tự lo, không phải sửa mã nơi dùng.

**`ol-navbar-item` — trạng thái active lệch `ol-sidebar-item`.** Sidebar đổi
sang nền nhạt `bg-brand-soft` và bỏ gạch mép trái từ 23/09, navbar kẹt lại ở
nền đặc `bg-brand` + chữ trắng + gạch 4px suốt ba ngày. Đo cạnh nhau 4 trạng
thái × 2 chế độ: nay 4/4 khớp.

**`ol-navbar-item` và `ol-sidebar-item` — `RouterLinkActive` nuốt class
`active`.** Kết hợp `routerLink` + `[active]="true"` thì chuỗi class mà
`itemClasses()` thêm bị directive ghi đè. Hỏng im lặng: nền và chữ vẫn đúng,
chỉ riêng chữ `active` mất, nên rê chuột vào mục đang mở làm nó NHẠT ĐI thay vì
đậm lên.

**`ol-breadcrumb-item` — chữ không thẳng hàng.** Cỡ chữ đều 14px nhưng chữ của
mục CÓ ICON nằm cao hơn 1,5px: host không khai `display` nên rơi về `inline` và
tính chiều cao theo dòng chữ, mục có `<svg>` 16px thì host cao 23px trong khi
mục không icon chỉ 20px — `items-center` căn giữa ba hộp cao khác nhau.

**`ol-breadcrumb-item` — trạng thái đang đứng quá nhạt.** Ở chế độ sáng nó cho
tương phản **4,83** trong khi các cấp cha đạt **7,56**, tức trang đang đứng nhạt
hơn cấp cha nó. Nay `text-heading`: 17,75 (sáng) và 20,13 (tối).

**`ol-tree` — cập nhật dữ liệu cướp focus và nháy viền.** `effect` gọi
`.focus()` đọc CẢ object node, nên nơi dùng thay mảng gốc (tải lại từ máy chủ)
là effect chạy lại ở mọi nút, kéo con trỏ khỏi chỗ người dùng đang đứng. Kèm
theo đó `.focus()` gọi bằng mã làm `:focus-visible` khớp nên viền 2px hiện sau
mỗi lần cập nhật. DOM thì KHÔNG bị dựng lại — `track node.id` vẫn đúng.

**`ol-autocomplete` — ba lỗi kích thước.** `[class.px-2.5]` bị Angular cắt ở
dấu chấm nên render `px-2` = 8px thay vì 10px; cỡ `base` dùng chung `px-3.5`
với `lg`; cỡ `xl` không có nhánh cỡ chữ nào.

**Chế độ tối — gỡ màu ghim đè token** ở `ol-jumbotron` (2 chỗ) và `ol-chart`
(3 chỗ). `dark:bg-gray-900` và `dark:text-gray-300` đè lên token vốn đã tự đổi
đúng; giá trị trùng khít nên nhìn không khác gì, nhưng token đổi là hỏng ngay.

**Đồng bộ bốn ô nhập khi đặt cạnh nhau** — đo trên `/datepicker` mục 8, so
`ol-input` · `ol-select` · `ol-timepicker` · `ol-datepicker` ở cả bốn cỡ, hai
chế độ sáng/tối:

- `ol-timepicker` ghim cứng `px-3.5` cho mọi cỡ và không đặt cỡ chữ nào nên
  thừa kế 16px mặc định — ở `sm`/`base` nó hiện chữ **16px** trong khi ba ô
  cạnh nó 14px. Nay lấy từ bảng chuẩn: đệm 10/12/14/16px, chữ 14/14/16/16px.
- `ol-select` hiện giá trị bằng `text-body`, hai ô kia dùng `text-heading` —
  ba màu chữ khác nhau trên cùng một hàng. Đã thống nhất `text-heading`.
- Nhãn của `ol-datepicker` (1 chỗ) và `ol-date-range-picker` (3 chỗ) dùng
  `text-body`, lệch với `ol-input`/`ol-select`/`ol-timepicker`. Đã thống nhất.

Sau khi sửa, bốn ô khớp nhau: cao 36/40/48/52px · bo góc 12px · đệm và cỡ chữ
theo bảng · màu chữ và màu nhãn trùng ở cả hai chế độ.

**`ol-autocomplete` — ba lỗi kích thước**, cùng gốc là bind từng cỡ rời rạc:

- cỡ `sm`: `[class.px-2.5]` — Angular **cắt tên class ở dấu chấm** nên nó
  render thành `px-2` = **8px thay vì 10px**. Build vẫn xanh, không gì báo.
- cỡ `base`: dùng chung `px-3.5` với `lg` = 14px, đúng phải là 12px.
- cỡ `xl`: không có nhánh cỡ chữ nào nên rơi về 16px mặc định của trình duyệt
  — trùng giá trị đúng một cách tình cờ, hỏng ngay khi cỡ gốc đổi.

**Chế độ tối — gỡ màu ghim đè lên token** (`ol-jumbotron` 2 chỗ, `ol-chart` 3
chỗ): `dark:bg-gray-900` và `dark:text-gray-300` đè lên token vốn đã tự đổi
đúng theo `.dark`. Giá trị trùng khít nên nhìn không khác gì — nhưng token đổi
là hỏng ngay mà không ai thấy. Tương phản của `ol-jumbotron` biến thể `light` ở
chế độ tối **tăng 12,04 → 13,66**.

### Nội bộ

- 15 định danh còn tiếng Việt đã đổi sang tiếng Anh (`donDepPanel` →
  `detachPanelNow`, `phatThayDoi` → `emitChange`…). Tất cả đều `private`/
  `protected` hoặc biến cục bộ — **không ảnh hưởng mã đang dùng gói**.
- Guard `check:ten-tieng-anh` thiếu 6 từ trong từ điển nên in ĐẠT trong khi 15
  định danh trên vẫn còn; đã bổ sung kèm mẫu thử hai chiều.
- Thêm spec chốt cỡ `xl` của `ol-select` và `ol-autocomplete` — trang docs chỉ
  trưng ba cỡ nên cỡ đó chưa từng được đo.

Kiểm: 2049/2049 test thư viện · 215/215 e2e · 39/39 guard.

## 1.1.3 — 2026-09-24

> ### ⚠ HAI THAY ĐỔI PHÁ VỠ — đọc trước khi nâng cấp
>
> Số hiệu là **patch**, nhưng bản này có hai thay đổi phá vỡ. Đọc hết khối này
> trước khi nâng.
>
> #### 1. `ol-badge`: `theme` đổi thành `color`
>
> `theme` nay là **bí danh `@deprecated`**, `color` là tên chính. Đây là trục
> màu duy nhất trong thư viện từng gọi là `theme` — `ol-button` và chín
> component khác đều dùng `color`.
>
> ```html
> <!-- cũ -->
> <ol-badge theme="danger">…</ol-badge>
> <!-- mới -->
> <ol-badge color="danger">…</ol-badge>
> ```
>
> **Mã cũ vẫn chạy** — bí danh còn nguyên. Nhưng bản cũ hoà giải hai input
> bằng cách SO VỚI GIÁ TRỊ MẶC ĐỊNH (`theme` thắng trừ khi bằng `'gray'`), nên
> `[color]="'brand'"` kèm `theme="danger"` thì `color` **bị nuốt im lặng** —
> không build đỏ, không cảnh báo, chỉ ra sai màu. Nay cái nào được truyền thì
> thắng.
>
> **Ai bị ảnh hưởng:** ai truyền CẢ HAI trên một thẻ. Nếu chỉ dùng `theme`,
> kết quả không đổi.
>
> Bốn input công khai cũng đổi tên: `badgeTheme` -> `badgeColor` ở
> `ol-sidebar-item`, `ol-sidebar-submenu`, `ol-tab-item`, `ol-bottom-nav-item`;
> và field `badgeTheme` của `OlTreeNode`.
>
> #### 2. `ol-modal` / `ol-drawer`: bỏ đường kẻ header và footer
>
> Header không còn `border-b`, footer không còn `border-t` lẫn nền
> `bg-neutral-secondary`. Đệm ba phần thống nhất **12px**.
>
> **Ai bị ảnh hưởng:** ai dựa vào đường kẻ đó để phân tách thị giác. Muốn giữ
> thì tự thêm `border-b border-default` vào nội dung slot.
>
> Đây là **lệch Figma có chủ ý** theo yêu cầu thiết kế phẳng — Figma
> `#1149:71403` và `#1149:71444` vẫn còn đường kẻ, còn nợ sửa lại cho khớp.

Bản này nặng về **họ form** và **lớp nổi**: chín component form nay dùng chung
một bảng kích thước, và ngăn xếp Escape của bảy component overlay được viết
lại cho đúng.

34 commit chạm mã nguồn thư viện.

### Thêm

- **`ol-app-nav`** — menu điều hướng riêng của Ôn Luyện: icon Solar duotone,
  thanh kéo thu gọn, ba quyền (học sinh / giáo viên / phụ huynh). Hai export
  mới trong `public-api.ts` (`app-nav.component`, `app-nav.types`).
- **Nút xoá cho `ol-input`** (`clearable`), và bề rộng panel chỉnh được ở
  `ol-select` / `ol-autocomplete` (`panelWidth`).
- **Icon ở header modal và drawer** — `icon` dựng `ol-icon-shape` 48px theo
  Figma `#1149:71412`. Để rỗng thì không dựng thẻ trống.
- **`actionsTemplate` cho `ol-tree`** — slot nút gắn ở CUỐI mỗi hàng, giữ
  nguyên icon · nhãn · count · badge mặc định. Khác `nodeTemplate` ở chỗ đó:
  `nodeTemplate` là all-or-nothing, bật lên thì bốn phần kia biến mất.
  Ngữ cảnh template giàu hơn: thêm `level`, `selected`, `expanded`.
- **Chặng `disabled` cho `ol-breadcrumb-item`** — không sinh thẻ `<a>`, có
  `aria-disabled`, con trỏ `not-allowed`. Figma chỉ vẽ ba trạng thái
  (Initial · Hover · Active) nên đây là **mở rộng ngoài Figma**.
- **Màu `ghost` cho `ol-badge`** — nền trong suốt, chữ `text-heading`. Giữ
  `border-transparent` chứ không bỏ hẳn `border`: badge khai `border` cứng nên
  bỏ đi là ghost thấp hơn badge thường 2px. **Chưa có trong Figma**
  (`#1146:22250` chỉ có sáu màu), còn nợ vẽ biến thể `Theme=Ghost`.

### Đồng bộ kích thước họ form

- **Bảng chuẩn dùng chung cho chín component** (`forms/shared/field-tokens.ts`):
  chiều cao `36 / 40 / 48 / 52px` cho `sm / base / lg / xl`, kèm đệm ngang và
  cỡ chữ tương ứng.

  Trước đó mỗi component tự suy chiều cao từ `py-*`, nên nó phụ thuộc
  `line-height` của cỡ chữ và không bao giờ khớp thang chung — đo trước khi
  sửa: datepicker ra `34/42/54` trong khi input ra `36/40/48`, đặt cạnh nhau
  là so le ngay.

- **`ol-select` có `size="xl"`** — trước đây union khai `xl` nhưng bảng API
  docs không ghi, nên không ai biết là dùng được.

### Sửa lỗi

- **Ngăn xếp Escape** — nhấn Escape chỉ đóng **lớp trên cùng**. Trước đó mọi
  overlay đang mở cùng nghe sự kiện nên đóng hết một lượt. `ol-command` và
  `ol-nav-dropdown` còn tự xử lý riêng, nay dùng chung ngăn xếp.
- **Nút xoá hiện khi ĐANG GÕ** ở `ol-select`, `ol-datepicker`,
  `ol-date-range-picker`. Trước đó phải bấm ra ngoài ô mới thấy nút.
- **`ol-progress` thiếu `role="progressbar"`** — trình đọc màn hình không
  thông báo tiến trình.
- **`ol-date-range-picker` dùng sai nền** — `bg-neutral-primary` thay vì
  `bg-neutral-secondary-medium` của họ form.
- **Thanh cuộn vẫn SÁNG ở chế độ tối** — thiếu `color-scheme: dark`.
- **Hover nuốt trạng thái active** ở `ol-sidebar-item` và `ol-navbar-item`.
- **`ol-toast`**: vùng rỗng vẫn để lại hộp 32×32 hứng chuột, che nội dung bên dưới.
- **`ol-app-nav`**: icon lệch tâm khi thu gọn.
- **`ol-datepicker`**: popup dual-month lệch bố cục, và biến thể `joined`
  không nghe `[size]`.

### Trợ năng

- **Dấu phân cách breadcrumb** `text-fg-disabled` -> `text-body-subtle` — đo
  tương phản **2,60 -> 4,83** (chuẩn AA là 4,5).
- **Mục cuối breadcrumb trùng màu mục thường ở chế độ tối** — cả hai đều ra
  `rgb(209,213,219)` vì `--text-body-subtle` ở nhánh `.dark` bằng hệt
  `--text-body`. Sửa riêng breadcrumb bằng `dark:text-heading`.
- **`ol-icon-shape` ở header modal/drawer dùng sai màu** so với Figma.

### Gỡ bỏ

- **Gạch mép trái 4px của mục sidebar đang chọn** — theo yêu cầu thiết kế.

---

## 1.1.2 — 2026-09-22

> ### ⚠ THAY ĐỔI PHÁ VỠ — đọc trước khi nâng cấp
>
> **`appendTo` mặc định đổi từ `null` sang `'body'`** ở bảy component:
> `ol-select`, `ol-datepicker`, `ol-date-range-picker`, `ol-timepicker`,
> `ol-autocomplete`, `ol-dropdown`, `ol-popover`.
>
> Lớp nổi của chúng nay treo thẳng vào `<body>` thay vì nằm trong cây DOM của
> component. Lợi: hết bị modal / drawer / bảng có `overflow: hidden` cắt, không
> phải tự biết mà bật nữa.
>
> **Ai bị ảnh hưởng:** CSS hoặc mã nhắm vào panel qua cây DOM —
> `.form-cua-toi ol-select .panel { … }` — sẽ không khớp nữa, và **hỏng im
> lặng**, không có lỗi nào báo.
>
> Mức độ: 30 spec của chính repo này vỡ ngay sau khi đổi.
>
> **Quay về hành vi cũ:** đặt `[appendTo]="null"` trên component đó.

Bản trợ năng và tương phản, cộng một thay đổi phá vỡ ở lớp nổi (khối trên).

Về **API**: không xoá thứ gì đã publish — mọi tên bị đổi đều giữ bí danh
`@deprecated`. Thứ phá vỡ là HÀNH VI MẶC ĐỊNH, không phải chữ ký hàm.

28 commit chạm mã nguồn thư viện, 44 component.

### Thêm

- **`ProgressBarService`** cùng hai component `ol-progress-bar-top` và
  `ol-loading-overlay` — thanh tiến trình neo mép trên màn hình và lớp phủ chặn
  thao tác trong lúc chờ. Ba export mới trong `public-api.ts`.
- **`nodeTemplate` cho `ol-tree`** — cho phép thay cách vẽ từng nút bằng
  template riêng.
- **Nút chỉ có icon tự sinh tooltip** từ `ariaLabel`. Trước đây phải tự đặt
  `tooltipText` trùng lặp; nay `ol-button` lấy luôn từ `ariaLabel` khi
  `iconOnly` bật.

### Trợ năng

- **`ariaLabel` cho cả 8 component họ form** (`ol-input`, `ol-textarea`,
  `ol-select`, `ol-checkbox`, `ol-radio`, `ol-toggle`, `ol-range`,
  `ol-timepicker`). Đo trước khi sửa: **0/8** component có cách đặt tên trợ
  năng khi không dùng `label` nhìn thấy được. `ol-select` và `ol-timepicker`
  thêm `aria-labelledby`.
- **43 nút chỉ có icon** trước đây câm với trình đọc màn hình — nay đều có tên.
  Thêm ở `ol-carousel` và `ol-tree`.
- **`ol-collapse` ẩn khỏi cây trợ năng khi gập**, và `ol-button` chuyển tiếp
  thuộc tính `aria-*` xuống thẻ `<button>` thật bên trong.
- **`ol-dual-range` có tên cho từng tay cầm**; panel mobile của `ol-tabs` không
  còn mồ côi (trước đây `aria-controls` trỏ tới id không tồn tại).

### Tương phản màu

Đo bằng Chrome trên 14 trang, **5.547 phần tử**, cả chế độ sáng và tối: **0
lỗi** WCAG AA sau khi sửa.

- **`ol-banner`** — chip nhãn dùng `bg-white/20` làm sáng nền lên 20%, nên chữ
  trắng tụt xuống **3,56** ở chế độ tối. Đổi sang `bg-black/20`, lên **6,78**.
  Biến thể `dark` giữ nguyên `bg-white/10` vì nền nó vốn tối.
- **`ol-checkbox`/`ol-radio` biến thể `card`** — nền thẻ ghim `bg-white` cạnh
  nhãn dùng token, nên ở chế độ tối là **chữ trắng trên nền trắng: tỷ lệ
  1,00**, biến mất hoàn toàn. Đổi sang token `bg-neutral-primary`. Ô vuông và ô
  tròn bên trong **vẫn giữ** `bg-white` — đó là mặt trong của ô đánh dấu, phải
  trắng ở cả hai chế độ.
- **Bộ đếm của `ol-avatar-group`** trượt tương phản ở chế độ tối.
- **`ol-spinner` màu `danger`** dùng màu thô, đổi sang token.
- Token `--text-body` và `--text-body-subtle` ở nhánh tối đổi từ `gray-400`
  sang `gray-300`.

### Sửa lỗi

**`ol-datepicker`** — 8 commit, nhóm lỗi lớn nhất của bản này:

- Bỏ hàng ngày thừa, Việt hoá nhãn nút, sửa hiển thị ở màn hình nhỏ.
- Popup **tự lật lên trên** khi ô nhập nằm sát đáy màn hình. Áp dụng luôn cho
  `ol-select`, `ol-autocomplete` và `ol-timepicker`.
- Hai lịch cạnh nhau cao bằng nhau; lịch nhúng không còn ăn theo trần chiều cao
  của popup nổi.
- Chiều cao ô nhập về đúng thang cỡ của họ form, bo góc khớp hoàn toàn
  `ol-input`.
- Dải ngày đã chọn dùng màu `brand` theo Figma, không phải xám.

**Overlay và panel:**

- `FocusTrapService` **khoá cuộn trang nền** khi overlay mở, và bù đúng chiều
  rộng thanh cuộn nên nội dung không giật ngang. Đếm số overlay đang mở nên
  hai overlay lồng nhau không mở khoá sớm.
- Panel chọn không còn cuộn ngang.

**Khác:**

- **`ol-select`** — chưa chọn gì thì không tô sẵn mục đầu tiên nữa.
- **`ol-toast-container`** thêm `OnPush`.
- **Màu trạng thái active** của `ol-sidebar` và `ol-navbar` sang nền đặc kèm
  gạch mép trái.
- **`ol-pagination`** gộp bí danh: `type` thay `variant`, `pageIndex` thay
  `currentPage` — cả hai tên cũ vẫn chạy, đánh `@deprecated`.

### Theme

**Bốn theme phụ `minimal`, `enterprise`, `playful`, `mono` đã gỡ.** Chúng là
661 dòng trong `tokens.css` không ứng với bất kỳ thiết kế Figma nào. Cơ chế
`data-theme` giữ nguyên.

> Nếu mã của bạn đặt `data-theme="minimal"` (hoặc ba tên còn lại), phần tử đó
> nay rơi về token mặc định Ôn Luyện. Không lỗi, nhưng màu sẽ khác.

Thay vào đó có khung `[data-theme="tieu-hoc"]`, **hiện còn rỗng** — đặt vào
chưa có tác dụng gì.

### Lớp nổi (`appendTo`)

- **Sửa lỗi nặng: click vào chính panel làm panel tự đóng.** Bảy component đều
  kiểm click-ra-ngoài bằng một phép duy nhất (`path.includes(host)` hoặc
  `host.contains(target)`), chỉ đúng khi panel là con của host. Với
  `appendTo="body"` panel đã ra `.ol-overlay-container` nên click vào nó bị coi
  là click ra ngoài.

  Hậu quả đo được: `ol-date-range-picker` trong modal — bấm ngày bắt đầu là
  popup đóng ngay, range cần hai ngày nên **không chọn nổi ngày kết thúc**.

- `OlOverlayContainer.getContainer()` nay tìm container đã có trong DOM trước
  khi tạo mới, thay vì mỗi injector một cái.

### Thanh cuộn ở chế độ tối

`color-scheme` chưa được khai ở đâu, nên trình duyệt không biết trang đang tối
và vẫn vẽ thanh cuộn **sáng** — vệt trắng chói trên nền tối. Nay `:root` khai
`light`, `.dark` khai `dark`, kèm kiểu dáng khớp thang màu (sáng `gray-200` ·
tối `gray-600`).

`color-scheme` cũng sửa luôn những thứ khác do trình duyệt vẽ: mũi tên
`<select>`, nút tăng giảm `<input type="number">`, lịch `<input type="date">`,
nền ô nhập tự điền.

### Sửa lỗi thêm

- **`ol-datepicker` popup hai tháng** — cột phím tắt và hai lịch không nằm
  ngang hàng: `w-full` buộc khối lịch xuống dòng dưới, popup cần 554px trong
  khi chỗ trống chỉ 358px nên bị cắt mất hàng ngày cuối và footer. Nay
  `md:w-auto`; nội dung cần giảm còn 402px.
- **Footer của popup** cuộn theo vùng lịch nên nút "Xác nhận" phải cuộn mới
  thấy. Nay footer ghim lại, chỉ vùng ngày cuộn.
- **`ol-date-range-picker variant="joined"` không nghe `[size]`** — khoá cứng
  `text-sm py-2` nên mọi cỡ đều ra 36px. Nay theo đúng thang họ form:
  `sm` 36 · `base` 40 · `lg` 48 · `xl` 52 (px).
- **`ol-sidebar-item` và `ol-navbar-item`** — di chuột vào mục đang mở thì nền
  đặc brand bị thay bằng xám nhạt, mục active trông như mất trạng thái.
  Nguyên nhân: `:hover` tính như một class nên thắng `bg-brand` bất kể thứ tự.
  Nay hover chỉ áp cho mục không active; mục active hover thì **đậm thêm**.

### Ghi chú cho người nâng cấp

Ngoài `appendTo` ở khối đầu, không có thay đổi phá vỡ nào khác. Các tên dưới
đây vẫn dùng được nhưng đã
`@deprecated`, sẽ bỏ ở bản major sau:

| tên cũ                           | dùng thay              |
| -------------------------------- | ---------------------- |
| `boDau()`                        | `stripDiacritics()`    |
| `OlSelect.mo()` / `.dong()`      | `.open()` / `.close()` |
| `OlOverlayContainer.capZIndex()` | `.nextZIndex()`        |
| `OlOverlayContainer.gan()`       | `.attach()`            |
| `OlPagination.variant`           | `.type`                |
| `OlPagination.currentPage`       | `.pageIndex`           |
| `size="md"`                      | `size="base"`          |

---

## 1.1.1 và trước đó

Chưa ghi nhật ký. Xem lịch sử git.

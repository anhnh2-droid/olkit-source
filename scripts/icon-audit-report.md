# Báo Cáo Kiểm Tra Icon - OLKit Documentation

**Ngày tạo:** 2026-10-12  
**Thư mục quét:** `d:\EDMICRO\ONLUYEN-V4\olkit-source\src\app\modules\docs`

---

## 📊 Tổng Quan

- **Tổng số icon duy nhất đang sử dụng:** 122 icons
- **Số icon có trong registry:** 96 icons ✅
- **Số icon THIẾU trong registry:** 26 icons ❌

---

## 📚 Danh Sách Registry Đã Kiểm Tra

| Registry   | Số Lượng Icon | File                 |
| ---------- | ------------- | -------------------- |
| CORE_ICONS | 48            | `core.icons.ts`      |
| olkit      | 453           | `olkit.registry.ts`  |
| lucide     | 1,847         | `lucide.registry.ts` |
| solar      | 8,931         | `solar.registry.ts`  |
| mynaui     | 2,660         | `mynaui.registry.ts` |
| **TỔNG**   | **13,939**    |                      |

---

## ❌ Danh Sách 26 Icon Thiếu

### Top 5 Icon Được Sử Dụng Nhiều Nhất

| Icon            | Số Lần Xuất Hiện | Collection Gợi Ý                   |
| --------------- | ---------------- | ---------------------------------- |
| `document-text` | 40               | Nên thêm vào CORE_ICONS hoặc olkit |
| `cog`           | 24               | Nên thêm vào CORE_ICONS            |
| `headphones`    | 23               | Nên thêm vào olkit                 |
| `list`          | 19               | Nên thêm vào CORE_ICONS            |
| `users-group`   | 16               | Nên thêm vào olkit                 |

### Danh Sách Đầy Đủ

1. **book-open** - 7 lần
   - `bottom-nav-doc.component.ts:98`
   - `bottom-nav-doc.component.ts:103`
   - `sidebar-doc.component.ts:52`
   - `sidebar-doc.component.ts:56`
   - `sidebar-doc.component.ts:81`
   - `sidebar-doc.component.ts:98`
   - `tabs-doc.component.ts:126`

2. **chart-bar** - 9 lần
   - `bottom-nav-doc.component.ts:99`
   - `bottom-nav-doc.component.ts:104`
   - `sidebar-doc.component.ts:53`
   - `sidebar-doc.component.ts:57`
   - `sidebar-doc.component.ts:82`
   - `sidebar-doc.component.ts:99`
   - `tabs-doc.component.ts:121`
   - `tabs-doc.component.ts:127`
   - `tabs-doc.component.ts:132`

3. **chart-pie** - 3 lần
   - `sidebar-doc.component.ts:63`
   - `sidebar-doc.component.ts:88`
   - `sidebar-doc.component.ts:105`

4. **chat** - 3 lần
   - `sidebar-doc.component.ts:64`
   - `sidebar-doc.component.ts:89`
   - `sidebar-doc.component.ts:106`

5. **check** - 14 lần
   - `alert-doc.component.html:234`
   - `alert-doc.component.html:244`
   - `banner-doc.component.html:173`
   - `banner-doc.component.html:176`
   - `banner-doc.component.html:179`
   - `banner-doc.component.html:182`
   - `banner-doc.component.html:185`
   - `banner-doc.component.html:191`
   - `banner-doc.component.html:194`
   - `banner-doc.component.html:197`
   - `banner-doc.component.html:200`
   - `banner-doc.component.html:203`
   - `list-group-doc.component.html:230`
   - `stepper-doc.component.html:219`

6. **clock** - 12 lần
   - `blocks-doc.component.ts:247`
   - `blocks-doc.component.ts:288`
   - `list-group-doc.component.html:217`
   - `timeline-doc.component.ts:27`
   - `timeline-doc.component.ts:31`
   - `timeline-doc.component.ts:35`
   - `timeline-doc.component.ts:44`
   - `timeline-doc.component.ts:48`
   - `timeline-doc.component.ts:52`
   - `timeline-doc.component.ts:61`
   - `timeline-doc.component.ts:65`
   - `timeline-doc.component.ts:69`

7. **cog** - 24 lần
   - `bottom-nav-doc.component.html:50`
   - `bottom-nav-doc.component.html:134`
   - `bottom-nav-doc.component.ts:100`
   - `bottom-nav-doc.component.ts:105`
   - `dropdown-doc.component.html:182`
   - `dropdown-doc.component.html:186`
   - `dropdown-doc.component.html:194`
   - `dropdown-doc.component.html:207`
   - `dropdown-doc.component.html:211`
   - `dropdown-doc.component.html:219`
   - `dropdown-doc.component.html:407`
   - `dropdown-doc.component.html:411`
   - `navbar-doc.component.html:139`
   - `navbar-doc.component.html:186`
   - `navbar-doc.component.html:230`
   - `navbar-doc.component.html:315`
   - `navbar-doc.component.html:362`
   - `navbar-doc.component.html:532`
   - `navbar-doc.component.html:621`
   - `sidebar-doc.component.ts:62`
   - `sidebar-doc.component.ts:87`
   - `sidebar-doc.component.ts:104`
   - `tabs-doc.component.ts:122`
   - `tabs-doc.component.ts:128`

8. **credit-card** - 3 lần
   - `sidebar-doc.component.ts:58`
   - `sidebar-doc.component.ts:83`
   - `sidebar-doc.component.ts:100`

9. **document-text** - 40 lần
   - `blocks-doc.component.ts:160`
   - `blocks-doc.component.ts:203`
   - `blocks-doc.component.ts:246`
   - `blocks-doc.component.ts:287`
   - `list-group-doc.component.html:191`
   - `list-group-doc.component.html:198`
   - `list-group-doc.component.html:205`
   - `list-group-doc.component.html:212`
   - `list-group-doc.component.html:227`
   - `stepper-doc.component.html:72`
   - `stepper-doc.component.html:119`
   - `stepper-doc.component.html:138`
   - `stepper-doc.component.html:157`
   - `stepper-doc.component.html:176`
   - `stepper-doc.component.html:191`
   - `stepper-doc.component.html:213`
   - `stepper-doc.component.html:231`
   - `stepper-doc.component.html:249`
   - `stepper-doc.component.html:283`
   - `stepper-doc.component.html:330`
   - `stepper-doc.component.html:349`
   - `stepper-doc.component.html:368`
   - `stepper-doc.component.html:387`
   - `stepper-doc.component.html:402`
   - `stepper-doc.component.html:424`
   - `stepper-doc.component.html:442`
   - `stepper-doc.component.html:460`
   - `tabs-doc.component.html:40`
   - `tabs-doc.component.html:44`
   - `tabs-doc.component.html:76`
   - `tabs-doc.component.html:80`
   - `tabs-doc.component.html:112`
   - `tabs-doc.component.html:116`
   - `tabs-doc.component.html:148`
   - `tabs-doc.component.html:152`
   - `tabs-doc.component.html:184`
   - `tabs-doc.component.html:188`
   - `tabs-doc.component.html:220`
   - `tabs-doc.component.html:224`
   - `tree-doc.component.html:116`

10. **globe** - 4 lần
    - `list-group-doc.component.html:222`
    - `sidebar-doc.component.ts:61`
    - `sidebar-doc.component.ts:86`
    - `sidebar-doc.component.ts:103`

11. **headphones** - 23 lần
    - `blocks-doc.component.ts:159`
    - `blocks-doc.component.ts:202`
    - `forms-doc.component.html:28`
    - `forms-doc.component.html:42`
    - `forms-doc.component.html:75`
    - `forms-doc.component.html:89`
    - `forms-doc.component.html:122`
    - `forms-doc.component.html:136`
    - `forms-doc.component.html:169`
    - `forms-doc.component.html:183`
    - `forms-doc.component.html:216`
    - `forms-doc.component.html:230`
    - `forms-doc.component.html:263`
    - `forms-doc.component.html:277`
    - `forms-doc.component.html:310`
    - `forms-doc.component.html:324`
    - `forms-doc.component.html:357`
    - `forms-doc.component.html:371`
    - `forms-doc.component.html:404`
    - `forms-doc.component.html:418`
    - `forms-doc.component.html:451`
    - `forms-doc.component.html:465`
    - `utilities-doc.component.ts:115`

12. **letter-bold** - 7 lần
    - `icon-shape-doc.component.html:41`
    - `icon-shape-doc.component.html:66`
    - `icon-shape-doc.component.html:69`
    - `icon-shape-doc.component.html:72`
    - `icon-shape-doc.component.html:75`
    - `icon-shape-doc.component.html:78`
    - `icon-shape-doc.component.html:81`

13. **link** - 4 lần
    - `breadcrumb-doc.component.html:126`
    - `breadcrumb-doc.component.html:160`
    - `breadcrumb-doc.component.html:193`
    - `breadcrumb-doc.component.html:226`

14. **list** - 19 lần
    - `dropdown-doc.component.html:177`
    - `dropdown-doc.component.html:202`
    - `dropdown-doc.component.html:402`
    - `navbar-doc.component.html:134`
    - `navbar-doc.component.html:181`
    - `navbar-doc.component.html:225`
    - `navbar-doc.component.html:310`
    - `navbar-doc.component.html:357`
    - `navbar-doc.component.html:527`
    - `navbar-doc.component.html:616`
    - `sidebar-doc.component.ts:51`
    - `sidebar-doc.component.ts:55`
    - `sidebar-doc.component.ts:80`
    - `sidebar-doc.component.ts:97`
    - `table-doc.component.html:136`
    - `tabs-doc.component.ts:120`
    - `tabs-doc.component.ts:125`
    - `tabs-doc.component.ts:131`
    - `utilities-doc.component.ts:114`

15. **menu** - 5 lần
    - `dropdown-doc.component.html:172`
    - `dropdown-doc.component.html:397`
    - `navbar-doc.component.html:129`
    - `navbar-doc.component.html:176`
    - `navbar-doc.component.html:220`

16. **pencil** - 4 lần
    - `table-doc.component.html:142`
    - `table-doc.component.html:187`
    - `table-doc.component.html:234`
    - `table-doc.component.html:283`

17. **play** - 1 lần
    - `speed-dial-doc.component.html:51`

18. **plus** - 9 lần
    - `blocks-doc.component.ts:152`
    - `blocks-doc.component.ts:195`
    - `blocks-doc.component.ts:238`
    - `blocks-doc.component.ts:279`
    - `speed-dial-doc.component.html:38`
    - `speed-dial-doc.component.html:92`
    - `speed-dial-doc.component.html:149`
    - `speed-dial-doc.component.html:205`
    - `tree-doc.component.html:112`

19. **printer** - 1 lần
    - `speed-dial-doc.component.html:47`

20. **rocket** - 2 lần
    - `blocks-doc.component.ts:158`
    - `blocks-doc.component.ts:201`

21. **shield-check** - 9 lần
    - `alert-doc.component.html:153`
    - `alert-doc.component.html:165`
    - `alert-doc.component.html:177`
    - `alert-doc.component.html:189`
    - `alert-doc.component.html:208`
    - `alert-doc.component.html:218`
    - `alert-doc.component.html:224`
    - `banner-doc.component.html:39`
    - `banner-doc.component.html:163`

22. **shopping-bag** - 4 lần
    - `bottom-nav-doc.component.html:137`
    - `bottom-nav-doc.component.ts:101`
    - `bottom-nav-doc.component.ts:106`
    - `tabs-doc.component.ts:133`

23. **trash** - 7 lần
    - `blocks-doc.component.ts:154`
    - `blocks-doc.component.ts:197`
    - `blocks-doc.component.ts:240`
    - `blocks-doc.component.ts:281`
    - `table-doc.component.html:147`
    - `table-doc.component.html:192`
    - `table-doc.component.html:239`

24. **users-group** - 16 lần
    - `blocks-doc.component.ts:151`
    - `blocks-doc.component.ts:194`
    - `blocks-doc.component.ts:237`
    - `blocks-doc.component.ts:278`
    - `sidebar-doc.component.ts:54`
    - `sidebar-doc.component.ts:59`
    - `sidebar-doc.component.ts:60`
    - `sidebar-doc.component.ts:84`
    - `sidebar-doc.component.ts:85`
    - `sidebar-doc.component.ts:101`
    - `sidebar-doc.component.ts:102`
    - `tabs-doc.component.html:48`
    - `tabs-doc.component.html:84`
    - `tabs-doc.component.html:120`
    - `tabs-doc.component.html:156`
    - `tabs-doc.component.html:192`

25. **wallet** - 3 lần
    - `sidebar-doc.component.ts:65`
    - `sidebar-doc.component.ts:90`
    - `sidebar-doc.component.ts:107`

26. **x** - 12 lần
    - `alert-doc.component.html:154`
    - `alert-doc.component.html:166`
    - `alert-doc.component.html:178`
    - `alert-doc.component.html:190`
    - `alert-doc.component.html:209`
    - `alert-doc.component.html:219`
    - `alert-doc.component.html:225`
    - `alert-doc.component.html:235`
    - `alert-doc.component.html:245`
    - `banner-doc.component.html:40`
    - `banner-doc.component.html:164`
    - `table-doc.component.html:288`

---

## 💡 Khuyến Nghị

### 1. Ưu Tiên Cao (Icon sử dụng > 15 lần)

Nên thêm vào **CORE_ICONS** hoặc **olkit registry**:

- `document-text` (40 lần)
- `cog` (24 lần)
- `headphones` (23 lần)
- `list` (19 lần)
- `users-group` (16 lần)

### 2. Ưu Tiên Trung Bình (Icon sử dụng 10-15 lần)

Nên thêm vào **olkit registry**:

- `check` (14 lần)
- `clock` (12 lần)
- `x` (12 lần)

### 3. Ưu Tiên Thấp (Icon sử dụng < 10 lần)

Cân nhắc thêm vào **olkit registry** hoặc thay thế bằng icon tương tự đã có:

- `chart-bar` (9 lần)
- `plus` (9 lần)
- `shield-check` (9 lần)
- `book-open` (7 lần)
- `letter-bold` (7 lần)
- `trash` (7 lần)
- `menu` (5 lần)
- Các icon còn lại < 5 lần

### 4. Tìm Icon Thay Thế

Một số icon thiếu có thể đã tồn tại với tên khác trong registry:

- `document-text` → kiểm tra `solar:document-text`, `lucide:file-text`
- `users-group` → kiểm tra `solar:users-group-rounded`, `lucide:users`
- `cog` → kiểm tra `solar:settings`, `lucide:settings`
- `trash` → kiểm tra `solar:trash-bin`, `lucide:trash-2`

---

## 🔍 Cách Sử Dụng Báo Cáo Này

1. **Review từng icon thiếu** trong danh sách
2. **Kiểm tra xem icon có sẵn trong collection khác** (solar, lucide, mynaui) với tên tương tự
3. **Quyết định hành động**:
   - Thêm icon vào CORE_ICONS nếu là icon cốt lõi
   - Thêm vào olkit registry nếu là icon đặc trưng của dự án
   - Hoặc thay thế bằng icon có sẵn trong registry
4. **Cập nhật code** tại các vị trí được liệt kê

---

**Lưu ý:** Các pattern icon động như `{{ selectedIcon() }}` và `"Icon dẫn đầu"` không được tính trong báo cáo này vì chúng là giá trị interpolation chứ không phải tên icon cụ thể.

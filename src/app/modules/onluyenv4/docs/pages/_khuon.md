# <Tên màn> — `/onluyenv4/<path>`

> Chép file này thành `pages/<ten>.md` ở **giai đoạn 2 (Chốt)**, TRƯỚC khi viết
> code — xem `cau-truc.md` mục 4. Mục 1–4 điền trước và gửi người dùng duyệt;
> mục 5–8 điền sau khi dựng. Mục nào chưa có thì ghi "chưa có", đừng xoá tiêu đề.

Trạng thái: ☐ nghiên cứu · ☐ đã chốt (người dùng duyệt ngày …) · ☐ đã dựng ·
☐ đã đo responsive · ☐ đã merge — nhánh `future/onluyenv4/<path>`

## 1. Route

| URL                 | component | quyền có mục menu | trong khung? |
| ------------------- | --------- | ----------------- | ------------ |
| `/onluyenv4/<path>` | `<Class>` | HS / GV / PH      | có / không   |

Nguồn thiết kế: Figma `<fileKey>` node `<id>` / Claude Design `<dự án>`. Liệt
kê mọi khung và trạng thái thiết kế có.

## 2. Thư mục và file

```
features/<ten>/
├── pages/<trang>/
├── components/
├── models/
└── services/
```

## 3. Dữ liệu

| hàm service | endpoint | file giả | `api-contract.md` | có sẵn / thiếu / đoán |
| ----------- | -------- | -------- | ----------------- | --------------------- |

## 4. Bố cục

### 4a. Khối → component olkit

Mọi phần tử giao diện phải có một dòng. Cột cuối để trống nếu olkit có đủ.

| khối | phần tử | component olkit | olkit thiếu gì (→ báo người dùng) |
| ---- | ------- | --------------- | --------------------------------- |

### 4b. Responsive

| khối | 375px (điện thoại) | 768px (tablet, có menu trái) | 1024px | 1440px |
| ---- | ------------------ | ---------------------------- | ------ | ------ |

Ngưỡng dùng: `@container` / `lg:` — ghi rõ từng khối.

### 4c. Trạng thái

| vùng dữ liệu | đang tải | lỗi | rỗng |
| ------------ | -------- | --- | ---- |

## 5. Quyết định đã chốt

Những thứ trông như lỗi nhưng là chủ ý. Ghi kèm lý do và ngày.

Số đo responsive thật (320 · 375 · 768 · 1024 · 1280 · 1440 · 1920px): tràn
ngang, phần tử bị cắt, ghi ngày đo.

## 6. Còn nợ

## 7. Test

| file | gác gì |
| ---- | ------ |

## 8. Luật khi sửa trang này

Mỗi dòng một luật, đứng riêng được (chép thẳng thành memory/rule).

- …

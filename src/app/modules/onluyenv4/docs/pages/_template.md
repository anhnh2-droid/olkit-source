# <Tên màn> — `/onluyenv4/<slug>`

> Chép file này thành `pages/<slug>.md` ở bước **Chốt** (`structure.md` mục 7),
> TRƯỚC khi code. Mục 1–4 điền trước và gửi người dùng duyệt; mục 5–8 điền sau
> khi dựng. Mục nào chưa có thì ghi "chưa có", đừng xoá tiêu đề.

Trạng thái: ☐ nghiên cứu · ☐ đã chốt (người dùng duyệt ngày …) · ☐ đã dựng ·
☐ đã đo responsive · ☐ đã merge — nhánh `future/onluyenv4/<slug>`

## 1. Route

| URL                 | component | vai (`canMatch`)           | trong khung? |
| ------------------- | --------- | -------------------------- | ------------ |
| `/onluyenv4/<slug>` | `<Class>` | student / teacher / parent | có / không   |

Nguồn thiết kế: Figma `<fileKey>` node `<id>` / Claude Design `<dự án>`. Liệt
kê mọi khung và trạng thái thiết kế có.

## 2. Thư mục và file

```
features/<feature>/
├── <feature>.routes.ts                       route của feature (nạp bằng loadChildren)
├── pages/<màn>/
│   ├── <màn>.ts|html|spec.ts                 tên = thư mục, không hậu tố .component
│   └── <mảnh>/<mảnh>.ts|html|spec.ts         mảnh CHỈ màn này dùng
└── components/<mảnh>/                        mảnh ≥ 2 màn của feature cùng dùng
shared/models/<màn>.types.ts                  kiểu, hằng
shared/utils/<màn>-<việc>.ts|spec.ts          hàm thuần
core/data/<màn>.json · <màn>-data.ts|spec.ts  dữ liệu mẫu + bộ đọc
core/services/<x>.service.ts|spec.ts          (chỉ khi có logic có trạng thái)
```

## 3. Dữ liệu mẫu — `core/data/<màn>.json`

| khoá | nội dung | ghi chú (độ lệch thời gian? sinh ra từ đâu?) |
| ---- | -------- | -------------------------------------------- |

Phủ đủ trạng thái nào: …

## 4. Bố cục

### 4a. Khối → component olkit

Mọi phần tử giao diện phải có một dòng. Cột cuối để trống nếu olkit có đủ.

| khối | phần tử | component olkit | olkit thiếu gì (→ báo người dùng) |
| ---- | ------- | --------------- | --------------------------------- |

### 4b. Responsive

| khối | 375px (điện thoại) | 768px (tablet, có menu trái) | 1024px | 1440px |
| ---- | ------------------ | ---------------------------- | ------ | ------ |

Ngưỡng dùng: `@container` / `lg:` — ghi rõ từng khối.

### 4c. Trạng thái rỗng

| vùng | khi nào rỗng | hiện gì |
| ---- | ------------ | ------- |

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

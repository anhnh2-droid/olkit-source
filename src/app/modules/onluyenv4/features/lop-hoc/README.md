# Khuôn một feature

Thư mục này **chưa có mã** — nó là mẫu cho thấy file nào đặt đâu. Dựng màn Lớp
học số thì viết thẳng vào đây.

Công thức đầy đủ ở [`../../docs/cau-truc.md`](../../docs/cau-truc.md).

```
lop-hoc/
├── pages/                    MỘT thư mục cho MỘT màn
│   ├── danh-sach/               danh-sach.component.ts + .html
│   └── chi-tiet/                chi-tiet.component.ts + .html
│
├── components/               mảnh CHỈ dùng trong nghiệp vụ này
│   └── lop-hoc-form.component.ts
│
├── models/                   kiểu riêng, không dùng ở nghiệp vụ khác
│   └── lop-hoc.model.ts
│
└── services/                 lấy dữ liệu
    └── lop-hoc.service.ts
```

## Bốn quy tắc

**1. `pages/` chỉ chứa màn có route.** Một thư mục con ứng một đường dẫn. Thứ
không có route thì thuộc `components/`.

**2. Mảnh dùng ở hai màn trở lên thì chuyển lên `shared/components/`.** Sao
chép sang nghiệp vụ khác là bắt đầu trôi khỏi nhau.

**3. Kiểu dữ liệu từ API đặt ở `data/api.types.ts`, không phải `models/`.**
`models/` dành cho kiểu nội bộ — trạng thái biểu mẫu, tuỳ chọn bộ lọc, thứ
backend không biết tới.

**4. Service trả dữ liệu ĐÃ BÓC VỎ.** Backend trả ba dạng vỏ bọc khác nhau
(xem [`../../docs/api-contract.md`](../../docs/api-contract.md) mục 2); bóc ở
service thì component không cần biết endpoint nào thuộc dạng nào.

Mẫu làm sẵn: [`../dashboard/`](../dashboard/) — trang chủ, năm khối, năm
endpoint, mỗi khối có khung xương và trạng thái rỗng riêng.

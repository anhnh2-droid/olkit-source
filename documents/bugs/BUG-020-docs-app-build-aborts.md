# BUG-020 — Không thể build hoặc chạy ứng dụng tài liệu

Trạng thái: **KHÔNG TÁI HIỆN** (kiểm 2026-09-21)  
Ngày ghi: 2026-09-21  
Phạm vi: ứng dụng Angular trong `src/`; package thư viện `projects/olkit` không bị ảnh hưởng.

> ## ⚪ Kiểm lại 2026-09-21 — KHÔNG tái hiện trên máy dev
>
> Chạy lại đúng ba lệnh trong tài liệu, trên máy M1 (node v22.23.2):
>
> | lệnh            | tài liệu ghi                   | đo lại                                                    |
> | --------------- | ------------------------------ | --------------------------------------------------------- |
> | `npm run build` | exit 134, dừng ở `Building...` | ✅ **exit 0**, tạo `dist/olkit-source/browser/index.html` |
> | `npm start`     | không lên cổng 4200 trong 45s  | ✅ **lên cổng 4200 sau ~12s**                             |
> | `npm test`      | 1.642 pass                     | ✅ 1.652 pass (đã thêm test mới)                          |
>
> Exit code **134 = SIGABRT**, thường là **hết bộ nhớ** của tiến trình Node chứ
> không phải lỗi mã nguồn — khớp với việc không in chẩn đoán gì.
>
> Đáng ngờ: máy này đang chạy **npm 10.9.8** trong khi `package.json` khai
> `"packageManager": "npm@11.16.0"`. Cùng lệch phiên bản đó từng làm CI đổ ở
> một phiên trước (`Cannot read properties of null (reading 'edgesOut')`).
>
> **Cần người báo lỗi cung cấp** để kết luận: phiên bản node/npm, RAM khả dụng,
> và biến `NODE_OPTIONS` lúc chạy. Nếu là máy CI/container thì thử tăng
> `--max-old-space-size`.

## Tóm tắt

Quá trình bundle ứng dụng tài liệu dừng đột ngột tại `❯ Building...`, trả về mã
thoát **134** và không in lỗi chẩn đoán. Vì vậy không thể tạo bản production,
khởi động dev server, hoặc thực hiện smoke test trên trình duyệt.

## Bằng chứng tái hiện

Chạy từ thư mục gốc repository, sau khi dependencies đã có sẵn:

```bash
npm run build
```

Kết quả (lặp lại 2 lần, gồm cả lần thêm `--verbose`):

```text
> olkit-source@0.0.1 build
> ng build

❯ Building...
```

Tiến trình kết thúc với exit code `134`.

Build development cũng có cùng hiện tượng:

```bash
npx ng build --configuration development
```

```text
❯ Building...
```

Tiến trình kết thúc với exit code `134`.

Dev server không lên cổng 4200 trong 45 giây:

```bash
npm start
```

Khi chạy qua trình quản lý server, kết quả là:

```text
RuntimeError: Server failed to start on port 4200 within 45s
```

## Kỳ vọng

- `npm run build` hoàn tất và tạo `dist/olkit-source/`.
- `npm start` mở ứng dụng docs tại `http://localhost:4200` để có thể kiểm thử UI.

## Phạm vi đã xác minh

| Lệnh                                       | Kết quả                                      |
| ------------------------------------------ | -------------------------------------------- |
| `npm test -- --watch=false`                | ✅ 128 test files, 1.642 tests đều pass      |
| `npm run build:lib`                        | ✅ build package `@edmicro/olkit` thành công |
| `npm run build`                            | ❌ exit code 134 tại `Building...`           |
| `npx ng build --configuration development` | ❌ exit code 134 tại `Building...`           |
| `npm start`                                | ❌ không mở được cổng 4200 trong 45 giây     |

Kết quả trên cho thấy lỗi nằm ở luồng build/serve của **ứng dụng docs**, hoặc
môi trường chạy build của app; chưa đủ bằng chứng để quy cho một component thư
viện vì test và build thư viện đều thành công.

## Hướng điều tra cho Claude

1. Chạy `npm run build` trong terminal cục bộ và lấy toàn bộ stderr/crash report
   (mã 134 thường tương ứng với tiến trình bị abort, nhưng log hiện có chưa nêu
   nguyên nhân).
2. Nếu lỗi chỉ xuất hiện trong môi trường giới hạn tài nguyên, đo RAM/CPU khi
   build và kiểm tra các import lớn của ứng dụng docs, đặc biệt các registry/icon
   được nạp khi bundle.
3. Nếu tái hiện cục bộ, cô lập theo entry point hoặc route/lazy import để tìm
   module khiến Angular/esbuild abort; sau đó thêm một CI build check để ngăn hồi
   quy.
4. Xác minh lại bằng cả `npm run build`, `npm start`, và smoke test trang chủ sau
   khi sửa.

## Không phải lỗi unit test

Không có test đơn vị thất bại trong lần chạy này. Lỗi hiện tại là blocker của
build/serve, do đó coverage unit test xanh không bảo đảm ứng dụng docs phát hành
được.

---

## ✅ XÁC MINH 2026-09-21 — KHÔNG TÁI HIỆN trên máy cục bộ

Chạy đúng bước 1 của mục "Hướng điều tra":

| lệnh                              | kết quả                                              |
| --------------------------------- | ---------------------------------------------------- |
| `npm run build` (lần 1)           | ✅ **exit 0** — `Output location: dist/olkit-source` |
| `npm run build` (lần 2)           | ✅ **exit 0** — cùng kết quả                         |
| `npx ng test olkit --watch=false` | ✅ **128 file spec · 1642 test xanh**                |
| dev server                        | ✅ đang chạy và phục vụ ở **cổng 4201**              |

Build chỉ in cảnh báo ngân sách CSS (`banner`, `speed-dial`, `toast` vượt
4.00 kB khoảng 238 byte) — **cảnh báo, không phải lỗi**.

### Điều kiện máy lúc xác minh

```
RAM hệ thống : 16.0 GB
node đang chạy: 12 tiến trình, tổng RSS 0.1 GB
NODE_OPTIONS  : (không đặt)
```

### Giả thuyết về exit 134

`134 = 128 + 6` = **SIGABRT**. Với bundler Angular/esbuild, nguyên nhân phổ
biến nhất là **hết bộ nhớ** trong môi trường bị giới hạn — khớp với gợi ý ở
bước 2 của mục "Hướng điều tra".

Hai chi tiết củng cố: báo cáo gốc nói dev server **không lên cổng 4200 trong
45 giây**, trong khi thực tế server đang chạy ở **cổng 4201** (4200 bận). Đó là
hai triệu chứng của cùng một môi trường chật, không phải lỗi mã nguồn.

### Đề nghị

1. **Không sửa mã** cho tới khi tái hiện được — hiện không có bằng chứng nào chỉ
   vào một module cụ thể.
2. Nếu gặp lại, chạy kèm `NODE_OPTIONS=--max-old-space-size=8192 npm run build`
   và so kết quả. Xanh khi tăng heap ⇒ xác nhận là hết bộ nhớ, không phải lỗi
   bundle.
3. Khi đo cổng, **luôn in `location.port` thật** — báo cáo gốc giả định 4200,
   nhưng `ng serve` tự nhảy cổng khi 4200 bận.
4. Ba cảnh báo ngân sách CSS đáng dọn riêng (vượt 238 byte), nhưng **không liên
   quan** tới exit 134.

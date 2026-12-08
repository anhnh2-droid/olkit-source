# Review: thiết kế hiện tại vs doc mô tả SC01–SC06

- Thiết kế hiện tại: nhánh `QLSP`, commit `296eb9d5` (modal Làm bài lg 896, màn làm bài
  xếp dọc, màn kết quả v1 gộp tổng quan + chi tiết), đã QE PASS 17:20 2026-11-16.
- Doc mô tả: do user gửi 18:18 2026-11-16 (SC01–SC06) + ảnh mẫu màn kết quả `image-8.png`.
- Mock hiện tại: 1 đề, 22 câu trắc nghiệm 1 đáp án, 1 phần thi, không có tự luận.

## SC01 – Popup thông tin bài kiểm tra

| Doc yêu cầu                         | Hiện tại                                                             | Kết luận |
| ----------------------------------- | -------------------------------------------------------------------- | -------- |
| Tên bài kiểm tra                    | Modal chỉ có tiêu đề "Hướng dẫn làm bài kiểm tra", không hiện tên đề | Thiếu    |
| Môn học                             | Không hiện                                                           | Thiếu    |
| Thời gian làm bài                   | Không hiện dạng field (chỉ nhắc trong rule #1, #5)                   | Thiếu    |
| Số phần thi / số câu hỏi            | Không hiện                                                           | Thiếu    |
| Lưu ý, quy định làm bài             | Có — 5 rule text + mascot                                            | Có       |
| Bắt đầu kiểm tra                    | Nút "Bắt đầu"                                                        | Có       |
| Đóng / quay lại                     | Nút "Thoát"                                                          | Có       |
| Popup mặc định                      | Có                                                                   | Có       |
| Đang bắt đầu (loading)              | Không có                                                             | Chưa có  |
| Không thể bắt đầu / lỗi tải bài thi | Không có                                                             | Chưa có  |

## SC02 – Màn hình làm bài kiểm tra

### 2.1 Header

| Doc yêu cầu                      | Hiện tại                          | Kết luận |
| -------------------------------- | --------------------------------- | -------- |
| Tên học sinh                     | `hs1`                             | Có       |
| Tên tài khoản                    | Chip email `hs177@onluyen.edu.vn` | Có       |
| Môn học                          | `Toán`                            | Có       |
| Tên bài kiểm tra                 | Không có (chỉ môn + ngày thi)     | Thiếu    |
| Thời gian còn lại                | Đồng hồ đếm ngược                 | Có       |
| Nộp bài                          | Nút "Nộp bài"                     | Có       |
| Phóng to / thu nhỏ toàn màn hình | Icon fullscreen                   | Có       |

### 2.2 Nội dung bài thi

| Doc yêu cầu              | Hiện tại                                                  | Kết luận |
| ------------------------ | --------------------------------------------------------- | -------- |
| Tên phần thi             | Không hiện (mock 1 phần, data chưa có khái niệm phần thi) | Thiếu    |
| Nội dung câu hỏi         | Có (HTML)                                                 | Có       |
| Các phương án trả lời    | Có (radio plain)                                          | Có       |
| Chọn / thay đổi đáp án   | Có, ghi ngay vào store                                    | Có       |
| Đánh dấu / bỏ đánh dấu   | Có, từng câu                                              | Có       |
| Lưu câu trả lời thủ công | Không có — tự lưu khi chọn (doc ghi "nếu có")             | N/A      |

### 2.3 Footer – Điều hướng câu hỏi

| Doc yêu cầu                                  | Hiện tại                                                                             | Kết luận     |
| -------------------------------------------- | ------------------------------------------------------------------------------------ | ------------ |
| Danh sách phần thi                           | Không có (1 phần)                                                                    | Thiếu        |
| Danh sách câu hỏi trong phần                 | Vòng tròn 1–22, chưa chia theo phần                                                  | Có một phần  |
| Status chưa làm / đã làm / đã đánh dấu       | Có (màu + outline)                                                                   | Có           |
| Chuyển câu hỏi                               | Bấm vòng tròn → cuộn tới câu                                                         | Có           |
| Chuyển phần thi                              | Không có                                                                             | Thiếu        |
| Đã trả lời + đánh dấu (2 thuộc tính độc lập) | Data có `StepStatus.DoingAndReviewLater`; cách thể hiện trên vòng tròn chưa xác minh | Cần kiểm tra |
| Đang chọn câu hỏi                            | Vòng hiện tại (chưa xác minh rõ cách phân biệt)                                      | Cần kiểm tra |
| Còn nhiều thời gian / sắp hết giờ            | Đồng hồ đổi màu cảnh báo < 5 phút                                                    | Có           |
| Toàn màn hình bật / tắt                      | Có icon                                                                              | Có           |
| Lưu bài (đang lưu / thành công / thất bại)   | Không có UI lưu (tự lưu)                                                             | N/A          |

## SC03 – Popup xác nhận nộp bài

| Doc yêu cầu                         | Hiện tại                             | Kết luận       |
| ----------------------------------- | ------------------------------------ | -------------- |
| Số câu đã làm                       | Có (text "Bạn mới làm X/22 câu")     | Có             |
| Số câu chưa làm                     | Không hiện số riêng (suy ra từ tổng) | Thiếu một phần |
| Số câu đã đánh dấu                  | Không hiện                           | Thiếu          |
| Tiếp tục làm bài / Xác nhận nộp bài | Dialog Hủy / Nộp bài                 | Có             |
| Còn câu chưa làm                    | Có (text khác khi chưa đủ)           | Có             |
| Đã hoàn thành tất cả                | Có (text khác khi đủ)                | Có             |
| Đang gửi bài                        | Không có (nộp đồng bộ, mock)         | Chưa có        |
| Nộp thất bại / thử lại              | Không có                             | Chưa có        |

## SC04 – Xử lý khi hết thời gian

| Doc yêu cầu                       | Hiện tại                                    | Kết luận    |
| --------------------------------- | ------------------------------------------- | ----------- |
| Thông báo hết giờ                 | Chỉ có toast "Đã hết giờ, bài đã được nộp." | Có một phần |
| Tự động nộp bài                   | Có (effect + unit test)                     | Có          |
| Đang gửi bài                      | Không có                                    | Chưa có     |
| Nộp thành công → kết quả          | Có (chuyển route result)                    | Có          |
| Mất kết nối tại thời điểm hết giờ | Không có                                    | Chưa có     |

## SC05 – Màn hình kết quả tổng quan

| Doc yêu cầu                                                                    | Hiện tại                                                      | Kết luận       |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------- | -------------- |
| Tên bài kiểm tra                                                               | Có (card tóm tắt)                                             | Có             |
| Môn học                                                                        | Không hiện riêng (chỉ trong header "Toán \| Ngày thi")        | Thiếu một phần |
| Điểm số                                                                        | Có (`x/22 câu đúng · y/44 điểm`)                              | Có             |
| Thời gian hoàn thành                                                           | Không có                                                      | Thiếu          |
| Tổng số câu hỏi                                                                | Có (trong `x/22`)                                             | Có             |
| Số câu đúng                                                                    | Có (trong `x/22`)                                             | Có             |
| Số câu sai                                                                     | Không có số tổng (chỉ badge từng câu)                         | Thiếu          |
| Số câu chưa trả lời                                                            | Không có số tổng                                              | Thiếu          |
| Tỷ lệ trả lời đúng                                                             | Không có (chỉ thanh progress)                                 | Thiếu          |
| Xem chi tiết bài làm                                                           | Không có nút riêng — màn hiện tại đã gộp tổng quan + chi tiết | Khác thiết kế  |
| Quay về danh sách bài kiểm tra                                                 | Có (nút back)                                                 | Có             |
| Đã có kết quả đầy đủ                                                           | Có                                                            | Có             |
| Chưa chấm đủ (tự luận) / chưa công bố / không quyền xem đáp án / nhiều lần làm | Mock không có các trường hợp này                              | N/A            |

## SC06 – Màn hình xem chi tiết bài làm

| Doc yêu cầu                                  | Hiện tại                                                         | Kết luận           |
| -------------------------------------------- | ---------------------------------------------------------------- | ------------------ |
| Tái dùng layout SC02, chế độ chỉ xem         | Có (header navy + câu xếp dọc + footer vòng tròn)                | Có                 |
| Header: tên hs, môn, tên đề                  | Tên đề thiếu (như SC02)                                          | Thiếu một phần     |
| Header: điểm số                              | Có trong card tóm tắt, không ở header                            | Khác vị trí        |
| Header: quay lại tổng quan                   | Back về danh sách (không có màn tổng quan riêng)                 | Khác               |
| Các phần thi và câu hỏi                      | Chưa chia phần                                                   | Thiếu              |
| Đáp án học sinh đã chọn                      | Có                                                               | Có                 |
| Đáp án đúng                                  | Có (tô xanh + nhãn)                                              | Có                 |
| Trạng thái đúng / sai                        | Có (badge từng câu)                                              | Có                 |
| Điểm của từng câu                            | Chỉ có điểm tối đa `(2 điểm)`; điểm đạt được từng câu không hiện | Thiếu một phần     |
| Giải thích / lời giải                        | Có                                                               | Có                 |
| Footer: danh sách phần + câu                 | Chưa chia phần                                                   | Thiếu một phần     |
| Footer: trạng thái đúng / sai / chưa trả lời | Có (tô màu vòng tròn)                                            | Có                 |
| Chuyển đến câu hỏi khác                      | Có (bấm vòng tròn → cuộn)                                        | Có                 |
| Câu đúng / sai / chưa trả lời                | Có                                                               | Có                 |
| Câu có / không có giải thích                 | Mọi câu mock đều có lời giải → chưa có trường hợp "không có"     | Chưa có trường hợp |
| Nhiều đáp án đúng / tự luận / chưa chấm      | Mock không có                                                    | N/A                |

## Kết luận

- **Luồng chính đã đủ:** SC01 mặc định, SC02 các trạng thái chính, SC03 cơ bản,
  SC04 cơ chế tự nộp, SC05+SC06 gộp thành 1 màn.
- **Thiếu nhiều nhất, theo nhóm:**
  1. Thông tin định danh: tên đề trong header/modal, tên phần thi, chia phần thi.
  2. Các trạng thái phụ: loading khi bắt đầu, lỗi tải, đang gửi, nộp thất bại,
     hết giờ khi mất kết nối.
  3. Số liệu tổng quan: số sai, số chưa làm, tỷ lệ đúng, thời gian hoàn thành,
     điểm đạt được từng câu.
  4. Tách tổng quan / chi tiết (hiện đang gộp).
  5. Layout màn kết quả khác ảnh mẫu `image-8.png`: không có sidebar điểm /
     thống kê / lưới theo phần, không có dạng câu Đúng/Sai, không có In đề.
- **Đợt này (user yêu cầu 18:18 2026-11-16): chỉ làm (5)** — màn kết quả theo
  layout ảnh đính kèm, component đúng DS (spec riêng:
  `docs/pages/exam-result-v2-spec.md`). Các mục (1)–(4) là hạng mục riêng,
  cần user chốt thứ tự sau.

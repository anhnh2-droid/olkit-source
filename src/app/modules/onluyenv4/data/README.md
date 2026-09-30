# `data/` — dữ liệu giả theo hợp đồng API thật

Thư mục này đóng vai backend. Mọi màn đọc dữ liệu qua đây, **không component
nào tự khai mảng dữ liệu trong chính nó**.

Hợp đồng đầy đủ — endpoint, tham số, chỗ cần backend sửa — nằm ở
[`../docs/api-contract.md`](../docs/api-contract.md).

## Bảng tra: file nào ứng endpoint nào

| file                                                     | endpoint                                                                                                                            | dạng trả về             |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `dashboard/practice-report.json`                         | `GET /school-online/report/practice/grades`                                                                                         | object trần             |
| `dashboard/subjects.json`                                | `GET /subject/{gradeId}`                                                                                                            | mảng trần               |
| `dashboard/assignments.data.ts`                          | `GET /school-online/assignment/assign-student-suggest`                                                                              | `{ data: [] }`          |
| `dashboard/missions.data.ts`                             | `GET /school-online/mission/list-mission-suggest`                                                                                   | mảng trần               |
| `dashboard/courses.data.ts`                              | `GET {ETS}Student/list-course-by-time`                                                                                              | `{ data: [] }`          |
| `dashboard/notifications.data.ts`                        | `GET /notification/messages`                                                                                                        | `{ notifications: [] }` |
| `bao-cao/teacher-report-context.json`                    | `GET /teacher/report/context`                                                                                                       | object trần             |
| `bao-cao/teacher-report.data.ts`                         | `GET /teacher/report/classes`, `/class/{id}/tasks`, `/class/{id}/students`                                                          | object trần             |
| `tu-hoc/subjects.json`                                   | `GET /api/test/subject/{gradeId}`                                                                                                   | mảng trần               |
| `tu-hoc/provinces.json`                                  | `GET /api/common/province`                                                                                                          | mảng trần               |
| `tu-hoc/test-groups.json`                                | ĐỀ NGHỊ — chưa có endpoint                                                                                                          | mảng trần               |
| `tu-hoc/tests.data.ts`                                   | `GET /api/tests/config/{codeApp}/{subjectCode}`                                                                                     | `ApiEnvelope`           |
| `tu-hoc/test-session.data.ts` + `test-questions.data.ts` | `/api/tests/start`, `/questions`, `/questions/detail`, `/sendanswer`, `/reviewlater`, `/pause`, `/done`; ĐỀ NGHỊ `/api/tests/doing` | object/mảng trần        |

Ba dạng trả về khác nhau là **có thật ở backend**, không phải tuỳ tiện. Đừng
gom về một dạng cho gọn — lúc nối HTTP thật sẽ phải sửa ngược lại.

## `.json` hay `.ts`?

| dữ liệu                | dùng                | vì sao                                        |
| ---------------------- | ------------------- | --------------------------------------------- |
| không có mốc thời gian | `.json`             | đọc như dữ liệu thuần, dễ thay bằng dump thật |
| **có mốc thời gian**   | `.ts` + `fromNow()` | xem bên dưới                                  |

Ghim ngày cố định trong JSON thì tháng sau mở lên **mọi bài tập đều quá hạn**:
trang chủ chỉ còn một màu "Quá hạn", bảy trạng thái còn lại không bao giờ hiện
ra để nhìn. `fromNow({ days: 2 })` tính lại mỗi lần chạy nên dữ liệu luôn đúng
ngữ cảnh.

## Hai hàm trong `mock.helper.ts`

```ts
mockApi(SUBJECTS); // endpoint trả dữ liệu trần
mockEnvelope(ASSIGNMENTS, 8); // endpoint có vỏ bọc { success, data, ... }
```

Cả hai trả `Observable` với **độ trễ 600ms**. Độ trễ là cố ý: mạng thật luôn có
khoảng chờ, và skeleton lẫn thanh tải ở đỉnh trang chỉ lộ ra khi có nó. Đặt 0
thì dữ liệu về ngay trong cùng vòng lặp, lỗi "quên xử lý trạng thái đang tải"
sống tới tận lúc nối API thật.

## Thêm một endpoint mới

1. khai kiểu trong [`api.types.ts`](api.types.ts) — nếu suy từ template bản cũ
   chứ không đọc được từ interface, đánh dấu `@suyDoan` trong chú thích
2. thêm file dữ liệu vào thư mục con theo màn
3. ghi một dòng vào bảng tra ở trên
4. ghi mục tương ứng vào [`../docs/api-contract.md`](../docs/api-contract.md)

## Khi nối API thật

Sửa **một chỗ duy nhất** — thân hàm trong service của feature:

```ts
// trước
getSubjects(): Observable<Subject[]> {
  return mockApi(SUBJECTS);
}

// sau
getSubjects(): Observable<Subject[]> {
  return this.http.get<Subject[]>(`${BASE}/subject/${gradeId}`);
}
```

Chữ ký không đổi nên không component nào phải sửa. Đó là lý do tầng này tồn
tại thay vì để component tự gọi `http` hoặc tự khai dữ liệu.

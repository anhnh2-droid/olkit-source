# Hợp đồng API — Ôn Luyện v4

Tài liệu này mô tả **dữ liệu giao diện cần**, đối chiếu với API hiện có của
`app.onluyen.vn`. Dùng để hai bên frontend và backend thống nhất trước khi nối.

**Tình trạng:** đang dựng lại giao diện, dữ liệu còn là giả
([`../data/`](../data/)). Chưa gọi API thật.

## Cách đọc tài liệu này

Mỗi mục đánh dấu mức tin cậy:

| dấu           | nghĩa                                                  |
| ------------- | ------------------------------------------------------ |
| **[Chắc]**    | đọc được từ mã bản cũ — có interface, có kiểu rõ ràng  |
| **[Suy]**     | suy ngược từ template bản cũ, **cần backend xác nhận** |
| **[Đề nghị]** | frontend đề xuất backend sửa hoặc bổ sung              |

Phần lớn mục **[Suy]** sinh ra vì bản cũ khai `any` ở hầu hết tầng service —
hình dạng dữ liệu chỉ tồn tại trong template. Đó chính là thứ tài liệu này
muốn chấm dứt.

---

## 1. Máy chủ và xác thực

### Cụm API **[Chắc]**

| tên                | địa chỉ                                   | dùng cho                 |
| ------------------ | ----------------------------------------- | ------------------------ |
| `BASE_API_URL`     | `https://api-elb.onluyen.vn/api`          | chính, đa số endpoint    |
| `AUTH_SERVER`      | `https://oauth.onluyen.vn/`               | đăng nhập, gia hạn phiên |
| `BASE_API_URL_ETS` | `https://api-elb.onluyen.vn/lms-api/api/` | bài giảng điện tử        |
| `BASE_API_SCHOOL`  | `https://school-api.onluyen.vn`           | nghiệp vụ trường         |

Đường dẫn chia theo **nghiệp vụ**, không theo phiên bản: `/school-online/...`,
`/subject/...`, `/notification/...`. Không có `/v1/`.

### Xác thực **[Chắc]**

- Token JWT lưu ở `localStorage`, khoá `token`, không tiền tố.
- Mọi request gắn `Authorization: Bearer <token>`.
- Với `api-elb` và `oauth`, gắn thêm header suy từ token:
  `user-id`, `user-name`, `school-id`, `code-app`, `school-year`.
- Gia hạn phiên: `POST {AUTH_SERVER}api/Account/refresh`, thân rỗng, trả
  `access_token`. Không có refresh token riêng.
- `401` → đăng xuất. `423` → "đã đăng nhập ở thiết bị khác" → đăng xuất.

> **[Đề nghị] Năm header tuỳ biến là dữ liệu thừa.**
> `user-id`, `user-name`, `school-id`, `code-app`, `school-year` đều giải mã
> được từ chính JWT trong header `Authorization`. Bắt frontend tách ra rồi gửi
> lại khiến ba thứ có thể lệch nhau (token đổi mà header cũ còn) và tăng bề mặt
> giả mạo. Đề nghị backend đọc thẳng từ token và bỏ năm header này.

---

## 2. Vỏ bọc phản hồi

### Hiện trạng: **ba dạng cùng tồn tại** **[Chắc]**

**Dạng A — bọc đầy đủ.** Đa số endpoint:

```json
{
  "success": true,
  "data": {},
  "totalRecords": 0,
  "elapsed": 0.13,
  "timeServer": 1781605060,
  "timeResp": "16/06/2026 17:17",
  "message": "Thành công",
  "percent": 0,
  "status": 1
}
```

**`status: 1` là thành công**, không phải 0.

**Dạng B — mảng trần.** `GET /subject/{gradeId}`, mission.

**Dạng C — khoá riêng.** `GET /notification/messages` trả
`{ "notifications": [] }`, không dùng `data`.

> **[Đề nghị] Thống nhất về một vỏ bọc.**
> Ba dạng buộc frontend viết ba nhánh bóc dữ liệu, và mỗi lần thêm endpoint lại
> phải tra xem nó thuộc dạng nào. Đề nghị đưa hết về **dạng A**.
>
> Hiểu rằng đổi vỏ bọc là **thay đổi phá vỡ** với bản cũ đang chạy. Đề xuất
> cách làm không gãy: endpoint mới dùng dạng A ngay; endpoint cũ giữ nguyên
> đến khi bản cũ ngừng phục vụ. Frontend v4 chịu được cả ba dạng
> ([`../data/api.types.ts`](../data/api.types.ts)) nên không chặn tiến độ.

> **[Đề nghị] `status` nên bỏ, đã có `success`.**
> Hai trường cùng nói một việc. Giữ `success: boolean` là đủ; `status: number`
> dễ nhầm với mã HTTP và dễ nhầm với enum `ok = 0` mà bản cũ dùng ở nhóm
> endpoint khác — hai quy ước ngược nhau trong cùng hệ thống.

### Quy ước dữ liệu **[Chắc]**

- **Mọi mốc thời gian là epoch GIÂY**, không phải mili giây.
- **Thời lượng (`duration`) cũng tính bằng giây.**
- **Id là ObjectId MongoDB 24 ký tự hex.**

> **[Đề nghị] Thống nhất tên trường id.**
> Khối trường học dùng `_id`, khối bài tập dùng `id`/`assignId`/`classId`.
> Cùng một khái niệm, ba cách gọi. Đề nghị dùng `id` cho mọi thực thể mới.

### Phân trang **[Chắc]**

- Yêu cầu: `pageIndex` (bắt đầu từ **1**) và `pageSize`. Vài endpoint cũ dùng
  `maxSize`.
- Phản hồi: `totalRecords` hoặc `totalCount`, tuỳ endpoint.

> **[Đề nghị] Một tên cho tổng số bản ghi.**
> `totalRecords` và `totalCount` cùng nghĩa, buộc frontend đoán theo từng
> endpoint. Đề nghị chốt `totalRecords`. Tương tự, bỏ `maxSize`, chỉ dùng
> `pageSize`.

---

## 3. Endpoint trang chủ học sinh

Năm khối, sáu endpoint.

### 3.1 Thống kê học tập **[Chắc]**

```
GET /school-online/report/practice/grades
```

Trả **object trần** (dạng B):

| trường                         | kiểu           | ghi chú                |
| ------------------------------ | -------------- | ---------------------- |
| `totalQuestion`                | number         | tổng câu đã làm        |
| `totalCorrect`                 | number         |                        |
| `totalSkip`                    | number         |                        |
| `totalTimePractice`            | number         | **giây**               |
| `dataPractice`                 | object \| null | nội dung đang luyện dở |
| `dataPractice.problemName`     | string         |                        |
| `dataPractice.percentComplete` | number         | 0–100                  |
| `dataPractice.subjectId`       | string         |                        |
| `dataPractice.problemId`       | string         |                        |
| `dataPractice.stepId`          | string         |                        |

> **[Đề nghị] Xác nhận `dataPractice` có thể `null`.**
> Học sinh chưa luyện bài nào thì trường này trả gì? Bản cũ không xử lý nhánh
> đó. Frontend v4 đang coi `null` là "chưa có", cần backend xác nhận.

> **[Đề nghị] `totalTimePractice` cần chặn trần ở backend.**
> Dữ liệu thật từng có bản ghi lớn bất thường nên bản cũ phải tự chặn ở 7 ngày
> phía giao diện. Việc làm sạch nên ở backend, không phải mỗi client tự lo.

### 3.2 Danh sách môn **[Chắc]**

```
GET /subject/{gradeId}
```

Trả **mảng trần** (dạng B). `gradeId` dạng `C6`–`C12`.

| trường         | kiểu       | ghi chú                  |
| -------------- | ---------- | ------------------------ |
| `id`           | **string** | mã môn, ví dụ `TOANTHPT` |
| `name`         | string     |                          |
| `gradeId`      | string     |                          |
| `countTest`    | number     |                          |
| `countProblem` | number     |                          |
| `order`        | number     | thứ tự hiển thị          |
| `isAccess`     | boolean    | có quyền vào học         |
| `totalProgess` | number     | 0–100                    |

> **[Đề nghị] `id` đang khai sai kiểu ở bản cũ.**
> Lớp `Subject` khai `id: number` nhưng backend trả chuỗi (`"TOANTHPT"`). Sai
> sót này không lộ vì mọi chỗ dùng đều là `any`. Xác nhận kiểu đúng là
> **string**.

> **[Đề nghị] `totalProgess` sai chính tả.**
> Đúng phải là `totalProgress`. Biết đây là thay đổi phá vỡ; đề nghị endpoint
> mới dùng tên đúng, endpoint cũ giữ nguyên tới khi bản cũ ngừng chạy.

### 3.3 Bài tập sắp hạn **[Chắc]**

```
GET /school-online/assignment/assign-student-suggest?pageIndex=1&pageSize=5
```

Trả `{ data: [] }`.

| trường              | kiểu     | ghi chú                               |
| ------------------- | -------- | ------------------------------------- |
| `assignId`          | string   |                                       |
| `classId`           | string   | giao diện gom nhóm theo trường này    |
| `className`         | string   |                                       |
| `name`              | string   |                                       |
| `status`            | number   | 0–7, xem bảng dưới                    |
| `assignmentType`    | number   | 0 tự luyện · 1 kiểm tra               |
| `timeStart`         | number   | epoch **giây**                        |
| `timeEnd`           | number   | epoch **giây**                        |
| `duration`          | number   | **giây**                              |
| `countCheckPoint`   | number   |                                       |
| `teacherNameAssign` | string   |                                       |
| `teacherAvatar`     | string   |                                       |
| `rateDoing`         | number   | 0–100                                 |
| `image`             | string   | rỗng thì giao diện dùng icon theo môn |
| `subjectCode`       | string[] | **mảng**, xem đề nghị dưới            |
| `typeName`          | string   | **[Suy]** chỉ thấy trong template     |

Tám trạng thái:

| mã  | tên           | nhãn hiện                |
| --- | ------------- | ------------------------ |
| 0   | ToDo          | Chờ làm bài              |
| 1   | Doing         | Đang làm                 |
| 2   | Submitted     | Đã gửi bài               |
| 3   | Done          | Đã làm xong              |
| 4   | NotOpen       | Chưa mở                  |
| 5   | WaitingResult | Chưa đến giờ xem kết quả |
| 6   | TimeOut       | Hết thời gian            |
| 7   | Expired       | Quá hạn                  |

> **[Đề nghị] `subjectCode` nên là chuỗi, không phải mảng.**
> Mỗi bài tập chỉ thuộc một môn; bản cũ luôn lấy phần tử đầu và bỏ phần còn
> lại. Nếu thật sự có bài đa môn thì cần nói rõ để giao diện hiển thị cho đúng,
> còn không thì đổi thành `subjectCode: string`.

> **[Đề nghị] Xác nhận `typeName`.**
> Trường này chỉ thấy trong template, không có trong interface nào. Nó là nhãn
> đã dựng sẵn phía máy chủ hay frontend tự suy từ `assignmentType`? Nếu là nhãn
> hiển thị thì nên bỏ — frontend tự dịch được từ `assignmentType`, và để backend
> quyết chữ hiển thị sẽ khoá cứng ngôn ngữ.

### 3.4 Nhiệm vụ **[Suy]**

```
GET /school-online/mission/list-mission-suggest
```

Trả **mảng trần** (dạng B).

**Toàn bộ hình dạng dưới đây là suy đoán** — bản cũ không có interface nào cho
nhiệm vụ, các trường đọc ngược từ template. Cần backend xác nhận từng dòng.

| trường             | kiểu   | ghi chú                                      |
| ------------------ | ------ | -------------------------------------------- |
| `_id`              | string |                                              |
| `title`            | string |                                              |
| `classSubjectName` | string | ví dụ `12D5 - Toán`                          |
| `statusMission`    | number | 0 chưa làm · 1 đang làm · 2 xong · 3 hết hạn |
| `endTime`          | number | epoch **giây**                               |

> **[Đề nghị] Backend nên tự cập nhật `statusMission` theo thời gian.**
> Hiện `endTime` đã qua mà `statusMission` vẫn là "đang làm"; giao diện phải tự
> so với `timeServer` rồi đổi thành "hết hạn". Mỗi client tự suy là mỗi nơi có
> thể suy khác nhau. Đề nghị backend trả trạng thái đã tính sẵn.

> **[Đề nghị] Endpoint này không phân trang.**
> Giao diện đang tự cắt 5 bản ghi đầu, nghĩa là tải về toàn bộ rồi vứt đi phần
> lớn. Đề nghị nhận `pageIndex`/`pageSize` như các endpoint khác.

### 3.5 Bài giảng đang học **[Suy]**

```
GET {BASE_API_URL_ETS}Student/list-course-by-time
```

Trả `{ data: [] }`. **Toàn bộ là suy đoán**, đọc từ template.

| trường             | kiểu   | ghi chú        |
| ------------------ | ------ | -------------- |
| `_id`              | string |                |
| `name`             | string |                |
| `classSubjectName` | string |                |
| `progress`         | number | 0–100          |
| `timeEnd`          | number | epoch **giây** |

> **[Đề nghị] Endpoint này cũng không phân trang** — cùng vấn đề mục 3.4.

### 3.6 Thông báo **[Chắc/Suy]**

```
GET /notification/messages?pageIndex=1&pageSize=20
```

Trả `{ "notifications": [] }` — **dạng C**, không dùng `data`.

| trường             | kiểu    | nguồn                                            |
| ------------------ | ------- | ------------------------------------------------ |
| `content`          | string  | **[Chắc]** có trong lớp `Notify`                 |
| `isRead`           | boolean | **[Chắc]**                                       |
| `link`             | string? | **[Chắc]**                                       |
| `id`               | string  | **[Suy]** template dùng nhưng lớp `Notify` thiếu |
| `title`            | string  | **[Suy]** như trên                               |
| `time`             | number  | **[Suy]** như trên, epoch **giây**               |
| `typeNotification` | string? | **[Suy]** mã loại, để chọn icon                  |

> **[Đề nghị] Lớp `Notify` của bản cũ thiếu ba trường đang dùng thật.**
> `id`, `title`, `time` xuất hiện trong template nhưng không có trong định
> nghĩa kiểu. Xác nhận ba trường này có trong phản hồi.

> **[Đề nghị] Cần endpoint đánh dấu đã đọc.**
> Giao diện có nút "Đánh dấu đã đọc" cho từng thông báo và cho tất cả, nhưng
> chưa tìm thấy endpoint tương ứng. Đề nghị bổ sung:
>
> - `POST /notification/{id}/read`
> - `POST /notification/read-all`

---

## 4. Thiếu hẳn: lịch học

**Trang chủ học sinh không có API lịch học.** Bản cũ ghim cứng lịch Zoom trong
mã nguồn (`data.ts`), chỉ hiện với ba mã trường cụ thể.

Có hai endpoint lịch ở nơi khác nhưng trang chủ không gọi:
`/api/Timetable` và `/virtual-class/schedule/list/student/`.

> **[Đề nghị] Cần endpoint lịch học hôm nay cho trang chủ.**
> Đề xuất `GET /school-online/schedule/today`, trả mảng:
>
> | trường        | kiểu   | ghi chú                        |
> | ------------- | ------ | ------------------------------ |
> | `id`          | string |                                |
> | `subjectName` | string |                                |
> | `className`   | string |                                |
> | `teacherName` | string |                                |
> | `timeStart`   | number | epoch **giây**                 |
> | `timeEnd`     | number | epoch **giây**                 |
> | `joinUrl`     | string | rỗng nếu là tiết học trực tiếp |
>
> Ghim lịch trong mã nguồn nghĩa là mỗi lần đổi lịch phải phát hành lại ứng
> dụng, và chỉ ba trường được hỗ trợ. Đây là khối duy nhất của trang chủ không
> có nguồn dữ liệu thật.

---

## 4b. Thiếu hẳn: chuỗi ngày học

Thiết kế trang chủ mới (Figma `OckDRYqRuFcR2w0itFWLS6` node `286:28392`) có
thanh **"Chuỗi N ngày"** với bảy ô đánh dấu bảy ngày gần nhất. Không endpoint
nào hiện có trả dữ liệu này.

> **[Đề nghị] Cần endpoint chuỗi ngày học.**
> Đề xuất `GET /school-online/streak/current`, trả object trần:
>
> | trường          | kiểu    | ghi chú                                          |
> | --------------- | ------- | ------------------------------------------------ |
> | `currentStreak` | number  | số ngày liên tiếp tính tới hôm nay; `0` = đã đứt |
> | `longestStreak` | number  | kỷ lục, để sau này hiện huy hiệu                 |
> | `days`          | array   | **đúng bảy** phần tử, cũ nhất trước              |
> | `days[].date`   | string  | `YYYY-MM-DD` theo **giờ máy chủ**                |
> | `days[].isDone` | boolean | hôm đó có hoạt động học không                    |
>
> **Ngày phải do máy chủ quyết định**, không suy từ đồng hồ máy khách: học
> sinh đổi múi giờ hoặc chỉnh giờ máy thì chuỗi phải giữ nguyên. Hiện frontend
> so `days[].date` với ngày máy khách để biết ô nào là "Nay" — chấp nhận được
> vì chỉ ảnh hưởng hiển thị, nhưng nếu backend trả thêm cờ `isToday` thì bỏ
> được phép so đó.
>
> Nhãn thứ ("T2".."CN") **frontend tự dựng** từ `date`. Backend trả sẵn nhãn
> tiếng Việt thì phải biết ngôn ngữ giao diện — không nên.

Tạm thời dùng dữ liệu giả ở `data/dashboard/streak.data.ts`.

Từ 2026-09-25 dữ liệu này do `core/services/streak.service.ts` giữ, không còn
`DashboardService`: chuỗi ngày học đã chuyển lên HEADER nên nó theo người dùng
suốt phiên, mọi màn đều thấy. Service nạp **một lần** cho cả phiên (`load()`),
gọi `reload()` khi cần làm mới sau một hoạt động học.

---

## 4c. Thiếu hẳn: bài kiểm tra thịnh hành

Thiết kế trang chủ mới (Figma `OckDRYqRuFcR2w0itFWLS6` node `161:1972`) có dải
**"Bài kiểm tra thịnh hành"** — thẻ cuộn ngang kèm bộ lọc theo môn. Không
endpoint nào hiện có trả danh sách này.

> **[Đề nghị] Cần endpoint bài kiểm tra thịnh hành.**
> Đề xuất `GET /school-online/exam/trending?limit=10`, trả mảng trần đã sắp
> theo `attemptCount` giảm dần:
>
> | trường         | kiểu   | ghi chú                                       |
> | -------------- | ------ | --------------------------------------------- |
> | `id`           | string |                                               |
> | `title`        | string |                                               |
> | `duration`     | number | **giây**, không phải phút — xem lưu ý dưới    |
> | `thumbnail`    | string | rỗng nếu chưa có ảnh; giao diện hiện gradient |
> | `subjectName`  | string | tên môn hiển thị, dùng cho bộ lọc             |
> | `attemptCount` | number | số lượt làm — cơ sở xếp hạng                  |
>
> **`duration` tính bằng GIÂY** cho khớp `PracticeReport.totalTimePractice` và
> mọi trường thời lượng khác của hệ thống. Trả bằng phút thì một ngày nào đó
> có bài 90 giây sẽ hiện "1 phút". Giao diện tự đổi sang phút khi hiển thị.
>
> **Bộ lọc môn frontend tự rút từ `subjectName`** của chính danh sách trả về,
> không cần endpoint riêng cho danh sách môn: lọc trong một dải 10 phần tử,
> gọi thêm một lượt mạng cho nó là thừa.
>
> Sắp xếp để BACKEND lo. Frontend sắp lại thì phải tải hết rồi mới sắp, mà
> "thịnh hành" vốn là thứ chỉ máy chủ biết (lượt làm toàn hệ thống).

Tạm thời dùng dữ liệu giả ở `data/dashboard/trending-tests.data.ts`.

---

## 5. Tóm tắt đề nghị

Xếp theo mức ảnh hưởng.

### Cần bổ sung — đang chặn tính năng

| #   | việc                                                   | mục                                                        |
| --- | ------------------------------------------------------ | ---------------------------------------------------------- |
| 1   | Endpoint lịch học hôm nay                              | [4](#4-thiếu-hẳn-lịch-học)                                 |
| 2   | Endpoint đánh dấu thông báo đã đọc                     | [3.6](#36-thông-báo-chắcsuy)                               |
| 3   | Phân trang cho nhiệm vụ và bài giảng                   | [3.4](#34-nhiệm-vụ-suy), [3.5](#35-bài-giảng-đang-học-suy) |
| 3b  | Endpoint chuỗi ngày học                                | [4b](#4b-thiếu-hẳn-chuỗi-ngày-học)                         |
| 3c  | Endpoint bài kiểm tra thịnh hành                       | [4c](#4c-thiếu-hẳn-bài-kiểm-tra-thịnh-hành)                |
| 3d  | `needSupportStudentIds` trong báo cáo lớp              | [6](#6-báo-cáo-giáo-viên-bộ-môn--onluyenv4bao-cao)         |
| 3e  | Kiểm tra: đề đang làm · nhóm đề · tìm · lọc trạng thái | [7](#7-tự-học--kiểm-tra--onluyenv4tu-hockiem-tra)          |

### Cần xác nhận — frontend đang đoán

| #   | việc                                        | mục                                                        |
| --- | ------------------------------------------- | ---------------------------------------------------------- |
| 4   | Toàn bộ hình dạng nhiệm vụ và bài giảng     | [3.4](#34-nhiệm-vụ-suy), [3.5](#35-bài-giảng-đang-học-suy) |
| 5   | Ba trường thông báo (`id`, `title`, `time`) | [3.6](#36-thông-báo-chắcsuy)                               |
| 6   | `dataPractice` có thể `null` không          | [3.1](#31-thống-kê-học-tập-chắc)                           |
| 7   | `subjectCode` là mảng hay chuỗi             | [3.3](#33-bài-tập-sắp-hạn-chắc)                            |
| 8   | `typeName` do backend hay frontend dựng     | [3.3](#33-bài-tập-sắp-hạn-chắc)                            |

### Nên dọn — nợ kỹ thuật, không chặn

| #   | việc                                                 | mục                              |
| --- | ---------------------------------------------------- | -------------------------------- |
| 9   | Thống nhất một vỏ bọc phản hồi                       | [2](#2-vỏ-bọc-phản-hồi)          |
| 10  | Bỏ `status`, giữ `success`                           | [2](#2-vỏ-bọc-phản-hồi)          |
| 11  | Thống nhất `totalRecords`, bỏ `totalCount`/`maxSize` | [2](#2-vỏ-bọc-phản-hồi)          |
| 12  | Thống nhất tên trường id                             | [2](#2-vỏ-bọc-phản-hồi)          |
| 13  | Sửa chính tả `totalProgess` → `totalProgress`        | [3.2](#32-danh-sách-môn-chắc)    |
| 14  | Bỏ năm header tuỳ biến, đọc từ JWT                   | [1](#1-máy-chủ-và-xác-thực)      |
| 15  | `statusMission` tính sẵn theo thời gian              | [3.4](#34-nhiệm-vụ-suy)          |
| 16  | `totalTimePractice` chặn trần ở backend              | [3.1](#31-thống-kê-học-tập-chắc) |

Mục 9–14 là **thay đổi phá vỡ** với bản cũ. Đề xuất áp dụng cho endpoint mới
trước, endpoint cũ giữ nguyên tới khi bản cũ ngừng phục vụ.

---

## 6. Báo cáo giáo viên bộ môn — `/onluyenv4/bao-cao`

Nguồn: thiết kế Claude Design "Báo cáo giáo viên bộ môn - standalone" (dự án
`49d38907-a18d-43cd-bef0-ac3e87e1fa92`) và thư mục `api-samples/` của chính
dự án đó. Hợp đồng **[Chắc]** — lấy nguyên văn từ mẫu, không suy đoán. Kiểu ở
`data/api.types.ts` mục "Báo cáo giáo viên bộ môn".

| endpoint                                                                                      | gọi khi               | kiểu                   |
| --------------------------------------------------------------------------------------------- | --------------------- | ---------------------- |
| `GET /teacher/report/context`                                                                 | mở màn, một lần       | `TeacherReportContext` |
| `GET /teacher/report/classes?subjectId&periodId`                                              | mở màn + đổi kỳ       | `TeacherReportClasses` |
| `GET /teacher/report/class/{classId}/tasks?subjectId&periodId`                                | chọn một lớp          | `ClassTasksReport`     |
| `GET /teacher/report/class/{classId}/students?subjectId&periodId&sort&weakOnly&page&pageSize` | chọn lớp, đổi lọc/sắp | `ClassStudentsReport`  |

Cả bốn trả object **trần**, không bọc `{ data }`.

Quy ước của nhóm này:

- điểm thang 10, `number`; **`null` khi chưa có bài chấm** — giao diện hiện "—",
  không hiện 0
- phần trăm là số nguyên 0–100
- `scoreBins`: đúng 20 phần tử bước 0,5; cột cuối (9,5–10) tính cả điểm 10
- `rating` backend tự tính theo `thresholds.rating` ở context
- `sort`: `completion_asc` (yếu lên đầu) | `name_asc`
- `weakOnly=true`: chỉ học sinh `completionPct < 60` hoặc `avgScore < 5`

**Ngưỡng tô màu đọc từ `thresholds`**, giao diện không viết cứng. Bản thiết kế
viết cứng `>= 8` / `>= 6.5` trong script; nối API thật thì trường nào đổi quy
chế chỉ backend phải sửa.

> **[Đề nghị] Trả sẵn "học sinh cần hỗ trợ" trong `/tasks`.**
> Thẻ KPI "Học sinh cần hỗ trợ" cần ba em điểm TB thấp nhất lớp. Hiện frontend
> phải gọi `/students` thêm một lượt KHÔNG lọc chỉ để tính thẻ này, vì bảng học
> sinh có thể đang lọc `weakOnly` — mà bộ lọc đó dựa trên tỉ lệ hoàn thành, nên
> một em điểm 5,2 làm đủ bài bị lọc mất khỏi bảng vẫn có thể thuộc ba em thấp
> nhất. Đề xuất thêm `summary.needSupportStudentIds: string[]` vào
> `ClassTasksReport`, giống `lowestScoringTaskIds` đã có — bỏ được lượt gọi thừa.

Dữ liệu giả: `data/bao-cao/`. Context chép nguyên văn mẫu; ba endpoint còn lại
**sinh** cho đủ 8 lớp × 6 kỳ (mẫu chỉ có 1 lớp, 1 kỳ, 4 nhiệm vụ, 5 học sinh),
từ MỘT lượt mô phỏng để các con số khớp nhau giữa endpoint.

---

## 7. Tự học › Kiểm tra — `/onluyenv4/tu-hoc/kiem-tra`

Nguồn: `docs-ol-web/swagger/onluyen.json` (service `ONLUYEN`). Luồng `start →
questions → detail` từng gọi thật trên dev (`docs-ol-web/tools/corpus-fetcher.mjs`);
các endpoint còn lại **[Chắc]** theo swagger nhưng chưa gọi thử. Kiểu ở
`data/api.types.ts` mục "Tự học › Kiểm tra". Tài liệu màn:
[pages/tu-hoc-kiem-tra.md](pages/tu-hoc-kiem-tra.md).

| endpoint                                                                    | dùng cho                                                              | vỏ                |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------- |
| `GET /api/test/subject/{gradeId}`                                           | cột môn + số đề (`count`)                                             | trần              |
| `GET /api/common/province`                                                  | popover tỉnh                                                          | trần              |
| `GET /api/tests/config/{codeApp}/{subjectCode}?hashtags&pageIndex&pageSize` | danh sách đề, tổng ở `totalRecords`                                   | **`ApiEnvelope`** |
| `GET /api/tests/start/{testId}`                                             | bắt đầu / vào tiếp (ghi dữ liệu dù là GET)                            | trần              |
| `GET /api/tests/questions/{testId}`                                         | lưới số câu (`status`: 0 chưa làm · 1 đã làm · 2 đánh dấu · 4 cả hai) | trần              |
| `GET /api/tests/questions/detail/{testId}/{stepId}`                         | một câu + `serverTime`, `endTimeByTest` cho đồng hồ                   | trần              |
| `POST /api/tests/sendanswer`                                                | lưu đáp án ngay khi chọn                                              | trần              |
| `GET /api/tests/reviewlater/{stepId}`                                       | bật/tắt đánh dấu (`status` 1 bỏ · 2 đặt)                              | trần              |
| `GET /api/tests/pause/{testId}`                                             | số câu đã/chưa làm cho hộp xác nhận nộp                               | trần              |
| `GET /api/tests/done/{testId}`                                              | nộp bài                                                               | trần              |
| `GET /api/tests/detail/{testId}`                                            | màn kết quả (chưa dựng)                                               | trần              |
| `POST /api/question/report`                                                 | báo lỗi câu (`error` 0–3)                                             | trần              |

Quy ước nhóm này — khác phần còn lại của tài liệu:

- `duration` của đề tính bằng **PHÚT** (các nhóm khác tính giây).
- `status` đề (`enumTestLogStatus`) có 8 giá trị; giao diện gộp về 3 nhãn — bảng
  gộp ở `features/tu-hoc/models/test-status.ts`.
- Đơn vị `startTime`, `startTimeByTest`, `endTimeByTest`, `serverTime` **[Suy]**
  là epoch giây như phần còn lại — chưa đối chiếu phản hồi thật.

> **[Suy] Lọc tỉnh và nhóm đề qua `hashtags`.** Swagger chỉ có `hashtags:
string[]`; mock gắn `tinh:<cityId>` · `nhom:<code>`. Cần backend xác nhận
> định dạng tag thật.

> **[Đề nghị] Bốn thứ màn đang thiếu:**
>
> 1. `GET /api/tests/doing` — đề `status=1` gần nhất kèm số câu đã làm/tổng và
>    phút còn lại, cho thẻ "Đề đang làm" ở hero. Hiện phải lọc danh sách rồi gọi
>    thêm `/info`.
> 2. Danh sách **nhóm đề** (giữa/cuối kì 1–2, chuyên đề) — `EnumGroupTest` không
>    có các giá trị này.
> 3. Tham số `q` (tìm theo tên, không dấu) và `status` cho `/api/tests/config`.
> 4. Luật **chỉ nộp sau 2/3 thời gian** chặn ở máy chủ. Hiện chỉ Cuộc thi có
>    (`canSubmitAnytime`); tự học đang chặn ở giao diện — gọi thẳng `/done` vẫn
>    nộp được.

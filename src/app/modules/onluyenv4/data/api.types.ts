/**
 * Hợp đồng dữ liệu với backend — viết theo API `app.onluyen.vn` bản hiện tại.
 *
 * ## Vì sao có file này
 *
 * Bản cũ (`loop-web`, Angular 19) khai kiểu rất lỏng: phần lớn service trả
 * `any`, nhiều khối không có interface nào. Hệ quả là hình dạng dữ liệu chỉ
 * tồn tại trong đầu người viết và trong template — đổi một trường ở backend
 * thì không chỗ nào báo lỗi, phải chờ giao diện vỡ mới biết.
 *
 * Ở đây khai CHẶT. Trường nào đọc được chắc chắn từ mã bản cũ thì ghi đúng
 * kiểu; trường nào suy từ template thì đánh dấu `@suyDoan` trong chú thích để
 * người sau biết chỗ nào cần hỏi lại backend.
 *
 * ## Ba dạng phản hồi cùng tồn tại
 *
 * Backend hiện KHÔNG thống nhất một vỏ bọc. Đừng ép về một dạng — làm thế thì
 * lúc nối HTTP thật phải sửa lại toàn bộ:
 *
 *   1. bọc đầy đủ   `ApiEnvelope<T>`  — đa số endpoint
 *   2. mảng trần     `T[]`             — `/subject/{gradeId}`, mission
 *   3. khoá riêng    `{ notifications: [] }` — thông báo
 *
 * Chi tiết từng endpoint xem `../docs/api-contract.md`.
 *
 * ## Quy ước chung
 *
 * - **Mọi mốc thời gian là epoch GIÂY**, không phải mili giây. Giao diện phải
 *   nhân 1000 trước khi đưa vào `new Date()`. Bản cũ làm vậy ở mọi template.
 * - **Thời lượng cũng tính bằng giây** (`duration`), giao diện tự chia 60.
 * - **Id là ObjectId MongoDB 24 ký tự hex.** Khối trường học dùng `_id`, khối
 *   bài tập và lớp dùng `id` / `assignId` / `classId` — không đồng nhất.
 */

// ── Vỏ bọc phản hồi ──────────────────────────────────────────────────

/**
 * Vỏ bọc chuẩn của phần lớn endpoint.
 *
 * Lấy nguyên hình dạng từ một bản ghi phản hồi thật của backend, nên có vài
 * trường không dùng tới (`elapsed`, `percent`) — vẫn khai để khi nối HTTP thật
 * không bị TypeScript báo thừa trường.
 */
export interface ApiEnvelope<T> {
  success: boolean;

  data: T;

  /** Tổng bản ghi khi phân trang. Endpoint không phân trang trả 0. */
  totalRecords: number;

  /** Thời gian xử lý phía máy chủ, giây. Chỉ để chẩn đoán. */
  elapsed: number;

  /** Giờ máy chủ, epoch GIÂY — dùng để so hạn thay vì giờ máy người dùng. */
  timeServer: number;

  /** Giờ máy chủ đã định dạng sẵn `dd/MM/yyyy HH:mm`. */
  timeResp: string;

  message: string;

  /** Phần trăm tiến độ với tác vụ chạy dài. Thường 0. */
  percent: number;

  /**
   * **1 là thành công**, không phải 0.
   *
   * Dễ nhầm vì `ResponseStatus` của bản cũ lại khai `ok = 0`. Hai thứ khác
   * nhau: enum đó dùng cho một nhóm endpoint khác. Với vỏ bọc này, mã bản cũ
   * kiểm `res?.status === 1`.
   */
  status: number;
}

/** Phản hồi thông báo — bọc bằng khoá riêng, không dùng `data`. */
export interface NotificationResponse {
  notifications: NotificationItem[];
}

// ── Thống kê học tập ─────────────────────────────────────────────────

/**
 * `GET /school-online/report/practice/grades` — trả **object trần**, không bọc.
 *
 * Số liệu tự luyện tích luỹ của học sinh, hiện ở đầu trang chủ.
 */
export interface PracticeReport {
  /** Tổng số câu đã làm. */
  totalQuestion: number;

  totalCorrect: number;

  /** Số câu bỏ qua. */
  totalSkip: number;

  /**
   * Tổng thời gian luyện, **giây**.
   *
   * Bản cũ chia 60 ra phút và chặn trần ở 7 ngày — dữ liệu thật từng có bản
   * ghi lớn bất thường.
   */
  totalTimePractice: number;

  /** Nội dung đang luyện dở, để nút "Học tiếp" trỏ tới. */
  dataPractice: PracticeProgress | null;
}

export interface PracticeProgress {
  problemName: string;

  /** 0–100. */
  percentComplete: number;

  subjectId: string;
  problemId: string;
  stepId: string;
}

// ── Môn học ──────────────────────────────────────────────────────────

/**
 * `GET /subject/{gradeId}` — trả **mảng trần**.
 *
 * Lưu ý `id` là **chuỗi mã môn** (`TOANTHPT`, `VANTHPT`), dù bản cũ khai
 * `number`. Khai sai kiểu ở đó không lộ ra vì mọi chỗ dùng đều là `any`.
 */
export interface Subject {
  /** Mã môn dạng chuỗi, ví dụ `TOANTHPT`. */
  id: string;

  name: string;

  /** Khối lớp, `C6`–`C12`. */
  gradeId: string;

  countTest: number;
  countProblem: number;

  /** Thứ tự hiển thị. */
  order: number;

  /** Có quyền vào học hay không. */
  isAccess: boolean;

  /** Tiến độ hoàn thành 0–100. @suyDoan bản cũ khai `any`. */
  totalProgess: number;
}

// ── Bài tập ──────────────────────────────────────────────────────────

/**
 * Trạng thái một bài tập được giao.
 *
 * Tám giá trị, không gộp được: bốn giá trị đầu là tiến trình làm bài, bốn giá
 * trị sau là ràng buộc thời gian. Một bài chưa làm mà hết hạn (`TimeOutDontDo`)
 * khác hẳn một bài chưa làm còn hạn (`ToDo`).
 */
export enum AssignmentStatus {
  /** Chưa làm, còn hạn. */
  ToDo = 0,
  Doing = 1,
  /** Đã nộp, chờ chấm. */
  Submitted = 2,
  /** Đã chấm xong. */
  Done = 3,
  /** Chưa tới giờ mở. */
  NotOpen = 4,
  /** Đã nộp nhưng chưa tới giờ xem kết quả. */
  WaitingResult = 5,
  /** Hết giờ khi đang làm dở. */
  TimeOut = 6,
  /** Hết hạn mà chưa làm. */
  Expired = 7,
}

/** Nhãn tiếng Việt cho từng trạng thái — lấy theo chữ bản cũ đang hiện. */
export const ASSIGNMENT_STATUS_LABEL: Record<AssignmentStatus, string> = {
  [AssignmentStatus.ToDo]: 'Chờ làm bài',
  [AssignmentStatus.Doing]: 'Đang làm',
  [AssignmentStatus.Submitted]: 'Đã gửi bài',
  [AssignmentStatus.Done]: 'Đã làm xong',
  [AssignmentStatus.NotOpen]: 'Chưa mở',
  [AssignmentStatus.WaitingResult]: 'Chưa đến giờ xem kết quả',
  [AssignmentStatus.TimeOut]: 'Hết thời gian',
  [AssignmentStatus.Expired]: 'Quá hạn',
};

export enum AssignmentKind {
  /** Bài tự luyện. */
  Practice = 0,
  /** Bài kiểm tra. */
  Test = 1,
}

/**
 * `GET /school-online/assignment/assign-student-suggest` — bọc `{ data: [] }`.
 *
 * Bài tập sắp tới hạn, giao diện gom nhóm theo `classId`.
 */
export interface Assignment {
  assignId: string;
  classId: string;
  className: string;

  name: string;

  status: AssignmentStatus;
  assignmentType: AssignmentKind;

  /** Epoch **giây**. */
  timeStart: number;
  /** Epoch **giây**. */
  timeEnd: number;

  /** Thời lượng làm bài, **giây**. */
  duration: number;

  /** Số chốt kiểm tra trong bài. */
  countCheckPoint: number;

  teacherNameAssign: string;
  teacherAvatar: string;

  /** Tỉ lệ đã làm 0–100. */
  rateDoing: number;

  /** Ảnh bìa. Rỗng thì giao diện tự dùng icon theo môn. */
  image: string;

  /**
   * Mã môn. Backend trả **mảng** dù mỗi bài chỉ thuộc một môn; bản cũ luôn lấy
   * phần tử đầu. Xem mục đề nghị trong `../docs/api-contract.md`.
   */
  subjectCode: string[];

  /** Nhãn loại bài đã dựng sẵn phía máy chủ. @suyDoan chỉ thấy trong template. */
  typeName: string;
}

// ── Nhiệm vụ ─────────────────────────────────────────────────────────

export enum MissionStatus {
  ToDo = 0,
  Doing = 1,
  Done = 2,
  Expired = 3,
}

export const MISSION_STATUS_LABEL: Record<MissionStatus, string> = {
  [MissionStatus.ToDo]: 'Chưa làm',
  [MissionStatus.Doing]: 'Đang làm',
  [MissionStatus.Done]: 'Đã hoàn thành',
  [MissionStatus.Expired]: 'Hết hạn',
};

/**
 * `GET /school-online/mission/list-mission-suggest` — trả **mảng trần**.
 *
 * Toàn bộ hình dạng này là **@suyDoan**: bản cũ không có interface nào cho
 * nhiệm vụ, các trường dưới đây đọc ngược từ template.
 *
 * Lưu ý giao diện phải tự tính lại trạng thái: nếu `endTime` đã qua giờ máy
 * chủ mà `statusMission` vẫn là `Doing`, phải hiện thành `Expired`. Backend
 * không tự cập nhật trạng thái theo thời gian.
 */
export interface Mission {
  _id: string;
  title: string;

  /** Tên lớp kèm môn, ví dụ `12D5 - Toán`. */
  classSubjectName: string;

  statusMission: MissionStatus;

  /** Epoch **giây**. */
  endTime: number;
}

// ── Bài giảng điện tử ────────────────────────────────────────────────

/**
 * `GET {ETS}Student/list-course-by-time` — bọc `{ data: [] }`.
 *
 * Toàn bộ hình dạng là **@suyDoan**, đọc ngược từ template bản cũ.
 */
export interface CourseProgress {
  _id: string;
  name: string;
  classSubjectName: string;

  /** 0–100. */
  progress: number;

  /** Epoch **giây**. */
  timeEnd: number;
}

// ── Thông báo ────────────────────────────────────────────────────────

/**
 * `GET /notification/messages` — bọc trong khoá `notifications`.
 *
 * Bản cũ có lớp `Notify` nhưng **thiếu ba trường** mà template vẫn dùng
 * (`id`, `title`, `time`). Khai đủ ở đây.
 */
export interface NotificationItem {
  id: string;
  title: string;
  content: string;

  /** Epoch **giây**. */
  time: number;

  isRead: boolean;

  /** Đường dẫn mở khi bấm. Rỗng thì thông báo chỉ để đọc. */
  link?: string;

  /** Mã loại, ví dụ `Assign_Class_Student`. Dùng để chọn icon. */
  typeNotification?: string;
}

/**
 * Chuỗi ngày học — bảy ngày gần nhất.
 *
 * Backend CHƯA có endpoint này; xem `docs/api-contract.md` mục đề nghị. Kiểu
 * khai trước để component và mock cùng nói một ngôn ngữ, đổi sang HTTP thật
 * thì chỉ thay thân service.
 *
 * `days` luôn đúng bảy phần tử, cũ nhất trước. Để máy chủ quyết định ngày nào
 * là "hôm nay" thay vì suy từ đồng hồ máy khách: học sinh đổi múi giờ hoặc
 * chỉnh giờ máy thì chuỗi phải giữ nguyên.
 */
export interface StreakDayItem {
  /** Ngày dạng `YYYY-MM-DD`, theo giờ máy chủ. */
  date: string;

  /** Hôm đó có hoạt động học không. */
  isDone: boolean;
}

export interface StreakReport {
  /** Số ngày liên tiếp tính tới hôm nay. `0` nghĩa là chuỗi đã đứt. */
  currentStreak: number;

  /** Chuỗi dài nhất từng đạt — để sau này hiện "kỷ lục". */
  longestStreak: number;

  /** Đúng bảy phần tử, cũ nhất trước. */
  days: StreakDayItem[];
}

/**
 * Bài kiểm tra "thịnh hành" trên trang chủ.
 *
 * Backend CHƯA có endpoint này; xem `docs/api-contract.md` mục 4c.
 *
 * `duration` tính bằng **giây** như mọi trường thời lượng khác của hệ thống
 * (`PracticeReport.totalTimePractice` cũng vậy). Giao diện tự đổi sang phút —
 * để backend trả phút thì một ngày nào đó có bài 90 giây sẽ hiện "1 phút".
 */
export interface TrendingTestItem {
  id: string;
  title: string;

  /** Thời lượng làm bài, **giây**. */
  duration: number;

  /** Ảnh bìa. Chuỗi rỗng nghĩa là chưa có ảnh, giao diện hiện nền gradient. */
  thumbnail: string;

  /** Tên môn hiển thị, ví dụ `Toán`. Dùng cho bộ lọc. */
  subjectName: string;

  /** Số lượt làm — cơ sở xếp hạng "thịnh hành". */
  attemptCount: number;
}

// ── Báo cáo giáo viên bộ môn ─────────────────────────────────────────────
//
// Hợp đồng lấy nguyên văn từ `api-samples/` của thiết kế Claude Design
// "Báo cáo giáo viên bộ môn" (2026-09-26). Bốn endpoint, xem
// `docs/api-contract.md` mục 6.
//
// Quy ước chung của nhóm endpoint này:
// - điểm thang 10, `number`, **`null` khi chưa có bài chấm** — không phải 0
// - phần trăm là số nguyên 0–100
// - thời gian ISO 8601 kèm `+07:00`

export type ReportTaskType = 'KIEM_TRA' | 'TU_LUYEN' | 'ON_TAP';

/** Backend tự xếp loại theo `ReportThresholds.rating`, giao diện chỉ hiển thị. */
export type StudentRating = 'TOT' | 'DAT' | 'CAN_CHU_Y' | 'CHUA_LAM_BAI';

/** `completion_asc` = yếu lên đầu. */
export type StudentSort = 'completion_asc' | 'name_asc';

export interface ReportClassRef {
  id: string;
  name: string;
  grade: number;
  studentCount: number;
}

export interface ReportPeriod {
  id: string;
  label: string;
  type: 'month' | 'semester' | 'year';
  weeks: number;
  from: string;
  to: string;
  /** Kỳ mở sẵn khi vào màn. Đúng một kỳ có cờ này. */
  default?: boolean;
}

/**
 * Ngưỡng tô màu và xếp loại — backend trả, giao diện KHÔNG tự đặt.
 *
 * Để giao diện viết cứng `>= 8` thì trường nào đổi thang (hay đổi quy chế) là
 * phải sửa mã và phát hành lại.
 */
export interface ReportThresholds {
  score: { good: number; pass: number };
  completion: { good: number; ok: number; warn: number };
  rating: {
    good: { completionPct: number; score: number };
    pass: { completionPct: number };
  };
  /** Số nhiệm vụ điểm thấp nhất hiện ở thẻ KPI. */
  lowScoreTaskCount: number;
  /** Số học sinh cần hỗ trợ hiện ở thẻ KPI. */
  needSupportStudentCount: number;
}

/** `GET /teacher/report/context` — gọi một lần khi mở màn. */
export interface TeacherReportContext {
  teacher: { id: string; name: string; avatarUrl: string | null };
  subject: {
    id: string;
    code: string;
    name: string;
    gradingScale: number;
    decimalSeparator: string;
  };
  schoolYear: { id: string; label: string };
  classes: ReportClassRef[];
  periods: ReportPeriod[];
  thresholds: ReportThresholds;
}

export interface ReportClassRank {
  id: string;
  name: string;
  completionPct: number;
}

export interface ClassReportSummary {
  classId: string;
  name: string;
  grade: number;
  studentCount: number;
  taskCount: number;
  expectedSubmissions: number;
  submissionCount: number;
  completionPct: number;
  onTimePct: number;
  avgScore: number | null;
  gradedSubmissionCount: number;
  idleStudentCount: number;
  selfStudyMinutes: number;
}

export interface GradeReportSummary {
  grade: number;
  label: string;
  classCount: number;
  studentCount: number;
  completionPct: number;
  avgScore: number | null;
  idleStudentCount: number;
}

/** `GET /teacher/report/classes?subjectId&periodId` — khi mở màn và khi đổi kỳ. */
export interface TeacherReportClasses {
  meta: { subjectId: string; periodId: string; from: string; to: string; generatedAt: string };
  totals: {
    classCount: number;
    studentCount: number;
    taskCount: number;
    expectedSubmissions: number;
    submissionCount: number;
    completionPct: number;
    avgScore: number | null;
    idleStudentCount: number;
    bestClass: ReportClassRank;
    worstClass: ReportClassRank;
  };
  classes: ClassReportSummary[];
  grades: GradeReportSummary[];
}

/** Một cột phổ điểm, bước 0,5. Cột cuối (9,5–10) tính cả điểm 10. */
export interface ScoreBin {
  from: number;
  to: number;
  studentCount: number;
}

export interface ClassTaskReport {
  taskId: string;
  /** Mã ngắn hiện trên trục biểu đồ, ví dụ `NV3`. */
  code: string;
  title: string;
  topicId: string;
  type: ReportTaskType;
  typeLabel: string;
  questionCount: number;
  assignedAt: string;
  dueAt: string;
  submissionCount: number;
  lateSubmissionCount: number;
  completionPct: number;
  avgScore: number | null;
  highScore: number | null;
  lowScore: number | null;
  under5Count: number;
  /** Đúng 20 phần tử. */
  scoreBins: ScoreBin[];
}

/** `GET /teacher/report/class/{classId}/tasks?subjectId&periodId` — khi chọn một lớp. */
export interface ClassTasksReport {
  meta: {
    classId: string;
    className: string;
    studentCount: number;
    subjectId: string;
    periodId: string;
    from: string;
    to: string;
  };
  summary: {
    taskCount: number;
    completionPct: number;
    avgScore: number | null;
    idleStudentCount: number;
    /** Đã sắp điểm TB tăng dần, dài đúng `thresholds.lowScoreTaskCount`. */
    lowestScoringTaskIds: string[];
  };
  tasks: ClassTaskReport[];
}

export interface StudentReportRow {
  studentId: string;
  name: string;
  avatarUrl: string | null;
  completedTaskCount: number;
  taskCount: number;
  completionPct: number;
  onTimeCount: number;
  avgScore: number | null;
  gradedCount: number;
  selfStudyTaskCount: number;
  selfStudyMinutes: number;
  rating: StudentRating;
}

/**
 * `GET /teacher/report/class/{classId}/students?subjectId&periodId&sort&weakOnly&page&pageSize`
 *
 * Sắp xếp và lọc làm ở BACKEND vì danh sách phân trang: lọc ở giao diện thì
 * chỉ lọc được trang đang có.
 */
export interface ClassStudentsReport {
  meta: {
    classId: string;
    className: string;
    subjectId: string;
    periodId: string;
    taskCount: number;
    sort: StudentSort;
    weakOnly: boolean;
    page: number;
    pageSize: number;
    total: number;
  };
  students: StudentReportRow[];
  ratingLabels: Record<StudentRating, string>;
}

// ── Tự học › Kiểm tra ────────────────────────────────────────────────
//
// Nguồn: swagger `docs-ol-web/swagger/onluyen.json`, nhóm `/api/tests/*` và
// `/api/test/subject`. Chi tiết endpoint ở `../docs/api-contract.md` mục 7.
//
// Vỏ bọc KHÔNG thống nhất: `/api/tests/config` bọc `ApiEnvelope`, còn lại trả
// trần. Service bóc cả hai — component không thấy vỏ.

/** `enumTestLogStatus` — trạng thái bài làm của học sinh với một đề. */
export enum TestStatus {
  Todo = 0,
  Doing = 1,
  Finish = 2,
  BackStart = 3,
  CheckPoint = 4,
  NotYetStart = 5,
  RetryCheckPoint = 6,
  CheckpointAi = 7,
}

/** `GET /api/test/subject/{gradeId}` — môn có đề kiểm tra, kèm số đề. */
export interface TestSubject {
  /** Mã môn, ví dụ `TOANTHPT`. */
  id: string;
  name: string;
  gradeId: string;
  /** Số đề kiểm tra của môn. */
  count: number;
  order: number;
  isAccess: boolean;
}

/** `GET /api/common/province` */
export interface Province {
  cityId: number;
  cityName: string;
}

/**
 * Nhóm đề — giữa kì 1, cuối kì 1…
 *
 * @suyDoan Không có trong `EnumGroupTest`; đoán là hashtag. Đề nghị backend
 * trả danh sách này (mục 7 `api-contract.md`).
 */
export interface TestGroup {
  code: string;
  name: string;
}

/** Một đề trong danh sách — `respItemTestNew`. */
export interface TestItem {
  testId: string;
  title: string;
  subjectId: string;
  /** Thời lượng cấu hình, **PHÚT** (khác quy ước giây của phần còn lại). */
  duration: number;
  status: TestStatus;
  /** Mã tỉnh và nhóm đề nằm trong đây. @suyDoan */
  hashtags: string[];
  isAccess: boolean;
}

/** Truy vấn danh sách đề. `q` và `status` là tham số ĐỀ NGHỊ, backend chưa có. */
export interface TestListQuery {
  subjectId: string;
  province: string;
  group: string;
  status: TestStatus | null;
  q: string;
  pageIndex: number;
  pageSize: number;
}

/** Một trang danh sách đề — đã bóc từ `ApiEnvelope<TestItem[]>`. */
export interface TestPage {
  items: TestItem[];
  total: number;
}

/**
 * Đề đang làm dở, cho thẻ ở hero.
 *
 * @suyDoan Endpoint ĐỀ NGHỊ `GET /api/tests/doing` — gộp `TestItem` với số câu
 * từ `RespInfoTest`.
 */
export interface ResumeTest {
  testId: string;
  title: string;
  subjectName: string;
  answered: number;
  total: number;
  /** Số phút còn lại. */
  remainingMinutes: number;
}

/** `enumStatusStep` — trạng thái một câu trong lưới số câu. */
export enum StepStatus {
  Todo = 0,
  Doing = 1,
  ReviewLater = 2,
  DoingAndReviewLater = 4,
  Done = 5,
  Skip = 7,
}

/** `GET /api/tests/start/{testId}` — `RespInfoTest`, phần giao diện dùng. */
export interface TestInfo {
  testId: string;
  title: string;
  /** Thời lượng cấu hình, **PHÚT**. */
  duration: number;
  countQuestion: number;
  /** Mốc bắt đầu, epoch GIÂY. @suyDoan đơn vị */
  startTime: number;
  /** Câu đang làm dở — vào lại thì mở câu này. */
  currentIdQuestion: string;
}

/** `GET /api/tests/questions/{testId}` — `ItemSidebarQuestion`. */
export interface SidebarQuestion {
  index: number;
  stepId: string;
  status: StepStatus;
}

/** `EnumTypeAnswer` — lượt này chỉ hỗ trợ `SingleChoice`. */
export enum AnswerType {
  SingleChoice = 0,
  TrueFalse = 1,
  Essay = 3,
}

export interface QuestionOption {
  id: string;
  /** HTML. */
  content: string;
}

/** `GET /api/tests/questions/detail/{testId}/{stepId}` — `DetailQuestionTest`. */
export interface QuestionDetail {
  stepId: string;
  /** Câu cuối khi `stepNextId === stepId`. */
  stepNextId: string;
  /** Tính từ 0. */
  stepIndex: number;
  totalStep: number;
  /** Mã câu hiển thị, ví dụ `13531556`. */
  numberQuestion: number;
  /** HTML đề bài. */
  question: string;
  typeAnswer: AnswerType;
  options: QuestionOption[];
  userOptionId: string[];
  /** Epoch GIÂY. Đồng hồ = `endTimeByTest − serverTime`. */
  startTimeByTest: number;
  endTimeByTest: number;
  serverTime: number;
}

/** `POST /api/tests/sendanswer` */
export interface AnswerBody {
  stepId: string;
  dataOptionId: string[];
  isSkip: boolean;
}

/** `resp_update_answer_test` — `status`: 1 OK · -1 bỏ qua · -2 không thấy câu. */
export interface AnswerResult {
  status: number;
  stepid: string;
}

/** `GET /api/tests/reviewlater/{stepId}` — `status`: 1 đã bỏ đánh dấu · 2 đã đánh dấu. */
export interface FlagResult {
  status: number;
  stepId: string;
}

/** `GET /api/tests/pause/{testId}` — số liệu cho hộp xác nhận nộp. */
export interface TestSummary {
  attempted: number;
  unAttempted: number;
  totalQuestion: number;
}

/** `POST /api/question/report` — `error`: 0 nội dung · 1 đáp án · 2 hình ảnh · 3 học liệu. */
export interface ReportQuestionBody {
  numberQuestion: number;
  stepId: string;
  contentReport: string;
  error: 0 | 1 | 2 | 3;
}

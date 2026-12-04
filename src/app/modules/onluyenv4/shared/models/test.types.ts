/** Trạng thái bài làm của học sinh với một đề (8 giá trị, giao diện gộp về 3). */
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

export interface Province {
  cityId: number;
  cityName: string;
}

/** Nhóm đề — giữa kì 1, cuối kì 1… */
export interface TestGroup {
  code: string;
  name: string;
}

/** Một đề trong danh sách. */
export interface TestItem {
  testId: string;
  title: string;
  subjectId: string;
  /** Thời lượng, **PHÚT**. */
  duration: number;
  status: TestStatus;
  /** `tinh:<cityId>` · `nhom:<code>` — để lọc. */
  hashtags: string[];
  isAccess: boolean;
}

/** Truy vấn danh sách đề. */
export interface TestListQuery {
  subjectId: string;
  province: string;
  group: string;
  status: TestStatus | null;
  q: string;
  pageIndex: number;
  pageSize: number;
}

/** Một trang danh sách đề. */
export interface TestPage {
  items: TestItem[];
  total: number;
}

/** Đề đang làm dở — thẻ ở hero. */
export interface ResumeTest {
  testId: string;
  title: string;
  subjectName: string;
  answered: number;
  total: number;
  /** Số phút còn lại. */
  remainingMinutes: number;
}

/** Trạng thái một câu trong lưới số câu. */
export enum StepStatus {
  Todo = 0,
  Doing = 1,
  ReviewLater = 2,
  DoingAndReviewLater = 4,
}

/** Phiên làm một đề. */
export interface TestInfo {
  testId: string;
  title: string;
  /** Môn của đề — hiện ở header thi ("Toán | Ngày thi: …"). */
  subjectName: string;
  /** Ngày thi, dạng dd/MM/yyyy — từ mốc bắt đầu phiên. */
  examDate: string;
  /** Thời lượng, **PHÚT**. */
  duration: number;
  countQuestion: number;
  /** Mốc bắt đầu, epoch GIÂY. */
  startTime: number;
  /** Câu đang làm dở — vào lại thì mở câu này. */
  currentIdQuestion: string;
}

/** Một ô trong lưới số câu. */
export interface SidebarQuestion {
  index: number;
  stepId: string;
  status: StepStatus;
  /** Phần thi chứa câu — footer liệt kê 1 hàng nhóm ô theo phần. */
  sectionId: string;
  sectionName: string;
}

/** Dạng câu — `SingleChoice` trắc nghiệm 1 đáp án, `TrueFalse` Đúng/Sai từng ý. */
export enum AnswerType {
  SingleChoice = 0,
  TrueFalse = 1,
  Essay = 3,
}

/**
 * Một phần thi — đề mẫu có 2 phần (Phần 1 trắc nghiệm, Phần 2 Đúng/Sai).
 * `weight`: trọng số thang 10 của phần (user chốt 2026-12-04: Phần 1 = 6,
 * Phần 2 = 4, tổng 10); không có → fallback tỉ lệ điểm thô (xem section-score).
 */
export interface TestSection {
  id: string;
  name: string;
  weight?: number;
}

/** Một ý trong câu Đúng/Sai. */
export interface TrueFalseStatement {
  id: string;
  /** HTML nội dung ý. */
  content: string;
  /** Đáp án đúng — chỉ có ở màn kết quả (withKey), không lộ khi làm bài. */
  correct?: boolean;
  /** Lựa chọn của học sinh — null = chưa trả lời ý này. */
  userAnswer: boolean | null;
}

export interface QuestionOption {
  id: string;
  /** HTML. */
  content: string;
}

/** Một câu hỏi đang làm. */
export interface QuestionDetail {
  stepId: string;
  /** Câu cuối khi `stepNextId === stepId`. */
  stepNextId: string;
  /** Tính từ 0. */
  stepIndex: number;
  totalStep: number;
  /** Mã câu hiển thị. */
  numberQuestion: number;
  /** Phần thi chứa câu này. */
  sectionId: string;
  sectionName: string;
  /** HTML đề bài. */
  question: string;
  typeAnswer: AnswerType;
  options: QuestionOption[];
  userOptionId: string[];
  /** Số điểm của câu — ảnh mẫu: mỗi câu 2 điểm. */
  points: number;
  /** Điểm đạt được của câu — chỉ có ở snapshot kết quả. MCQ: đúng = đủ điểm,
      sai = 0; Đúng/Sai: mỗi ý đúng = points / số ý. */
  earnedPoints?: number;
  /** Đáp án đúng — chỉ có ở màn kết quả, không lộ khi làm bài. */
  correctOptionId?: string;
  /** Lời giải — chỉ có ở màn kết quả. */
  explanation?: string;
  /** Các ý — chỉ khi typeAnswer là TrueFalse. */
  statements?: TrueFalseStatement[];
  /** Epoch GIÂY. Đồng hồ = `endTimeByTest − serverTime`. */
  startTimeByTest: number;
  endTimeByTest: number;
  serverTime: number;
}

/** Số liệu cho hộp xác nhận nộp. */
export interface TestSummary {
  attempted: number;
  unAttempted: number;
  totalQuestion: number;
}

/** Kết quả một lần nộp — snapshot trong `TestSessionStore`, tải lại trang là mất. */
export interface TestResult {
  testId: string;
  title: string;
  subjectName: string;
  /** Ngày thi, dạng dd/MM/yyyy. */
  examDate: string;
  questions: QuestionDetail[];
  /** Các phần thi của đề. */
  sections: TestSection[];
  /** Mốc bắt đầu / nộp bài, epoch GIÂY — tính thời gian làm bài. */
  startedAt: number;
  submittedAt: number;
  /** Số câu đúng / tổng số câu. */
  correct: number;
  total: number;
  /** stepId các câu đã đánh dấu lúc làm bài — footer chi tiết tô "đã lưu". */
  flaggedStepIds: string[];
  /** Điểm đạt được / tổng điểm. */
  earnedPoints: number;
  totalPoints: number;
}

/** Trạng thái một câu ở màn kết quả — cho vòng tròn số câu dưới footer. */
export type ReviewCellStatus = 'correct' | 'wrong' | 'unanswered';

/** Một ô vòng tròn số câu ở màn kết quả. */
export interface ReviewCell {
  stepId: string;
  status: ReviewCellStatus;
  /** Phần thi chứa câu — footer liệt kê 1 hàng nhóm ô theo phần. */
  sectionId: string;
  sectionName: string;
  /** Câu đã đánh dấu lúc làm bài ("đã lưu", user chốt Q1 2026-11-20). */
  saved: boolean;
}

/** Báo lỗi một câu — `error`: 0 nội dung · 1 đáp án · 2 hình ảnh · 3 học liệu. */
export interface ReportQuestionBody {
  numberQuestion: number;
  stepId: string;
  contentReport: string;
  error: 0 | 1 | 2 | 3;
}

/** Kiểu xem danh sách đề. */
export type TestViewMode = 'grid' | 'table';

/** Bộ lọc của màn danh sách, trừ môn học (môn nằm trên đường dẫn). */
export interface TestFilterValues {
  province: string;
  group: string;
  status: TestStatus | null;
  q: string;
  page: number;
  pageSize: number;
  view: TestViewMode;
}

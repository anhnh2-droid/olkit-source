/** Trạng thái bài tập được giao. */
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

/** Loại bài tập. */
export enum AssignmentKind {
  Practice = 0,
  Test = 1,
}

/** Một bài tập giáo viên giao — hero đếm số bài chưa xong. */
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
  /** Thời lượng, **giây**. */
  duration: number;
  countCheckPoint: number;
  teacherNameAssign: string;
  teacherAvatar: string;
  /** Tỉ lệ đã làm 0–100. */
  rateDoing: number;
  image: string;
  subjectCode: string[];
  typeName: string;
}

/** Một bài kiểm tra thịnh hành. */
export interface TrendingTestItem {
  id: string;
  title: string;
  /** Thời lượng, **giây** — trang đổi sang phút. */
  duration: number;
  /** Rỗng = chưa có ảnh, thẻ hiện nền gradient. */
  thumbnail: string;
  subjectName: string;
  attemptCount: number;
}

/** Một môn có đề, kèm số đề — cột "MÔN HỌC" của nhóm Tự học. */
export interface TestSubject {
  /** Mã môn, ví dụ `TOANTHPT`. */
  id: string;
  name: string;
  gradeId: string;
  count: number;
  order: number;
  isAccess: boolean;
}

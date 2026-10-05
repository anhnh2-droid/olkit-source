/** Vai người dùng của onluyenv4. Thêm vai (ví dụ `manager`) thì thêm ở đây trước. */
export type UserRole = 'student' | 'teacher' | 'parent';

export const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Học sinh',
  teacher: 'Giáo viên',
  parent: 'Phụ huynh',
};

/** Mọi vai — dùng cho route ai cũng vào được. */
export const ALL_ROLES: readonly UserRole[] = ['student', 'teacher', 'parent'];

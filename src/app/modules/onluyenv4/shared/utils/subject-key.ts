import { SUBJECT_ICON_PREFIX, type SubjectIconKey } from '../models/subject.icons';

/** Tên icon đã đăng ký của một môn. */
export function subjectIcon(key: SubjectIconKey): string {
  return SUBJECT_ICON_PREFIX + key;
}

/**
 * Mã môn của API → khoá hình môn học.
 *
 * Tên biến cố ý KHÔNG chứa chữ "icon": `check:icons` coi mọi bảng
 * `*icon*: Record<…>` là bảng tên icon và sẽ báo `'math'` là icon ma — nó không
 * biết icon môn được đăng ký riêng (xem `subject.icons.ts`).
 */
const SUBJECT_KEY_BY_ID: Record<string, SubjectIconKey> = {
  TOANTHPT: 'math',
  VANTHPT: 'literature',
  ANHTHPT: 'english',
  LYTHPT: 'physics',
  HOATHPT: 'chemistry',
  SINHTHPT: 'biology',
  SUTHPT: 'history',
  DIATHPT: 'geography',
  KTPLTHPT: 'civics',
  QPANTHPT: 'defense',
  CNTHPT: 'technology',
  TINTHPT: 'informatics',
};

/** Tên icon đã đăng ký của môn; môn lạ về icon sách chung. */
export function subjectIconName(subjectId: string): string {
  const key = SUBJECT_KEY_BY_ID[subjectId];
  return key ? subjectIcon(key) : 'solar:notebook-bold-duotone';
}

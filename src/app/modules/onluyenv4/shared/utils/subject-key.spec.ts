import { describe, expect, it } from 'vitest';
import { SUBJECT_ICONS } from '../models/subject.icons';
import { subjectIcon, subjectIconName } from './subject-key';

/**
 * Mã môn → tên icon môn đã đăng ký.
 *
 * Tên trả ra phải là khoá có thật trong `SUBJECT_ICONS` — lệch một ký tự là
 * `ol-icon` vẽ ô trống mà không báo lỗi.
 */
describe('subject-key', () => {
  it('đối chứng dương: Toán ra icon môn Toán đã đăng ký', () => {
    const name = subjectIconName('TOANTHPT');
    expect(name).toBe(subjectIcon('math'));
    expect(SUBJECT_ICONS[name]).toBeTruthy();
  });

  it('cả 12 môn THPT đều trỏ tới icon có thật', () => {
    const ids = [
      'TOANTHPT',
      'VANTHPT',
      'ANHTHPT',
      'LYTHPT',
      'HOATHPT',
      'SINHTHPT',
      'SUTHPT',
      'DIATHPT',
      'KTPLTHPT',
      'QPANTHPT',
      'CNTHPT',
      'TINTHPT',
    ];
    for (const id of ids) {
      expect(SUBJECT_ICONS[subjectIconName(id)], id).toBeTruthy();
    }
  });

  it('môn lạ về icon sách chung, không trả tên icon ma', () => {
    expect(subjectIconName('KHONG_CO')).toBe('solar:notebook-bold-duotone');
  });
});

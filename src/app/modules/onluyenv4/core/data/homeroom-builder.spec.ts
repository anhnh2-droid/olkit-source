import { describe, expect, it } from 'vitest';
import { completionTiles } from '../../shared/utils/homeroom-stats';
import { assignmentsInRange } from '../../shared/utils/homeroom-stats';
import { thisMonth } from '../../shared/utils/homeroom-query';
import {
  HOMEROOM_CLASSES,
  HOMEROOM_SUBJECTS,
  findHomeroomStudent,
  homeroomAssignments,
  homeroomStudents,
  homeroomSubmissions,
} from './homeroom-builder';

/**
 * Bộ sinh dữ liệu mẫu Lớp chủ nhiệm.
 *
 * Khoá: đúng sĩ số theo JSON, tài khoản / mã phụ huynh đúng dạng thiết kế,
 * trạng thái bài nộp NHẤT QUÁN với hạn nộp, ổn định khi gọi lại, và đủ mọi
 * trạng thái để mọi nhánh hiển thị đều có người thấy.
 */
describe('homeroom-builder', () => {
  const TODAY = new Date(2026, 9, 2, 10, 0); // 02/10/2026
  const TODAY_KEY = '2026-10-02';

  it('đối chứng dương: 2 lớp, 6A1 có 37 học sinh, 12-CP có 12', () => {
    expect(HOMEROOM_CLASSES.map((c) => c.id)).toEqual(['6A1', '12-CP']);
    expect(homeroomStudents('6A1').length).toBe(37);
    expect(homeroomStudents('12-CP').length).toBe(12);
    expect(homeroomStudents('KHONG_CO')).toEqual([]);
  });

  it('tài khoản bỏ dấu + hậu tố lớp, mã phụ huynh tăng dần như thiết kế', () => {
    const [an, bich] = homeroomStudents('6A1');
    expect(an.account).toBe('nguyenvanan.6a1@onluyen.vn');
    expect(an.initials).toBe('VA');
    expect(an.parentCode).toBe('HVANB');
    expect(bich.parentCode).toBe('HVANC');
    expect(homeroomStudents('6A1')[4].account).toBe('dangminhgiang.6a1@onluyen.vn');
  });

  it('tìm được học sinh theo id ở mọi lớp', () => {
    const last = homeroomStudents('12-CP').at(-1)!;
    expect(findHomeroomStudent(last.id)?.name).toBe(last.name);
    expect(findHomeroomStudent('khong-co')).toBeUndefined();
  });

  it('bài giao không ở tương lai, hạn nộp đúng 6 ngày sau ngày giao', () => {
    const assignments = homeroomAssignments(TODAY);
    expect(assignments.length).toBeGreaterThan(200);
    for (const a of assignments) {
      expect(a.assignedAt <= TODAY_KEY).toBe(true);
      const gap =
        (new Date(`${a.dueAt}T00:00:00`).getTime() -
          new Date(`${a.assignedAt}T00:00:00`).getTime()) /
        86_400_000;
      expect(Math.round(gap)).toBe(6);
    }
    expect(new Set(assignments.map((a) => a.subjectId))).toEqual(
      new Set(HOMEROOM_SUBJECTS.map((s) => s.id)),
    );
  });

  it('trạng thái khớp hạn nộp: quá hạn chỉ khi đã qua hạn, còn hạn chỉ khi chưa tới', () => {
    const due = new Map(homeroomAssignments(TODAY).map((a) => [a.id, a.dueAt]));
    for (const s of homeroomSubmissions('6A1', TODAY)) {
      const dueAt = due.get(s.assignmentId)!;
      if (s.status === 'overdue') expect(dueAt < TODAY_KEY).toBe(true);
      if (s.status === 'pending') expect(dueAt >= TODAY_KEY).toBe(true);
      if (s.status === 'late') expect(dueAt < TODAY_KEY).toBe(true);
      // Có điểm khi và chỉ khi đã nộp
      expect(s.score === null).toBe(s.status === 'pending' || s.status === 'overdue');
    }
  });

  it('đủ cả bốn trạng thái, điểm trong thang 5–10', () => {
    const subs = homeroomSubmissions('6A1', TODAY);
    expect(new Set(subs.map((s) => s.status))).toEqual(
      new Set(['submitted', 'late', 'pending', 'overdue']),
    );
    for (const s of subs) {
      if (s.score !== null) {
        expect(s.score).toBeGreaterThanOrEqual(5);
        expect(s.score).toBeLessThanOrEqual(10);
      }
    }
  });

  it('mỗi học sinh × mỗi bài đúng một bản ghi', () => {
    const subs = homeroomSubmissions('6A1', TODAY);
    expect(subs.length).toBe(37 * homeroomAssignments(TODAY).length);
    expect(new Set(subs.map((s) => `${s.studentId}|${s.assignmentId}`)).size).toBe(subs.length);
  });

  it('ổn định: gọi lại ra cùng dữ liệu', () => {
    const a = homeroomSubmissions('12-CP', TODAY).map((s) => s.status + s.score);
    const b = homeroomSubmissions('12-CP', new Date(2026, 9, 2, 22, 0)).map(
      (s) => s.status + s.score,
    );
    expect(b).toEqual(a);
  });

  it('tháng này của 6A1 phủ đủ bốn dải hoàn thành', () => {
    const assignments = assignmentsInRange(
      homeroomAssignments(TODAY),
      thisMonth(new Date(2026, 8, 15)),
    );
    const bands = new Set(
      completionTiles(homeroomStudents('6A1'), assignments, homeroomSubmissions('6A1', TODAY)).map(
        (t) => t.band,
      ),
    );
    expect(bands).toEqual(new Set(['excellent', 'good', 'improve', 'weak']));
  });

  it('lần đăng nhập gần nhất: có em chưa đăng nhập, còn lại trong 14 ngày, tải lại ra cùng số', () => {
    const all = [...homeroomStudents('6A1'), ...homeroomStudents('12-CP')];
    const logins = all.map((s) => s.lastLoginMinutesAgo);

    expect(logins.some((m) => m === null)).toBe(true);
    expect(logins.some((m) => m !== null && m < 60)).toBe(true);
    expect(logins.some((m) => m !== null && m >= 60 && m < 24 * 60)).toBe(true);
    expect(logins.some((m) => m !== null && m >= 24 * 60)).toBe(true);
    for (const m of logins) {
      if (m !== null) {
        expect(m).toBeGreaterThanOrEqual(0);
        expect(m).toBeLessThanOrEqual(14 * 24 * 60);
      }
    }
    expect(homeroomStudents('6A1').map((s) => s.lastLoginMinutesAgo)).toEqual(logins.slice(0, 37));
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import type { AssignmentDetailRow } from '../../../../../shared/models/assignment-report.types';
import { DetailStudentTable } from './detail-student-table';

function row(i: number, status: AssignmentDetailRow['status']): AssignmentDetailRow {
  const done = status !== 'not-submitted';
  return {
    student: {
      id: `s${i}`,
      name: i === 0 ? 'Mark Lee' : `Học Sinh ${i}`,
      account: `hs${i}@onluyen.vn`,
      classId: '10A1',
    },
    status,
    retakes: done ? 0 : null,
    score: status === 'done' ? 7.5 : null,
    answered: done ? 20 : null,
    correctPct: status === 'done' ? 75 : null,
  } as AssignmentDetailRow;
}

function mount(rows: AssignmentDetailRow[], questionCount: number | null = 20) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] }); // ol-dropdown-item cần router
  const fixture = TestBed.createComponent(DetailStudentTable);
  fixture.componentRef.setInput('rows', rows);
  fixture.componentRef.setInput('questionCount', questionCount);
  fixture.detectChanges();
  return { fixture, cmp: fixture.componentInstance };
}

const ROWS = [
  ...Array.from({ length: 12 }, (_, i) => row(i, 'done')),
  ...Array.from({ length: 3 }, (_, i) => row(20 + i, 'not-submitted')),
];

describe('DetailStudentTable', () => {
  it('chia trang 10 em; chưa nộp hiện "—", không ghi 0', () => {
    const { cmp } = mount(ROWS);
    cmp.byDb.set(true); // giữ thứ tự gốc: 12 em đã làm rồi 3 em chưa làm
    expect(cmp.view()).toHaveLength(10);
    expect(cmp.info()).toBe('Hiển thị 1–10 trên 15 học sinh');
    expect(cmp.view().find((v) => v.row.student.name === 'Mark Lee')?.initials).toBe('ML');
    cmp.page.set(2);
    const missing = cmp.view().find((v) => v.row.status === 'not-submitted');
    expect(missing).toMatchObject({ score: '—', answered: '—', total: '—', retakes: '—' });
  });

  it('lọc trạng thái phát filterChange và về trang 1; không có Chờ chấm thì không có lựa chọn đó', () => {
    const { cmp } = mount(ROWS);
    const emitted: string[] = [];
    cmp.filterChange.subscribe((f) => emitted.push(f));
    cmp.page.set(2);
    cmp.onFilter('not-submitted');
    expect(emitted).toEqual(['not-submitted']);
    expect(cmp.page()).toBe(1);
    expect(cmp.filtered()).toHaveLength(3);
    expect(cmp.filterOptions().map((o) => o.value)).toEqual(['all', 'done', 'not-submitted']);
  });

  it('tìm theo tên không dấu; không khớp thì báo "Không có học sinh"', () => {
    const { cmp } = mount(ROWS);
    cmp.onQuery('mark');
    expect(cmp.filtered().map((r) => r.student.name)).toEqual(['Mark Lee']);
    cmp.onQuery('zzz');
    expect(cmp.info()).toBe('Không có học sinh');
  });

  it('bài nộp tệp: cột Tổng số câu là "—" kể cả em đã nộp', () => {
    const { cmp } = mount(ROWS, null);
    expect(cmp.view()[0].total).toBe('—');
  });

  it('mặc định xếp theo tên gọi; bấm "Sắp xếp DS theo CSDL" thì giữ thứ tự gốc', () => {
    const rows = [row(1, 'done'), row(0, 'done')];
    rows[0].student.name = 'Trần Văn Trung';
    const { cmp } = mount(rows);
    expect(cmp.filtered().map((r) => r.student.name)).toEqual(['Mark Lee', 'Trần Văn Trung']);
    cmp.byDb.set(true);
    expect(cmp.filtered().map((r) => r.student.name)).toEqual(['Trần Văn Trung', 'Mark Lee']);
  });

  it('nút lọc ghi "Xem tất cả", lọc rồi thì ghi trạng thái kèm số em', () => {
    const { cmp } = mount(ROWS);
    expect(cmp.filterLabel()).toBe('Xem tất cả');
    cmp.onFilter('not-submitted');
    expect(cmp.filterLabel()).toBe('Chưa làm (3)');
  });
});

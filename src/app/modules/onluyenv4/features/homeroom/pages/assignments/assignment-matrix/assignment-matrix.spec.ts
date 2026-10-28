import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { OlBadge } from '@edmicro/olkit/badge';
import { beforeEach, describe, expect, it } from 'vitest';
import type {
  HomeroomStudent,
  StudentProgressRow,
  SubjectColumn,
} from '../../../../../shared/models/homeroom.types';
import { AssignmentMatrix } from './assignment-matrix';

/**
 * Bảng học sinh × môn của màn Báo cáo bài tập.
 *
 * Dòng dựng TAY thay vì lấy từ bộ sinh: mỗi ca cần đúng một kiểu ô (đủ bài,
 * thiếu bài, môn chưa giao) và một học sinh có/không quá hạn — bộ sinh không
 * hứa giữ những trường hợp đó qua từng ngày.
 */

function student(n: number, name: string): HomeroomStudent {
  const id = `6A1-${String(n).padStart(2, '0')}`;
  return {
    id,
    classId: '6A1',
    name,
    initials: '',
    account: `${id}@onluyen.vn`,
    lastLoginMinutesAgo: null,
    parentCode: 'HVANB',
    birthday: null,
  };
}

const SUBJECTS: SubjectColumn[] = [
  { id: 'math', label: 'Toán', assigned: 3 },
  { id: 'literature', label: 'Văn', assigned: 2 },
  { id: 'physics', label: 'Lý', assigned: 0 },
];

const ROWS: StudentProgressRow[] = [
  {
    student: student(1, 'Nguyễn Văn An'),
    bySubject: [
      { subjectId: 'math', submitted: 1, assigned: 3 },
      { subjectId: 'literature', submitted: 2, assigned: 2 },
      { subjectId: 'physics', submitted: 0, assigned: 0 },
    ],
    pending: 2,
    overdue: 2,
  },
  {
    student: student(2, 'Vũ Gia Bích'),
    bySubject: [
      { subjectId: 'math', submitted: 3, assigned: 3 },
      { subjectId: 'literature', submitted: 2, assigned: 2 },
      { subjectId: 'physics', submitted: 0, assigned: 0 },
    ],
    pending: 0,
    overdue: 0,
  },
];

const LINK_QUERY = { class: '6A1', from: '2026-09-01', to: '2026-09-30' };

describe('AssignmentMatrix', () => {
  let fixture: ComponentFixture<AssignmentMatrix>;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AssignmentMatrix],
      // Có bấm liên kết thật → cần một route bắt mọi URL, không `provideRouter([])`.
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])],
    });
    fixture = TestBed.createComponent(AssignmentMatrix);
    el = fixture.nativeElement;
    fixture.componentRef.setInput('rows', ROWS);
    fixture.componentRef.setInput('subjects', SUBJECTS);
    fixture.componentRef.setInput('linkQuery', LINK_QUERY);
  });

  const render = () => fixture.detectChanges();
  const bodyRows = () => [...el.querySelectorAll('tbody tr')] as HTMLTableRowElement[];
  const cells = (row: number) => [...bodyRows()[row].querySelectorAll('td')] as HTMLElement[];
  /** Ô của môn thứ `s` trong dòng `row` — sau hai cột STT và Học sinh. */
  const subjectCell = (row: number, s: number) => cells(row)[2 + s];
  /** Cột Quá hạn: sau các cột môn và cột Chưa nộp. */
  const overdueCell = (row: number) => cells(row)[2 + SUBJECTS.length + 1];

  it('đối chứng dương: mỗi môn một cột tiêu đề chỉ ghi tên môn, đủ dòng học sinh', () => {
    render();
    const heads = [...el.querySelectorAll('thead th')].map((th) =>
      th.textContent!.replace(/\s+/g, ' ').trim(),
    );
    // STT · Học sinh · 3 môn · Chưa nộp · Quá hạn · Mở
    expect(heads).toHaveLength(2 + SUBJECTS.length + 3);
    // Không ghi tổng số bài dưới tên môn (người dùng 2026-10-06)
    expect(heads.slice(2, 2 + SUBJECTS.length)).toEqual(['Toán', 'Văn', 'Lý']);
    expect(bodyRows()).toHaveLength(2);
    expect(bodyRows()[0].textContent).toContain('Nguyễn Văn An');
  });

  it('chú thích giải nghĩa ô "đã làm/đã giao", hai màu badge và dấu "—"', () => {
    render();
    const legend = el.querySelector('ul[aria-label="Chú thích"]') as HTMLElement;
    const items = [...legend.querySelectorAll(':scope > li')].map((li) =>
      li.textContent!.replace(/\s+/g, ' ').trim(),
    );
    expect(items).toEqual([
      'x/y = số bài đã làm / số bài đã giao',
      'x/y Đã làm đủ bài',
      'x/y Còn bài chưa làm',
      '— Môn không có bài được giao',
    ]);
    const colors = fixture.debugElement
      .queryAll(By.directive(OlBadge))
      .filter((d) => legend.contains(d.nativeElement))
      .map((d) => (d.componentInstance as OlBadge).color());
    expect(colors).toEqual(['success', 'danger']);
  });

  it('ô đủ bài là badge success, thiếu dù một bài là danger; môn chưa giao hiện "—"', () => {
    render();
    const badgeIn = (cell: HTMLElement) =>
      fixture.debugElement
        .queryAll(By.directive(OlBadge))
        .find((d) => cell.contains(d.nativeElement))?.componentInstance as OlBadge | undefined;

    const missing = subjectCell(0, 0);
    expect(missing.textContent!.trim()).toBe('1/3');
    expect(badgeIn(missing)?.color()).toBe('danger');

    const full = subjectCell(0, 1);
    expect(full.textContent!.trim()).toBe('2/2');
    expect(badgeIn(full)?.color()).toBe('success');

    const none = subjectCell(0, 2);
    expect(none.textContent!.trim()).toBe('—');
    expect(badgeIn(none)).toBeUndefined();

    // 2 dòng × 2 môn có giao = 4 badge trong BẢNG; môn chưa giao không có badge.
    // (Dạng thẻ cho khối hẹp vẽ thêm 4 badge nữa — kiểm riêng ở ca thẻ.)
    expect(fixture.debugElement.queryAll(By.css('table ol-badge'))).toHaveLength(4);
  });

  it('STT bắt đầu từ offset + 1 (trang 2 bắt đầu từ 11)', () => {
    render();
    expect(bodyRows().map((r) => r.cells[0].textContent!.trim())).toEqual(['1', '2']);

    fixture.componentRef.setInput('offset', 10);
    render();
    expect(bodyRows().map((r) => r.cells[0].textContent!.trim())).toEqual(['11', '12']);
  });

  it('cột Quá hạn chữ đỏ khi > 0, chữ nhạt khi bằng 0', () => {
    render();
    const late = overdueCell(0);
    expect(late.textContent!.trim()).toBe('2');
    expect(late.classList).toContain('text-fg-danger');
    expect(late.classList).not.toContain('text-body-subtle');

    const clean = overdueCell(1);
    expect(clean.textContent!.trim()).toBe('0');
    expect(clean.classList).toContain('text-body-subtle');
    expect(clean.classList).not.toContain('text-fg-danger');
  });

  it('tên và mũi tên đều trỏ trang bài tập của học sinh, mang theo linkQuery', () => {
    render();
    const links = [...bodyRows()[1].querySelectorAll('a')] as HTMLAnchorElement[];
    expect(links).toHaveLength(2);
    for (const a of links) {
      const url = new URL(a.getAttribute('href')!, 'http://localhost');
      expect(url.pathname).toBe('/onluyenv4/homeroom/assignments/6A1-02');
      expect(Object.fromEntries(url.searchParams)).toEqual(LINK_QUERY);
    }
    expect(links[1].getAttribute('aria-label')).toBe('Xem bài tập của Vũ Gia Bích');
  });

  it('bấm tên học sinh thì router đi tới trang của em, giữ lớp + khoảng ngày', async () => {
    render();
    const router = TestBed.inject(Router);
    (bodyRows()[0].querySelector('a') as HTMLAnchorElement).click();
    await fixture.whenStable();
    const tree = router.parseUrl(router.url);
    expect(router.url.split('?')[0]).toBe('/onluyenv4/homeroom/assignments/6A1-01');
    expect(tree.queryParams).toEqual(LINK_QUERY);
  });

  /**
   * Dạng THẺ cho khối hẹp (< 880px) — mỗi học sinh một thẻ bấm được cả thẻ,
   * các môn xếp lưới. jsdom không tính container query nên cả bảng lẫn thẻ đều
   * có trong DOM; ở đây chỉ khoá nội dung thẻ.
   */
  it('dạng thẻ: mỗi học sinh một thẻ-liên kết, đủ ô môn và số chưa nộp / quá hạn', () => {
    render();
    const cards = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>(
        'ul[aria-label="Danh sách học sinh"] > li > a',
      ),
    ];
    expect(cards).toHaveLength(ROWS.length);
    expect(cards[0].getAttribute('aria-label')).toBe('Xem bài tập của ' + ROWS[0].student.name);
    const url = new URL(cards[0].href, 'http://localhost');
    expect(url.pathname).toBe('/onluyenv4/homeroom/assignments/' + ROWS[0].student.id);
    expect(cards[0].querySelectorAll('ul li')).toHaveLength(SUBJECTS.length);
    expect(cards[0].textContent).toContain(`Chưa nộp ${ROWS[0].pending}`);
  });
});

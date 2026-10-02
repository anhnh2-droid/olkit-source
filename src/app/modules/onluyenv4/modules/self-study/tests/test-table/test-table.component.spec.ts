import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import TESTS from '../../../../common/data/tests.json';
import { RESUME_TEST_ID, buildTestPage } from '../../../../common/data/test-builder';
import { DEFAULT_FILTERS, toQuery } from '../../../../common/functions/test-query';
import { TestItem, TestStatus } from '../../../../common/models/test.types';
import { TestTableComponent } from './test-table.component';

/**
 * Năm đề đầu môn Toán từ bộ sinh đề — đủ ba trạng thái và bốn thời lượng:
 * `-0` đang làm (45′) · `-1`, `-2` chưa làm · `-3` đã làm (120′) · `-4` nhóm
 * "Đề kiểm tra chuyên đề".
 */
const TESTS_PAGE: TestItem[] = buildTestPage(toQuery('TOANTHPT', DEFAULT_FILTERS)).items.slice(
  0,
  5,
);

describe('TestTableComponent', () => {
  let fixture: ComponentFixture<TestTableComponent>;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestTableComponent],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(tests: TestItem[] = TESTS_PAGE) {
    fixture = TestBed.createComponent(TestTableComponent);
    fixture.componentRef.setInput('tests', tests);
    fixture.componentRef.setInput('groups', TESTS.testGroups);
    fixture.detectChanges();
    el = fixture.nativeElement;
  }

  const rows = () => [...el.querySelectorAll('tbody ol-table-row')];
  /** Chữ của cột thứ `i` (0 = tên đề) theo thứ tự hàng đang hiện. */
  const column = (i: number) => rows().map((r) => r.querySelectorAll('td')[i].textContent!.trim());
  const header = (label: string) =>
    [...el.querySelectorAll('thead th')].find((th) =>
      th.textContent?.includes(label),
    ) as HTMLElement;

  function sortBy(label: string) {
    (header(label).querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
  }

  it('đối chứng dương: mỗi đề một hàng, hàng đầu là đề đang làm với đủ bốn cột', () => {
    render();
    expect(rows()).toHaveLength(5);
    const first = TESTS_PAGE[0];
    expect(first.testId).toBe(RESUME_TEST_ID);
    expect(column(0)[0]).toBe(first.title);
    expect(column(1)[0]).toBe('Cuối học kì 1');
    expect(column(2)[0]).toContain(`${first.duration}′`);
    expect(column(3)[0]).toBe('Đang làm');
  });

  it('cột Nhóm đề bỏ chữ "Đề " đầu tên; đề không gắn nhóm hiện "—"', () => {
    const orphan: TestItem = { ...TESTS_PAGE[1], testId: 'mo-coi', hashtags: [] };
    render([...TESTS_PAGE, orphan]);
    const groups = column(1);
    expect(groups[4]).toBe('Kiểm tra chuyên đề');
    expect(groups[5]).toBe('—');
    expect(groups.some((g) => g.startsWith('Đề '))).toBe(false);
  });

  it('bấm "Thời gian" sắp tăng dần, bấm lại đảo chiều; aria-sort theo kịp', () => {
    render();
    const minutes = () => column(2).map((t) => Number(/(\d+)′/.exec(t)![1]));
    const ascending = TESTS_PAGE.map((t) => t.duration).sort((a, b) => a - b);

    expect(header('Thời gian').getAttribute('aria-sort')).toBe('none');
    sortBy('Thời gian');
    expect(minutes()).toEqual(ascending);
    expect(header('Thời gian').getAttribute('aria-sort')).toBe('ascending');

    sortBy('Thời gian');
    expect(minutes()).toEqual([...ascending].reverse());
    expect(header('Thời gian').getAttribute('aria-sort')).toBe('descending');
    // Cột khác không mang dấu sắp.
    expect(header('Tên đề thi').getAttribute('aria-sort')).toBe('none');
  });

  it('sắp theo Trạng thái: chưa làm lên đầu, đã làm xuống cuối', () => {
    render();
    sortBy('Trạng thái');
    expect(column(3)).toEqual(['Chưa làm', 'Chưa làm', 'Chưa làm', 'Đang làm', 'Đã làm']);
  });

  it('nút mở đề có nhãn "hành động: tên đề" và phát chính đề đó', () => {
    render();
    const done = TESTS_PAGE.find((t) => t.status === TestStatus.Finish)!;
    let opened: TestItem | null = null;
    fixture.componentInstance.open.subscribe((t) => (opened = t));

    const button = el.querySelector(
      `button[aria-label="Xem kết quả: ${done.title}"]`,
    ) as HTMLButtonElement;
    expect(button).not.toBeNull();
    button.click();
    expect(opened!.testId).toBe(done.testId);
  });

  it('không có đề thì thân bảng rỗng, tiêu đề cột vẫn đủ', () => {
    render([]);
    expect(rows()).toHaveLength(0);
    expect(el.querySelectorAll('thead th[aria-sort]')).toHaveLength(4);
  });
});

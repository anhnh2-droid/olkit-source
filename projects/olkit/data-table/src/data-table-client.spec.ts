import { describe, expect, it } from 'vitest';
import {
  distinctColumnValues,
  filterRows,
  matchesFilters,
  matchesRowSearch,
  normalizeSearchText,
  pageCountOf,
  paginate,
  rowSearchText,
  sortBy,
  sortRows,
} from './data-table-client';
import type { DataTableColumn } from './data-table.types';

interface Person {
  id: number;
  name: string;
  className: string | null;
  score?: number | null;
  tags?: string[];
  born?: Date | null;
  active?: boolean;
  email?: string;
}

/** Chuẩn so sánh: chính `Intl.Collator('vi')` của môi trường chạy test — không đoán thứ tự. */
const oracle = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });

const NAME: DataTableColumn<Person> = { key: 'name', label: 'Họ tên', sortKey: 'name' };
const CLASS: DataTableColumn<Person> = { key: 'className', label: 'Lớp', sortKey: 'class' };
const SCORE: DataTableColumn<Person> = { key: 'score', label: 'Điểm', sortKey: 'score' };
const TAGS: DataTableColumn<Person> = { key: 'tags', label: 'Nhãn' };
const BORN: DataTableColumn<Person> = { key: 'born', label: 'Ngày sinh', sortKey: 'born' };
const ACTIVE: DataTableColumn<Person> = { key: 'active', label: 'Đang học', sortKey: 'active' };
const EMAIL: DataTableColumn<Person> = { key: 'email', label: 'Email', searchable: false };

const person = (id: number, name: string, extra: Partial<Person> = {}): Person => ({
  id,
  name,
  className: null,
  ...extra,
});

describe('normalizeSearchText', () => {
  it('bỏ dấu, đ/Đ → d, chữ thường, gộp khoảng trắng', () => {
    expect(normalizeSearchText('  Nguyễn   Văn  ĐỨC ')).toBe('nguyen van duc');
    expect(normalizeSearchText('Đường')).toBe('duong');
    expect(normalizeSearchText('đặng thị Ánh')).toBe('dang thi anh');
    expect(normalizeSearchText('Hoà\tBình\nĐông')).toBe('hoa binh dong');
  });

  it('Ð/ð (Eth, U+00D0/U+00F0 — trông như Đ) cũng thành d', () => {
    expect(normalizeSearchText('\u00D0ức')).toBe('duc');
    expect(normalizeSearchText('\u00F0ường')).toBe('duong');
    expect(matchesRowSearch(person(1, '\u00D0ức'), [NAME], 'duc')).toBe(true);
  });

  it('chuỗi đã dựng sẵn (NFC) và tách sẵn (NFD) cho cùng kết quả', () => {
    expect(normalizeSearchText('Nguyễn'.normalize('NFD'))).toBe(normalizeSearchText('Nguyễn'));
  });
});

describe('matchesRowSearch', () => {
  const columns = [NAME, CLASS, TAGS, EMAIL];

  it('"duong" khớp "Đường", "nguyen" khớp "Nguyễn" (và ngược lại)', () => {
    expect(matchesRowSearch(person(1, 'Lê Đường'), columns, 'duong')).toBe(true);
    expect(matchesRowSearch(person(1, 'Nguyễn An'), columns, 'nguyen')).toBe(true);
    expect(matchesRowSearch(person(1, 'nguyen an'), columns, 'Nguyễn')).toBe(true);
    expect(matchesRowSearch(person(1, 'Nguyễn An'), columns, 'NGUYEN  an')).toBe(true);
    expect(matchesRowSearch(person(1, 'Trần Bình'), columns, 'nguyen')).toBe(false);
  });

  it('query rỗng / toàn khoảng trắng → luôn khớp', () => {
    expect(matchesRowSearch(person(1, 'A'), columns, '')).toBe(true);
    expect(matchesRowSearch(person(1, 'A'), columns, '   ')).toBe(true);
  });

  it('bỏ qua cột searchable: false; dùng value() nếu có; mảng nối lại', () => {
    const row = person(1, 'An', { email: 'an@truong.vn', tags: ['Đội tuyển', 'Toán'] });
    expect(matchesRowSearch(row, columns, 'truong.vn')).toBe(false);
    expect(matchesRowSearch(row, columns, 'doi tuyen')).toBe(true);
    expect(matchesRowSearch(row, columns, 'toan')).toBe(true);
    const derived: DataTableColumn<Person> = {
      key: 'x',
      label: 'X',
      value: (r) => `Mã ${r.id}`,
    };
    expect(matchesRowSearch(row, [derived], 'ma 1')).toBe(true);
  });

  it('số tìm được, null không lỗi', () => {
    expect(matchesRowSearch(person(1, 'An', { score: 8.5 }), [SCORE], '8.5')).toBe(true);
    expect(matchesRowSearch(person(1, 'An', { score: null }), [SCORE], '8')).toBe(false);
  });
});

describe('matchesFilters', () => {
  const columns = [NAME, CLASS, TAGS, SCORE];

  it('nhiều giá trị trong một cột = HOẶC; nhiều cột = VÀ', () => {
    const a = person(1, 'A', { className: '10A1', score: 8 });
    const b = person(2, 'B', { className: '10A2', score: 7 });
    const c = person(3, 'C', { className: '11A1', score: 8 });
    const filters = { className: ['10A1', '10A2'], score: [8] };
    expect([a, b, c].filter((r) => matchesFilters(r, columns, filters))).toEqual([a]);
    expect(
      [a, b, c].filter((r) => matchesFilters(r, columns, { className: ['10A1', '10A2'] })),
    ).toEqual([a, b]);
  });

  it('mảng rỗng / filters rỗng = không lọc', () => {
    const a = person(1, 'A', { className: '10A1' });
    expect(matchesFilters(a, columns, { className: [] })).toBe(true);
    expect(matchesFilters(a, columns, {})).toBe(true);
    expect(matchesFilters(a, columns, null)).toBe(true);
  });

  it('giá trị là mảng: khớp khi giao nhau', () => {
    const row = person(1, 'A', { tags: ['Toán', 'Lý'] });
    expect(matchesFilters(row, columns, { tags: ['Lý', 'Hoá'] })).toBe(true);
    expect(matchesFilters(row, columns, { tags: ['Hoá'] })).toBe(false);
    expect(matchesFilters(person(2, 'B', { tags: [] }), columns, { tags: ['Toán'] })).toBe(false);
  });

  it('số / chuỗi / boolean so theo String; Object.is cho phần còn lại', () => {
    const row = person(1, 'A', { score: 10 });
    expect(matchesFilters(row, columns, { score: ['10'] })).toBe(true);
    expect(matchesFilters(row, columns, { score: [1] })).toBe(false);
    expect(matchesFilters(person(2, 'B'), columns, { className: [null] })).toBe(true);
    const flag: DataTableColumn<Person> = { key: 'active', label: 'Đang học' };
    // Bộ lọc khôi phục từ URL là chuỗi "true"/"false".
    const on = person(3, 'C', { active: true });
    const off = person(4, 'D', { active: false });
    expect(matchesFilters(on, [flag], { active: ['true'] })).toBe(true);
    expect(matchesFilters(off, [flag], { active: ['true'] })).toBe(false);
    expect(matchesFilters(off, [flag], { active: ['false'] })).toBe(true);
    expect(matchesFilters(on, [flag], { active: [true] })).toBe(true);
    const tag = { id: 1 };
    const objects: DataTableColumn<Person> = { key: 'obj', label: 'O', value: () => tag };
    expect(matchesFilters(on, [objects], { obj: [tag] })).toBe(true);
    expect(matchesFilters(on, [objects], { obj: [{ id: 1 }] })).toBe(false);
  });

  it('Date so getTime (object khác nhau cùng thời điểm vẫn khớp); Date hỏng như ô trống', () => {
    const row = person(1, 'A', { born: new Date('2010-05-01T00:00:00Z') });
    expect(matchesFilters(row, [BORN], { born: [new Date('2010-05-01T00:00:00Z')] })).toBe(true);
    expect(matchesFilters(row, [BORN], { born: [new Date('2010-05-02T00:00:00Z')] })).toBe(false);
    const broken = person(2, 'B', { born: new Date('hỏng') });
    expect(matchesFilters(broken, [BORN], { born: [null] })).toBe(true);
    expect(matchesFilters(broken, [BORN], { born: [new Date('cũng hỏng')] })).toBe(true);
    expect(matchesFilters(row, [BORN], { born: [new Date('hỏng')] })).toBe(false);
  });

  it('dùng value() của cột', () => {
    const status: DataTableColumn<Person> = {
      key: 'status',
      label: 'Trạng thái',
      value: (r) => (r.active ? 'Đang học' : 'Bảo lưu'),
    };
    expect(
      matchesFilters(person(1, 'A', { active: true }), [status], { status: ['Đang học'] }),
    ).toBe(true);
  });
});

describe('sortRows', () => {
  const names = ['Đặng Bình', 'Dương An', 'Ánh', 'An', 'Nguyễn', 'Ngô', 'Bùi', 'Đỗ', 'Doãn', 'Âu'];
  const rows = names.map((n, i) => person(i + 1, n));

  it('chuỗi theo Collator vi (đối chiếu Intl.Collator làm chuẩn)', () => {
    const expected = [...names].sort(oracle.compare);
    expect(sortRows(rows, NAME, 'asc').map((r) => r.name)).toEqual(expected);
    expect(sortRows(rows, NAME, 'desc').map((r) => r.name)).toEqual([...expected].reverse());
  });

  it('numeric: "Lớp 2" trước "Lớp 10"', () => {
    const list = ['Lớp 10', 'Lớp 2', 'Lớp 1'].map((c, i) => person(i, 'x', { className: c }));
    expect(sortRows(list, CLASS, 'asc').map((r) => r.className)).toEqual([
      'Lớp 1',
      'Lớp 2',
      'Lớp 10',
    ]);
    expect(oracle.compare('Lớp 2', 'Lớp 10')).toBeLessThan(0);
  });

  it('không đổi mảng gốc', () => {
    const before = rows.map((r) => r.id);
    sortRows(rows, NAME, 'asc');
    expect(rows.map((r) => r.id)).toEqual(before);
  });

  it('số so số (không so chữ: 9 < 10)', () => {
    const list = [10, 9, 100, 2.5].map((s, i) => person(i, 'x', { score: s }));
    expect(sortRows(list, SCORE, 'asc').map((r) => r.score)).toEqual([2.5, 9, 10, 100]);
    expect(sortRows(list, SCORE, 'desc').map((r) => r.score)).toEqual([100, 10, 9, 2.5]);
  });

  it('Date so getTime, boolean false < true', () => {
    const d = (s: string) => new Date(s);
    const list = [d('2010-05-01'), d('2009-01-01'), d('2011-12-31')].map((b, i) =>
      person(i, 'x', { born: b }),
    );
    expect(sortRows(list, BORN, 'asc').map((r) => r.id)).toEqual([1, 0, 2]);
    const flags = [true, false, true].map((a, i) => person(i, 'x', { active: a }));
    expect(sortRows(flags, ACTIVE, 'asc').map((r) => r.id)).toEqual([1, 0, 2]);
    expect(sortRows(flags, ACTIVE, 'desc').map((r) => r.id)).toEqual([0, 2, 1]);
  });

  it('null / undefined / "" / NaN luôn CUỐI ở cả hai chiều, giữ thứ tự gốc', () => {
    const list = [
      person(1, 'x', { score: null }),
      person(2, 'x', { score: 5 }),
      person(3, 'x', { score: undefined }),
      person(4, 'x', { score: 9 }),
      person(5, 'x', { score: Number.NaN }),
      person(6, 'x', { score: 1 }),
    ];
    expect(sortRows(list, SCORE, 'asc').map((r) => r.id)).toEqual([6, 2, 4, 1, 3, 5]);
    expect(sortRows(list, SCORE, 'desc').map((r) => r.id)).toEqual([4, 2, 6, 1, 3, 5]);
    const strings = [
      person(1, 'x', { className: '' }),
      person(2, 'x', { className: 'B' }),
      person(3, 'x', { className: null }),
      person(4, 'x', { className: 'A' }),
    ];
    expect(sortRows(strings, CLASS, 'desc').map((r) => r.id)).toEqual([2, 4, 1, 3]);
    expect(sortRows(strings, CLASS, 'asc').map((r) => r.id)).toEqual([4, 2, 1, 3]);
  });

  it('ổn định ở cả hai chiều: dòng bằng nhau giữ thứ tự gốc', () => {
    // "an" và "An" bằng nhau với sensitivity base.
    const list = [
      person(1, 'An'),
      person(2, 'Bình'),
      person(3, 'an'),
      person(4, 'AN'),
      person(5, 'bình'),
    ];
    expect(sortRows(list, NAME, 'asc').map((r) => r.id)).toEqual([1, 3, 4, 2, 5]);
    expect(sortRows(list, NAME, 'desc').map((r) => r.id)).toEqual([2, 5, 1, 3, 4]);
  });
});

describe('paginate / pageCountOf', () => {
  const list = Array.from({ length: 45 }, (_, i) => i + 1);

  it('cắt đúng trang, trang cuối thiếu', () => {
    expect(paginate(list, 1, 20)).toEqual(list.slice(0, 20));
    expect(paginate(list, 3, 20)).toEqual([41, 42, 43, 44, 45]);
  });

  it('biên: trang < 1 coi là 1; vượt số trang → rỗng; pageSize ≤ 0 coi là 1', () => {
    expect(paginate(list, 0, 20)).toEqual(list.slice(0, 20));
    expect(paginate(list, -3, 20)).toEqual(list.slice(0, 20));
    expect(paginate(list, 4, 20)).toEqual([]);
    expect(paginate(list, 2, 0)).toEqual([2]);
    expect(paginate([], 1, 20)).toEqual([]);
  });

  it('pageCountOf luôn ≥ 1', () => {
    expect(pageCountOf(0, 20)).toBe(1);
    expect(pageCountOf(20, 20)).toBe(1);
    expect(pageCountOf(21, 20)).toBe(2);
    expect(pageCountOf(45, 0)).toBe(45);
  });
});

describe('filterRows / sortBy', () => {
  const rows = [
    person(1, 'Nguyễn An', { className: '10A1', score: 7 }),
    person(2, 'Trần Bình', { className: '10A2', score: 9 }),
    person(3, 'Nguyễn Chi', { className: '10A2', score: 8 }),
    person(4, 'Lê Dũng', { className: '10A1', score: null }),
    person(5, 'nguyen Giang', { className: '11A1', score: 6 }),
  ];
  const columns = [NAME, CLASS, SCORE];

  it('tìm + lọc giữ thứ tự gốc, rồi sắp', () => {
    const filtered = filterRows(rows, columns, 'nguyen', { className: ['10A1', '10A2'] });
    expect(filtered.map((r) => r.id)).toEqual([1, 3]);
    const sorted = sortBy(filtered, columns, { key: 'score', direction: 'desc' });
    expect(sorted.map((r) => r.id)).toEqual([3, 1]);
    expect(filtered.map((r) => r.id)).toEqual([1, 3]);
  });

  it('sort.key không khớp sortKey của cột nào → giữ thứ tự gốc', () => {
    expect(sortBy(rows, columns, { key: 'nope', direction: 'asc' }).map((r) => r.id)).toEqual([
      1, 2, 3, 4, 5,
    ]);
    expect(sortBy(rows, columns, null).map((r) => r.id)).toEqual([1, 2, 3, 4, 5]);
  });

  it('không còn dòng nào → rỗng', () => {
    expect(filterRows(rows, columns, 'zzz', null)).toEqual([]);
  });

  it('cache: lần tìm thứ hai không đọc lại giá trị ô', () => {
    let reads = 0;
    const counted: DataTableColumn<Person> = {
      key: 'name',
      label: 'Họ tên',
      value: (row) => {
        reads++;
        return row.name;
      },
    };
    const cache = new WeakMap<object, string>();
    expect(filterRows(rows, [counted], 'nguyen', null, cache).map((r) => r.id)).toEqual([1, 3, 5]);
    expect(reads).toBe(5);
    expect(filterRows(rows, [counted], 'nguyen c', null, cache).map((r) => r.id)).toEqual([3]);
    expect(reads).toBe(5);
    // Không truyền cache → đọc lại.
    filterRows(rows, [counted], 'an', null);
    expect(reads).toBe(10);
  });

  it('chuỗi tìm của dòng: chỉ cột searchable, từ khoá không khớp nối qua hai cột', () => {
    const row = person(1, 'Nguyễn An', { className: 'Bình', email: 'x@y.vn' });
    expect(rowSearchText(row, [NAME, CLASS, EMAIL])).toBe('nguyen an\nbinh');
    expect(matchesRowSearch(row, [NAME, CLASS], 'an binh')).toBe(false);
  });
});

describe('distinctColumnValues', () => {
  it('khác nhau, bỏ ô trống, trải mảng, sắp theo vi + numeric', () => {
    const rows = [
      person(1, 'x', { className: 'Lớp 10', tags: ['Toán', 'Lý'] }),
      person(2, 'x', { className: 'Lớp 2', tags: ['Lý'] }),
      person(3, 'x', { className: null, tags: [] }),
      person(4, 'x', { className: 'Lớp 10', tags: ['Ánh sáng'] }),
      person(5, 'x', { className: '' }),
    ];
    expect(distinctColumnValues(rows, CLASS)).toEqual(['Lớp 2', 'Lớp 10']);
    expect(distinctColumnValues(rows, TAGS)).toEqual(
      ['Toán', 'Lý', 'Ánh sáng'].sort(oracle.compare),
    );
  });

  it('hai Date cùng thời điểm là một; Date hỏng bỏ như ô trống', () => {
    const rows = [
      person(1, 'x', { born: new Date('2010-05-01T00:00:00Z') }),
      person(2, 'x', { born: new Date('2010-05-01T00:00:00Z') }),
      person(3, 'x', { born: new Date('2009-01-01T00:00:00Z') }),
      person(4, 'x', { born: new Date('hỏng') }),
    ];
    const values = distinctColumnValues(rows, BORN) as Date[];
    expect(values.map((d) => d.getTime())).toEqual([
      Date.parse('2009-01-01T00:00:00Z'),
      Date.parse('2010-05-01T00:00:00Z'),
    ]);
    // Ô chọn lấy từ danh sách này lọc ra CẢ hai dòng cùng ngày (không phải 0 dòng).
    expect(
      rows.filter((r) => matchesFilters(r, [BORN], { born: [values[1]] })).map((r) => r.id),
    ).toEqual([1, 2]);
  });

  it('true và "true" là một giá trị', () => {
    const rows = [person(1, 'x', { active: true }), { ...person(2, 'x'), active: 'true' as never }];
    expect(distinctColumnValues(rows, ACTIVE)).toEqual([true]);
  });

  it('số 10 và chuỗi "10" là một giá trị', () => {
    const rows = [person(1, 'x', { score: 10 }), { ...person(2, 'x'), score: '10' as never }];
    expect(distinctColumnValues(rows, SCORE)).toEqual([10]);
  });
});

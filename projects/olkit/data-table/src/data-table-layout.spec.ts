import { DATA_TABLE_FLEX_MIN, computeColumnLayout, resolveUserColumns } from './data-table-layout';
import type { DataTableColumn } from './data-table.types';

/**
 * Thuật toán bề rộng + tự ẩn, port từ `ListTemplate.tsx` (ds-admin). Hàm thuần
 * nên khoá được mọi nhánh mà không cần trình duyệt đo hình học.
 */
const keys = (cols: DataTableColumn[]) => cols.map((c) => c.key);

const COLUMNS: DataTableColumn[] = [
  { key: 'name', label: 'Tên', required: true }, // co giãn, 240
  { key: 'code', label: 'Mã', width: 100 },
  { key: 'city', label: 'Tỉnh', width: 160, hidePriority: 1 },
  { key: 'phone', label: 'Điện thoại', width: 140, hidePriority: 3 },
  { key: 'email', label: 'Email', width: 200, hidePriority: 2 },
];
// Tổng: 240 + 100 + 160 + 140 + 200 = 840

describe('computeColumnLayout', () => {
  it('containerWidth 0 (chưa đo được): không ẩn, không giãn', () => {
    const r = computeColumnLayout(COLUMNS, 0, 52);
    expect(keys(r.visible)).toEqual(keys(COLUMNS));
    expect(r.autoHidden).toEqual([]);
    expect(r.scale).toBe(1);
    expect(r.widths['code']).toBe(100);
    expect(r.minWidth).toBe(52 + 840);
  });

  it('đủ chỗ: giãn cột cố định, kẹp ở 1,4 lần', () => {
    const r = computeColumnLayout(COLUMNS, 5000);
    expect(r.scale).toBe(1.4);
    expect(r.widths['code']).toBe(140);
    expect(r.widths['city']).toBe(224);
    // Cột co giãn không đặt width — tự nhận phần còn lại.
    expect(r.widths['name']).toBeNull();
    expect(r.minWidth).toBe(240 + Math.round(600 * 1.4));
    expect(r.autoHidden).toEqual([]);
  });

  it('dư vừa phải: scale = (khối − hệ thống − cột co giãn × 360) / tổng cố định', () => {
    // (1100 - 0 - 1 * 240 * 1.5) / 600 = 740 / 600 ≈ 1,233
    const r = computeColumnLayout(COLUMNS, 1100);
    expect(r.scale).toBeCloseTo(740 / 600, 5);
    expect(r.widths['code']).toBe(Math.round(100 * (740 / 600)));
  });

  it('vừa khít nhưng không thừa: scale = 1', () => {
    const r = computeColumnLayout(COLUMNS, 840);
    expect(r.autoHidden).toEqual([]);
    expect(r.scale).toBe(1);
  });

  it('thiếu chỗ: ẩn theo hidePriority LỚN trước, dừng khi vừa', () => {
    // 840 > 800 → bỏ phone (3) → 700 ≤ 800, dừng.
    const r = computeColumnLayout(COLUMNS, 800);
    expect(keys(r.autoHidden)).toEqual(['phone']);
    expect(keys(r.visible)).toEqual(['name', 'code', 'city', 'email']);

    // 600: bỏ phone (3) → 700, bỏ email (2) → 500 ≤ 600.
    const r2 = computeColumnLayout(COLUMNS, 600);
    expect(keys(r2.autoHidden)).toEqual(['phone', 'email']);
  });

  it('tính cả cột hệ thống (fixedExtra) khi so với khối', () => {
    // 840 + 52 = 892 > 850 → phải ẩn phone.
    const r = computeColumnLayout(COLUMNS, 850, 52);
    expect(keys(r.autoHidden)).toEqual(['phone']);
  });

  it('không bao giờ ẩn cột required hoặc cột không có hidePriority', () => {
    const cols: DataTableColumn[] = [
      { key: 'a', label: 'A', width: 300, required: true, hidePriority: 9 },
      { key: 'b', label: 'B', width: 300 },
      { key: 'c', label: 'C', width: 300, hidePriority: 1 },
    ];
    const r = computeColumnLayout(cols, 320);
    // Chỉ c được ẩn; hết cột ẩn được thì giữ, bảng rộng hơn khối → cuộn ngang.
    expect(keys(r.autoHidden)).toEqual(['c']);
    expect(keys(r.visible)).toEqual(['a', 'b']);
    expect(r.minWidth).toBe(600);
    expect(r.minWidth).toBeGreaterThan(320);
  });

  it('cột co giãn dùng minWidth riêng nếu có', () => {
    const cols: DataTableColumn[] = [
      { key: 'a', label: 'A', minWidth: 180 },
      { key: 'b', label: 'B' },
    ];
    const r = computeColumnLayout(cols, 0);
    expect(r.minWidth).toBe(180 + DATA_TABLE_FLEX_MIN);
  });
});

describe('resolveUserColumns', () => {
  const cols: DataTableColumn[] = [
    { key: 'a', label: 'A', required: true, defaultHidden: true },
    { key: 'b', label: 'B', defaultHidden: true },
    { key: 'c', label: 'C' },
  ];

  it('null = theo defaultHidden, nhưng required vẫn hiện', () => {
    expect(keys(resolveUserColumns(cols, null))).toEqual(['a', 'c']);
  });

  it('danh sách tường minh thắng defaultHidden; required không ẩn được', () => {
    expect(keys(resolveUserColumns(cols, ['a', 'c']))).toEqual(['a', 'b']);
    expect(keys(resolveUserColumns(cols, []))).toEqual(['a', 'b', 'c']);
  });
});

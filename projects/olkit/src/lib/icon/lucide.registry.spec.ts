import { LUCIDE_ICONS_REGISTRY } from './registries/lucide.registry';
import { MYNAUI_ICONS_REGISTRY } from './registries/mynaui.registry';
import { SOLAR_ICONS_REGISTRY } from './registries/solar.registry';
import { OLKIT_ICONS_REGISTRY } from './registries/olkit.registry';

/**
 * Spec khoá bộ Lucide (`@iconify-json/lucide` 1.2.131, giấy phép ISC).
 *
 * Iconify khai 1829 icon hiển thị và 72 icon ẩn; bản sinh chỉ lấy phần hiển thị.
 */
describe('LUCIDE_ICONS_REGISTRY', () => {
  const keys = Object.keys(LUCIDE_ICONS_REGISTRY);

  it('có đủ 1829 icon hiển thị của Iconify', () => {
    expect(keys.length).toBe(1829);
  });

  /**
   * CHỈ khoá mang tiền tố. 64 tên của Lucide trùng khoá trần của ba bộ kia; sinh
   * khoá trần sẽ đổi ngầm hình ở những chỗ đang gọi tên trần, tuỳ bộ nào nạp
   * trước — hỏng im lặng, không ai thấy cho tới khi nhìn giao diện.
   */
  it('mọi khoá đều mang tiền tố lucide:, không có khoá trần', () => {
    const bareKeys = keys.filter((k) => !k.startsWith('lucide:'));
    expect(bareKeys).toEqual([]);
  });

  it('không đè khoá nào của ba bộ đang có', () => {
    const existingKeys = new Set([
      ...Object.keys(SOLAR_ICONS_REGISTRY),
      ...Object.keys(MYNAUI_ICONS_REGISTRY),
      ...Object.keys(OLKIT_ICONS_REGISTRY),
    ]);
    expect(keys.filter((k) => existingKeys.has(k))).toEqual([]);
  });

  it('mỗi khoá trả về một SVG dựng được', () => {
    const broken = keys.filter((k) => {
      const svg = LUCIDE_ICONS_REGISTRY[k]();
      return !svg || !svg.startsWith('<svg') || !svg.endsWith('</svg>');
    });
    expect(broken).toEqual([]);
  });

  it('mọi icon dùng currentColor, không cứng hoá màu', () => {
    const hardcoded = keys.filter((k) =>
      /(?:fill|stroke)="#[0-9a-f]{3,8}"/i.test(LUCIDE_ICONS_REGISTRY[k]()),
    );
    expect(hardcoded).toEqual([]);
  });

  it('viewBox thống nhất 24x24 như Iconify khai', () => {
    const offSpec = keys.filter((k) => !LUCIDE_ICONS_REGISTRY[k]().includes('viewBox="0 0 24 24"'));
    expect(offSpec).toEqual([]);
  });

  /** Đối chứng dương: vài tên chắc chắn có trong Lucide. */
  it('tra được các icon Lucide tiêu biểu', () => {
    for (const name of ['lucide:house', 'lucide:award', 'lucide:check', 'lucide:mountain']) {
      expect({ name, kind: typeof LUCIDE_ICONS_REGISTRY[name] }).toEqual({
        name,
        kind: 'function',
      });
    }
  });

  /** Đối chứng âm: tên bịa phải KHÔNG có, nếu không phép kiểm trên vô nghĩa. */
  it('tên không tồn tại thì không tra được', () => {
    expect(LUCIDE_ICONS_REGISTRY['lucide:khong-ton-tai-xyz']).toBeUndefined();
  });
});

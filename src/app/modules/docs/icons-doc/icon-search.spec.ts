import { describe, expect, it } from 'vitest';
import { SOLAR_METADATA } from '../../../../../projects/olkit-icons/src/lib/icon/registries/solar.metadata';
import { OLKIT_METADATA } from '../../../../../projects/olkit-icons/src/lib/icon/registries/olkit.metadata';
import {
  SearchableIcon,
  normalizeSearch,
  searchGroups,
  searchIcons,
  stripCollectionPrefix,
} from './icon-search';

const icon = (name: string, prefix = 'solar'): SearchableIcon => ({
  id: `${prefix}:${name}`,
  name,
  label: name,
  category: '',
});

const names = (list: SearchableIcon[]) => list.map((i) => i.name);

/**
 * Dữ liệu thật — bảng đồng nghĩa phải khớp TÊN thật, không phải tên đoán.
 * Metadata dạng `{ name: 'solar:star-bold', keywords? }`: sinh từ
 * `collections/<bộ>.json` + `registries/keywords.json` (bí danh Iconify, từ khoá
 * olkit) bởi `scripts/gen-registry-metadata.js` — tách tiền tố khỏi tên ở đây.
 */
const fromMetadata = (list: typeof SOLAR_METADATA) =>
  list.map(({ name, keywords }) => {
    const [prefix, bare] = name.split(':');
    return { ...icon(bare, prefix), keywords };
  });
const SOLAR = fromMetadata(SOLAR_METADATA);
const OLKIT = fromMetadata(OLKIT_METADATA);

describe('icon-search', () => {
  it('bỏ dấu tiếng Việt và tách gạch nối', () => {
    expect(normalizeSearch('Hình Ảnh')).toBe('hinh anh');
    expect(normalizeSearch('Đồng hồ')).toBe('dong ho');
    expect(normalizeSearch('solar:gallery-add_bold')).toBe('solar gallery add bold');
  });

  /**
   * Dán nguyên tên trong code — `solar:star-bold` hay hằng `SOLAR_STAR_BOLD` —
   * thì icon ĐÚNG TÊN phải đứng đầu. Bản cũ giữ từ "solar" nên bậc "trùng hẳn"
   * không khớp: `star-2-bold` đứng đầu, `star-bold` ngoài top 5.
   */
  it('tên có tiền tố bộ hoặc dạng hằng: icon đúng tên đứng ĐẦU', () => {
    expect(names(searchIcons(SOLAR, 'star-bold'))[0]).toBe('star-bold'); // đối chứng
    for (const q of ['solar:star-bold', 'SOLAR_STAR_BOLD', 'Solar Star Bold']) {
      expect(names(searchIcons(SOLAR, q))[0], q).toBe('star-bold');
    }
    // `magnifer-*` là BÍ DANH trên Iconify (Solar sửa chính tả thành magnifier):
    // gõ tên cũ ra icon gốc, qua từ khoá.
    expect(names(searchIcons(SOLAR, 'solar:magnifer-linear'))[0]).toBe('magnifier-linear');
  });

  it('chỉ bỏ tên bộ khi còn từ phía sau — gõ trần "olkit" vẫn là tìm chữ olkit', () => {
    expect(stripCollectionPrefix('olkit')).toBe('olkit');
    expect(stripCollectionPrefix('lucide:x')).toBe('x');
    expect(stripCollectionPrefix('solar:alt-arrow-down')).toBe('alt arrow down');
  });

  /** Icon Solar bổ sung từ Iconify 2026-09-29 — trước đây tìm không ra. */
  it('icon Solar mới bổ sung tìm được: chevron-first, magnifer, table', () => {
    for (const n of ['chevron-first-linear', 'arrow-down-to-line-bold', 'table-bold']) {
      expect(names(searchIcons(SOLAR, n)), n).toContain(n);
    }
  });

  it('câu rỗng trả nguyên danh sách, giữ thứ tự', () => {
    const list = [icon('b'), icon('a')];
    expect(searchIcons(list, '   ')).toBe(list);
  });

  /** Lỗi gốc 2026-09-28: gõ "photo" ở bộ solar ra 0. */
  it('"photo" tìm ra icon ảnh ở bộ solar dù solar không có tên photo', () => {
    const r = searchIcons(SOLAR, 'photo');
    expect(r.length).toBeGreaterThan(0);
    expect(names(r)).toContain('gallery-bold-duotone');
  });

  it('bộ olkit: icon tên đúng "photo" đứng ĐẦU', () => {
    expect(searchIcons(OLKIT, 'photo')[0].name).toBe('photo');
  });

  it('tiếng Việt: "tìm kiếm" ra kính lúp (solar gọi là magnifer)', () => {
    const r = names(searchIcons(SOLAR, 'tìm kiếm'));
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((n) => /magnif|search/.test(n))).toBe(true);
  });

  it('nhiều từ: mỗi từ phải khớp, không so cả cụm', () => {
    const list = [icon('gallery-add-bold'), icon('gallery-bold'), icon('add-circle-bold')];
    expect(names(searchIcons(list, 'gallery add'))).toEqual(['gallery-add-bold']);
    expect(names(searchIcons(list, 'gallery-add'))).toEqual(['gallery-add-bold']);
  });

  /**
   * Từ tiếng Việt chỉ để TRA, không đem SO: "lọc" bỏ dấu thành `loc`, đem so
   * thì khớp `lock`/`clock`/`block` (bản đầu của chính file này đã mắc).
   */
  it('"lọc" ra filter, KHÔNG ra lock/clock', () => {
    const list = [icon('filter-bold'), icon('lock-bold'), icon('clock-circle-bold')];
    expect(names(searchIcons(list, 'lọc'))).toEqual(['filter-bold']);
  });

  /** So đầu từ, không so chuỗi con — "pen" không được khớp `open`. */
  it('"pen" khớp pen/pencil, KHÔNG khớp folder-open', () => {
    const list = [icon('pen-bold'), icon('folder-open-bold'), icon('pencil')];
    expect(names(searchIcons(list, 'pen'))).toEqual(['pen-bold', 'pencil']);
  });

  it('gõ dở vẫn khớp đầu từ', () => {
    expect(names(searchIcons([icon('magnifer-bold'), icon('home')], 'magni'))).toEqual([
      'magnifer-bold',
    ]);
  });

  it('khớp nguyên văn xếp trên khớp qua đồng nghĩa', () => {
    const list = [icon('gallery'), icon('image-plus'), icon('image')];
    expect(names(searchIcons(list, 'image'))).toEqual(['image', 'image-plus', 'gallery']);
  });

  /** Đo thật: bản trước để `monitor-camera` và `map-point-search` lên đầu. */
  it('khớp đồng nghĩa ở TỪ ĐẦU tên xếp trước khớp ở từ sau', () => {
    expect(searchIcons(SOLAR, 'photo')[0].name).toMatch(/^(gallery|camera|image)/);
    expect(searchIcons(SOLAR, 'tìm kiếm')[0].name).toMatch(/^magnif/);
  });

  it('cụm tiếng Việt có trong bảng thành MỘT nhóm', () => {
    expect(searchGroups('hình ảnh')).toHaveLength(1);
    expect(searchGroups('gallery add')).toHaveLength(2);
  });

  /** Mọi từ đích phải là đầu một từ có THẬT trong ít nhất một bộ — không đoán tên. */
  it('không từ nào gõ phổ biến ra 0 ở cả solar lẫn olkit', () => {
    for (const q of ['ảnh', 'camera', 'người dùng', 'cài đặt', 'xoá', 'thư', 'lịch', 'tải xuống']) {
      const total = searchIcons(SOLAR, q).length + searchIcons(OLKIT, q).length;
      expect(total, `"${q}"`).toBeGreaterThan(0);
    }
  });
});

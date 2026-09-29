/**
 * Tìm icon trên trang `/icons`.
 *
 * ## Vì sao không so chuỗi trần
 *
 * Bản cũ chỉ `haystack.includes(query)`. Đo ngày 2026-09-28, ba cái hỏng:
 *
 * 1. **Không từ khoá.** Solar, lucide, mynaui có 0/12.057 mục khai `keywords` —
 *    chỉ còn tên để khớp. Gõ "photo" ở bộ solar ra 0, vì solar gọi ảnh là
 *    `gallery`, gọi kính lúp là `magnifer`. Nên cần bảng đồng nghĩa.
 * 2. **Cụm nhiều từ.** "gallery add" không khớp `gallery-add-bold` vì tên
 *    dùng gạch nối. Nên tách từ, mỗi từ phải khớp (VÀ), không so cả cụm.
 * 3. **Tiếng Việt.** Người dùng docs gõ "ảnh", "tìm kiếm". Nên bỏ dấu rồi tra
 *    bảng đồng nghĩa.
 *
 * ## So theo ĐẦU TỪ, không theo chuỗi con
 *
 * Tên icon tách thành từ (`alt-arrow-down` → alt · arrow · down); một lựa
 * chọn khớp khi có từ BẮT ĐẦU bằng nó. So chuỗi con thì "pen" khớp `open`,
 * "pin" khớp `spinner`, "lock" khớp `block` — kết quả rác lẫn vào đầu danh
 * sách. Gõ dở ("magni") vẫn khớp `magnifer` vì là đầu từ.
 */

export interface SearchableIcon {
  id: string;
  name: string;
  label: string;
  category: string;
  keywords?: string[];
}

interface SynonymGroup {
  /** Chuỗi xuất hiện trong TÊN icon thật của bốn bộ — đem đi so. */
  targets: string[];
  /** Từ người dùng hay gõ (đã bỏ dấu, cụm nối gạch) — CHỈ để tra, không đem so. */
  aliases: string[];
}

/**
 * Bảng đồng nghĩa.
 *
 * Tách `aliases` khỏi `targets` là bắt buộc: "lọc" bỏ dấu thành `loc`, đem đi
 * so thì khớp `lock`/`clock`/`block`. Từ tiếng Việt chỉ được TRA, không được SO.
 *
 * `targets` dùng đúng tên của từng bộ: solar viết `magnifer` (không phải
 * magnifier), gọi thư là `letter`, gọi thanh chỉnh là `tuning`.
 */
const SYNONYM_GROUPS: SynonymGroup[] = [
  {
    targets: ['image', 'gallery', 'photo', 'picture', 'camera'],
    aliases: ['photo', 'picture', 'pic', 'image', 'img', 'anh', 'hinh', 'hinh-anh', 'gallery'],
  },
  { targets: ['camera'], aliases: ['camera', 'may-anh', 'chup', 'chup-anh'] },
  { targets: ['video', 'film', 'clapperboard'], aliases: ['video', 'phim', 'film'] },
  {
    targets: ['user', 'account', 'profile', 'person'],
    aliases: ['user', 'nguoi', 'nguoi-dung', 'account', 'tai-khoan', 'profile', 'person'],
  },
  {
    targets: ['search', 'magnifer', 'magnifier'],
    aliases: ['search', 'tim-kiem', 'find', 'magnifier', 'magnifer'],
  },
  { targets: ['home', 'house'], aliases: ['home', 'nha', 'trang-chu', 'house'] },
  {
    targets: ['settings', 'setting', 'gear', 'cog', 'tuning'],
    aliases: ['settings', 'setting', 'cai-dat', 'gear', 'cog'],
  },
  { targets: ['trash', 'delete', 'remove'], aliases: ['delete', 'xoa', 'remove', 'trash'] },
  { targets: ['pen', 'pencil', 'edit'], aliases: ['edit', 'sua', 'chinh-sua', 'pen', 'pencil'] },
  { targets: ['close', 'cross', 'x'], aliases: ['close', 'dong', 'cross'] },
  { targets: ['add', 'plus'], aliases: ['add', 'them', 'plus'] },
  {
    targets: ['mail', 'letter', 'envelope', 'inbox'],
    aliases: ['mail', 'email', 'thu', 'letter', 'envelope'],
  },
  { targets: ['phone', 'smartphone', 'call'], aliases: ['phone', 'dien-thoai', 'call'] },
  { targets: ['calendar'], aliases: ['calendar', 'lich'] },
  {
    targets: ['clock', 'time', 'alarm', 'watch', 'hourglass'],
    aliases: ['clock', 'time', 'gio', 'dong-ho'],
  },
  { targets: ['star', 'heart'], aliases: ['star', 'sao', 'favorite', 'yeu-thich'] },
  { targets: ['bell', 'notification'], aliases: ['bell', 'thong-bao', 'notification'] },
  { targets: ['download'], aliases: ['download', 'tai-xuong'] },
  { targets: ['upload'], aliases: ['upload', 'tai-len'] },
  { targets: ['file', 'document'], aliases: ['file', 'tep', 'tai-lieu', 'document'] },
  { targets: ['folder'], aliases: ['folder', 'thu-muc'] },
  { targets: ['lock', 'shield'], aliases: ['lock', 'khoa', 'bao-mat'] },
  {
    targets: ['chart', 'graph', 'pie', 'diagram'],
    aliases: ['chart', 'bieu-do', 'thong-ke', 'graph'],
  },
  { targets: ['book', 'notebook'], aliases: ['book', 'sach'] },
  { targets: ['chat', 'message', 'dialog'], aliases: ['chat', 'tin-nhan', 'message'] },
  { targets: ['arrow'], aliases: ['arrow', 'mui-ten'] },
  { targets: ['check', 'tick'], aliases: ['check', 'tick'] },
  { targets: ['danger', 'warning', 'alert'], aliases: ['warning', 'canh-bao', 'alert'] },
  { targets: ['info'], aliases: ['info', 'thong-tin'] },
  { targets: ['music', 'audio', 'headphones'], aliases: ['music', 'nhac', 'audio'] },
  {
    targets: ['map', 'location', 'point', 'pin'],
    aliases: ['map', 'ban-do', 'location', 'vi-tri'],
  },
  {
    targets: ['wallet', 'card', 'money', 'dollar'],
    aliases: ['money', 'tien', 'thanh-toan', 'payment'],
  },
  { targets: ['cart', 'basket', 'bag'], aliases: ['cart', 'gio-hang'] },
  { targets: ['share'], aliases: ['share', 'chia-se'] },
  { targets: ['link'], aliases: ['link', 'lien-ket'] },
  { targets: ['filter', 'tuning'], aliases: ['filter', 'loc', 'bo-loc'] },
  { targets: ['menu', 'hamburger'], aliases: ['menu'] },
  { targets: ['eye', 'view'], aliases: ['eye', 'xem', 'view'] },
];

/** Từ tra → các từ đích (gộp khi một từ nằm ở nhiều nhóm). */
const SYNONYMS: ReadonlyMap<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  for (const { targets, aliases } of SYNONYM_GROUPS) {
    for (const alias of aliases) {
      map.set(alias, [...new Set([...(map.get(alias) ?? []), ...targets])]);
    }
  }
  return map;
})();

/** Chữ thường, bỏ dấu tiếng Việt, gạch nối/hai chấm/gạch dưới thành khoảng trắng. */
export function normalizeSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[:_\-/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Đổi câu tìm thành các NHÓM lựa chọn: icon khớp khi MỖI nhóm có ít nhất một
 * lựa chọn khớp đầu một từ trong tên.
 *
 * Cả cụm có trong bảng ("hình ảnh" → `hinh-anh`) thì cả cụm là một nhóm; không
 * thì mỗi từ một nhóm.
 *
 * Từ có trong bảng thì CHỈ dùng từ đích, không giữ từ gốc: gõ "lọc" → `loc`,
 * giữ lại thì `loc` khớp đầu từ `lock`. Từ tiếng Anh cần khớp chính nó thì đã
 * có sẵn trong `targets` của nhóm.
 */
export function searchGroups(query: string): string[][] {
  const words = normalizeSearch(query).split(' ').filter(Boolean);
  if (!words.length) return [];

  const phrase = words.join('-');
  if (words.length > 1 && SYNONYMS.has(phrase)) return [SYNONYMS.get(phrase)!];

  return words.map((w) => SYNONYMS.get(w) ?? [w]);
}

function wordsOf(icon: SearchableIcon): string[] {
  return normalizeSearch(
    `${icon.id} ${icon.label} ${icon.category} ${icon.keywords?.join(' ') ?? ''}`,
  ).split(' ');
}

/**
 * Điểm xếp hạng, nhỏ là lên trước:
 *
 * 0. tên — hoặc bí danh (từ khoá) — trùng hẳn điều người dùng gõ
 * 1. tên bắt đầu bằng điều người dùng gõ
 * 2. mọi từ gõ khớp nguyên văn đầu một từ trong tên
 * 3. khớp qua đồng nghĩa, ở TỪ ĐẦU của tên (`gallery-…` khi gõ "photo")
 * 4. khớp qua đồng nghĩa ở từ sau (`monitor-camera`)
 *
 * Bậc 3/4 có vì đo thật: gõ "photo" ở solar, `monitor-camera` đứng đầu; gõ
 * "tìm kiếm", `map-point-search` đứng trước kính lúp `magnifer`. Từ đầu của tên
 * icon là thứ nó LÀ; từ sau thường chỉ là phụ kiện.
 */
function rank(icon: SearchableIcon, typed: string[], groups: string[][]): number {
  const name = normalizeSearch(icon.name);
  const nameWords = name.split(' ');
  if (name === typed.join(' ')) return 0;
  // Bí danh (tên cũ trên Iconify, vd `magnifer-linear`) lưu thành từ khoá của icon gốc.
  if (icon.keywords?.some((k) => normalizeSearch(k) === typed.join(' '))) return 0;
  if (name.startsWith(typed.join(' '))) return 1;
  if (typed.every((t) => nameWords.some((w) => w.startsWith(t)))) return 2;
  if (groups.some((alts) => alts.some((a) => nameWords[0].startsWith(a)))) return 3;
  return 4;
}

const COLLECTION_PREFIXES = ['solar', 'lucide', 'mynaui', 'olkit'];

/**
 * Bỏ tên bộ đứng đầu câu tìm: người dùng dán nguyên tên trong code
 * (`solar:star-bold`, hằng `SOLAR_STAR_BOLD`), còn tên icon trong danh mục
 * KHÔNG có tiền tố (`star-bold`). Giữ lại thì bậc "trùng hẳn" không bao giờ
 * khớp — đo 2026-09-29: gõ `solar:star-bold` ra `star-2-bold` đầu, `star-bold`
 * không nằm trong 5 kết quả đầu. Chỉ bỏ khi còn từ phía sau: gõ trần "olkit"
 * vẫn là tìm chữ "olkit".
 */
export function stripCollectionPrefix(query: string): string {
  const words = normalizeSearch(query).split(' ').filter(Boolean);
  return words.length > 1 && COLLECTION_PREFIXES.includes(words[0])
    ? words.slice(1).join(' ')
    : words.join(' ');
}

/** Lọc và xếp hạng. Câu tìm rỗng → trả nguyên danh sách, giữ thứ tự gốc. */
export function searchIcons<T extends SearchableIcon>(icons: T[], rawQuery: string): T[] {
  const query = stripCollectionPrefix(rawQuery);
  const groups = searchGroups(query);
  if (!groups.length) return icons;

  const typed = normalizeSearch(query).split(' ').filter(Boolean);
  return icons
    .map((icon, index) => ({ icon, index, words: wordsOf(icon) }))
    .filter(({ words }) =>
      groups.every((alts) => alts.some((a) => words.some((w) => w.startsWith(a)))),
    )
    .map((x) => ({ ...x, score: rank(x.icon, typed, groups) }))
    .sort((a, b) => a.score - b.score || a.index - b.index)
    .map((x) => x.icon);
}

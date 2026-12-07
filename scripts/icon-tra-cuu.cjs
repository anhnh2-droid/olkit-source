/**
 * Tra tên icon Y NHƯ lúc chạy — dùng chung cho `check-icons.js` và
 * `gen-core-icons.mjs`.
 *
 * Từ đợt tách gói `@edmicro/olkit-icons` (137de3eb, a600fe18) không còn
 * `registries/<bộ>.registry.ts` để đọc khoá nữa. Tên icon được tra thế này:
 *
 * - `OlIconService.register()` lưu mỗi icon dưới nhiều biến thể khoá
 *   (snake, kebab, `bộ:tên`, bỏ tiền tố bộ, bỏ hậu tố `_linear`…);
 * - `getIconSync()` dựng danh sách ứng viên từ tên được gọi (kèm bí danh
 *   `ICON_ALIASES`, kèm tiền tố bộ khi tên trần) rồi tra trong khoá đã đăng ký
 *   và `CORE_ICONS`;
 * - app docs đặt `registryLoader` (src/app/app.config.ts) nạp
 *   `collections/<bộ>.json` và nở thêm khoá trước khi `register()`.
 *
 * Hai bản tra (ở service và ở đây) là hai bản sẽ lệch: sửa thuật toán trong
 * `icon.service.ts` hoặc loader trong `app.config.ts` thì sửa luôn file này.
 * Mẫu thử cuối file chặn trường hợp đọc hỏng.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const THU_MUC_ICON = path.join(GOC, 'projects/olkit-icons/src/lib/icon');
const BO = ['olkit', 'solar', 'mynaui', 'lucide'];
const HAU_TO_SNAKE = /_(linear|bold|broken|outline|bold_duotone|line_duotone)$/;
const HAU_TO_KEBAB = /-(linear|bold|broken|outline|bold-duotone|line-duotone)$/;

// Node ≥ 22.18 tự bỏ kiểu khi nạp .ts — hai file này chỉ có chú thích kiểu.
const { ICON_ALIASES } = require(path.join(THU_MUC_ICON, 'icon-aliases.ts'));
const { CORE_ICONS } = require(path.join(THU_MUC_ICON, 'core.icons.ts'));

/** Đúng `OlIconService.register()`: các khoá một icon được lưu dưới đó. */
function khoaDangKy(name) {
  const ra = [];
  const raw = name.trim();
  const rawLower = raw.toLowerCase();
  const snake = rawLower.replace(/[:\-]/g, '_');
  ra.push(rawLower, snake);
  const m = raw.match(/^(SOLAR|LUCIDE|MYNAUI|OLKIT)_(.+)$/i);
  if (m) {
    const inferred = `${m[1].toLowerCase()}_${m[2].toLowerCase()}`;
    ra.push(inferred, inferred.replace(/[:\-]/g, '_'));
  }
  const ck = (s) => {
    const x = s.match(/^(SOLAR|LUCIDE|MYNAUI|OLKIT)[:_](.+)$/i);
    return x ? `${x[1].toLowerCase()}:${x[2].toLowerCase().replace(/_/g, '-')}` : null;
  };
  if (ck(raw)) ra.push(ck(raw));
  if (ck(rawLower)) ra.push(ck(rawLower));
  for (const pfx of ['olkit_', 'lucide_', 'solar_', 'mynaui_']) {
    if (!snake.startsWith(pfx)) continue;
    const bareSnake = snake.slice(pfx.length);
    ra.push(bareSnake, bareSnake.replace(/_/g, '-'));
    const baseSnake = bareSnake.replace(HAU_TO_SNAKE, '');
    if (baseSnake !== bareSnake) ra.push(baseSnake, baseSnake.replace(/_/g, '-'));
    break;
  }
  if (rawLower.includes(':')) {
    const bareKebab = rawLower.split(':').pop();
    ra.push(bareKebab.replace(/-/g, '_'), bareKebab);
    const baseKebab = bareKebab.replace(HAU_TO_KEBAB, '');
    if (baseKebab !== bareKebab) ra.push(baseKebab.replace(/-/g, '_'), baseKebab);
  }
  return ra;
}

/** Đúng `getIconSync()`: danh sách ứng viên theo thứ tự ưu tiên. */
function ungVien(name) {
  let raw = name.trim().toLowerCase();
  raw = raw.replace(/^([a-z0-9_-]+):(?:\1:)+/i, '$1:');
  const snake = raw.replace(/[:\-]/g, '_');
  const c = [raw, snake];
  const alias = ICON_ALIASES[raw] || ICON_ALIASES[snake];
  if (alias) {
    const a = alias.toLowerCase();
    c.push(a, a.replace(/[:\-]/g, '_'));
  }
  const coTienTo = BO.some((b) => snake.startsWith(b + '_')) || raw.includes(':');
  if (!coTienTo) {
    c.push(`olkit_${snake}`, `olkit:${raw}`, `lucide_${snake}`, `lucide:${raw}`);
    c.push(`solar_${snake}`, `solar:${raw}`, `solar_${snake}_linear`);
    c.push(`mynaui_${snake}`, `mynaui:${raw}`);
  } else if (snake.startsWith('olkit_')) {
    const b = snake.slice(6);
    c.push(b, b.replace(/_/g, '-'));
  } else if (raw.startsWith('olkit:')) {
    const b = raw.slice(6);
    c.push(b, b.replace(/-/g, '_'));
  }
  return c;
}

/** Đúng loader của docs (`src/app/app.config.ts`): khoá JSON → các khoá đem `register()`. */
function khoaLoaderDocs(bo, khoa) {
  const cleanKey = khoa.replace(/[:\-]/g, '_');
  const kebab = khoa.replace(/_/g, '-');
  const ra = [`${bo}_${cleanKey}`, `${bo}:${kebab}`, `${bo}:${cleanKey}`, cleanKey, kebab];
  const baseKey = cleanKey.replace(HAU_TO_SNAKE, '');
  if (baseKey !== cleanKey) ra.push(baseKey, baseKey.replace(/_/g, '-'));
  return ra;
}

function docJsonBo(bo) {
  return JSON.parse(fs.readFileSync(path.join(THU_MUC_ICON, 'collections', `${bo}.json`), 'utf8'));
}

/** Tập khoá đã đăng ký từ một bảng tên → SVG (khoá tra được sau `register()`). */
function dangKy(tapKhoa, tenNguon) {
  for (const ten of tenNguon) for (const k of khoaDangKy(ten)) tapKhoa.add(k);
  return tapKhoa;
}

/** Tập khoá của APP KHÁCH không cấu hình gì: chỉ CORE_ICONS. */
function tapKhoaLoi() {
  const s = dangKy(new Set(), Object.keys(CORE_ICONS));
  for (const k of Object.keys(CORE_ICONS)) s.add(k);
  return s;
}

/** Tập khoá của APP DOCS: CORE_ICONS + cả bốn bộ JSON qua loader. */
function tapKhoaDocs() {
  const s = tapKhoaLoi();
  for (const bo of BO) {
    for (const khoa of Object.keys(docJsonBo(bo))) dangKy(s, khoaLoaderDocs(bo, khoa));
  }
  return s;
}

const traDuoc = (ten, tapKhoa) => ungVien(ten).some((c) => tapKhoa.has(c));

// Mẫu thử: thuật toán chép lệch hoặc đọc hỏng thì dừng, đừng in ĐẠT/HỎNG giả.
{
  const s = dangKy(new Set(), ['SOLAR_HOME_2_LINEAR']);
  const sai = ['home-2', 'home_2', 'solar:home-2-linear', 'home_2_linear'].filter(
    (t) => !traDuoc(t, s),
  );
  if (sai.length || traDuoc('home-3', s) || Object.keys(ICON_ALIASES).length < 20) {
    console.error(`SCRIPT HỎNG — icon-tra-cuu.cjs: mẫu thử sai (${sai.join(', ')})`);
    process.exit(2);
  }
}

module.exports = {
  BO,
  CORE_ICONS,
  ICON_ALIASES,
  THU_MUC_ICON,
  dangKy,
  docJsonBo,
  tapKhoaDocs,
  tapKhoaLoi,
  traDuoc,
  ungVien,
};

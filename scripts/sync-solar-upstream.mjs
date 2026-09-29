/**
 * Bổ sung icon Solar còn thiếu so với bản gốc trên Iconify.
 *
 * Chạy:  node scripts/sync-solar-upstream.mjs
 * Cần mạng (api.iconify.design). Chạy lại được: phần sinh nằm giữa hai mốc
 * đánh dấu trong registry và trong file riêng `added.icons.ts`, lần sau thay
 * nguyên phần đó.
 *
 * Đo 2026-09-29: Iconify có 8.706 icon Solar, registry có 7.759 — thiếu 1.158
 * tên (193 icon × kiểu nét), gồm `chevron-first`, `arrow-down-to-line`,
 * `table`, `kanban`, `file-code`, và cả `magnifer-*` (bản gốc có cả `magnifer`
 * lẫn `magnifier`). Người dùng chép tên từ trang Solar/Iconify tìm không ra.
 *
 * Sau khi chạy: `node scripts/khoi-phuc-catalog.js` đã được gọi sẵn trong đây
 * để thêm icon mới vào danh mục trang /icons, rồi `gen-registry-metadata.js`.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const COL = join(ROOT, 'projects/olkit/src/lib/icon/collections/solar');
const REG = join(ROOT, 'projects/olkit/src/lib/icon/registries/solar.registry.ts');
const ADDED = join(COL, 'added.icons.ts');
const CATALOG = join(ROOT, 'src/assets/iconify/solar/catalog.json');
const API = 'https://api.iconify.design';
const MARK_IMPORT = '// ── added.icons: sinh bởi scripts/sync-solar-upstream.mjs ──';
const MARK_ENTRIES = '  // ── added.icons: sinh bởi scripts/sync-solar-upstream.mjs ──';
const MARK_END = '// ── hết added.icons ──';
const STYLES = ['bold-duotone', 'line-duotone', 'bold', 'linear', 'broken', 'outline'];

const constName = (name) => 'SOLAR_' + name.toUpperCase().replace(/-/g, '_');
const svgOf = (body, w = 24, h = 24) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const styleOf = (name) => STYLES.find((s) => name.endsWith('-' + s)) ?? 'linear';
const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};

// 1. Danh sách gốc + nhóm
const coll = await getJson(`${API}/collection?prefix=solar`);
const categoryOf = new Map();
for (const [cat, list] of Object.entries(coll.categories ?? {}))
  for (const n of list) categoryOf.set(n, cat);
const upstream = [...new Set([...(coll.uncategorized ?? []), ...categoryOf.keys()])];

// 2. Registry hiện có — BỎ phần added cũ để lần chạy lại tính từ đầu
let reg = readFileSync(REG, 'utf8');
// Gỡ cả dòng trống trước khối: chèn lại thêm đúng một dòng, chạy lại không cộng dồn.
// Mốc import là chuỗi con của mốc khoá (khác 2 dấu cách đầu dòng) — gỡ khối
// KHOÁ trước, và mốc import phải đứng NGAY sau xuống dòng, không thì regex
// import ăn nhầm sang khối khoá.
reg = reg.replace(new RegExp(`\\n*${esc(MARK_ENTRIES)}[\\s\\S]*?  ${esc(MARK_END)}\\n`, 'g'), '\n');
reg = reg.replace(new RegExp(`\\n+${esc(MARK_IMPORT)}[\\s\\S]*?\\n${esc(MARK_END)}\\n`, 'g'), '\n');
const have = new Set([...reg.matchAll(/^  'solar:([^']+)':/gm)].map((m) => m[1]));
const missing = upstream.filter((n) => !have.has(n)).sort();
if (have.size < 7000) {
  console.error(`SCRIPT HỎNG — chỉ đọc được ${have.size} khoá solar trong registry.`);
  process.exit(2);
}

// 3. Tải SVG theo lô
const bodies = new Map();
const probe = ['star-bold', ...missing];
for (let i = 0; i < probe.length; i += 150) {
  const batch = probe.slice(i, i + 150);
  const data = await getJson(`${API}/solar.json?icons=${batch.join(',')}`);
  for (const n of batch) {
    const icon = data.icons?.[n];
    if (icon) bodies.set(n, svgOf(icon.body, icon.width ?? data.width, icon.height ?? data.height));
  }
}

// Đối chứng dương: SVG dựng từ Iconify phải KHỚP TỪNG KÝ TỰ bản đang có.
const ours = readdirSync(COL)
  .filter((f) => f.endsWith('.icons.ts'))
  .map((f) => readFileSync(join(COL, f), 'utf8').match(/export const SOLAR_STAR_BOLD = `([^`]*)`/)?.[1])
  .find(Boolean);
const star = bodies.get('star-bold');
if (!ours || ours !== star) {
  console.error('SCRIPT HỎNG — SVG dựng từ Iconify KHÁC định dạng SVG đang có (star-bold):');
  console.error('  có sẵn : ' + String(ours).slice(0, 120));
  console.error('  dựng ra: ' + String(star).slice(0, 120));
  process.exit(2);
}
const got = missing.filter((n) => bodies.has(n));

// 3b. Bí danh của bộ gốc (tên cũ Solar đã đổi, vd `magnifer-linear` → `magnifier-linear`,
// `4k-bold` → `four-k-bold`). Chỉ lấy bí danh THUẦN: có xoay/lật thì hằng gốc không vẽ đúng.
const aliasNames = Object.keys(coll.aliases ?? {});
const pureAliases = new Map();
for (let i = 0; i < aliasNames.length; i += 150) {
  const batch = aliasNames.slice(i, i + 150);
  const data = await getJson(`${API}/solar.json?icons=${batch.join(',')}`);
  for (const [name, a] of Object.entries(data.aliases ?? {})) {
    const extra = Object.keys(a).filter((k) => k !== 'parent');
    if (!extra.length) pureAliases.set(name, a.parent);
  }
}
const constOfKey = new Map(
  [...reg.matchAll(/^  'solar:([^']+)': \(\) => (SOLAR_[A-Z0-9_]+),/gm)].map((m) => [m[1], m[2]]),
);
for (const n of got) constOfKey.set(n, constName(n));
const aliasEntries = [...pureAliases]
  .filter(([alias, parent]) => !constOfKey.has(alias) && constOfKey.has(parent))
  .sort(([a], [b]) => a.localeCompare(b));
const lost = missing.filter((n) => !bodies.has(n));
if (lost.length) console.warn(`Cảnh báo: ${lost.length} tên không tải được SVG: ${lost.slice(0, 10)}`);

// 4. added.icons.ts
const header = `/**
 * Solar Icons - bổ sung từ Iconify (icon Solar thêm sau lần nhập ban đầu).
 * Sinh bởi scripts/sync-solar-upstream.mjs — đừng sửa tay.
 */
`;
writeFileSync(
  ADDED,
  header +
    got.map((n) => `\nexport const ${constName(n)} = \`${bodies.get(n)}\`;\n`).join(''),
);
const indexFile = join(COL, 'index.ts');
const index = readFileSync(indexFile, 'utf8');
if (!index.includes("'./added.icons'")) writeFileSync(indexFile, index.trimEnd() + "\nexport * from './added.icons';\n");

// 5. Registry: import + khoá
const importBlock = `${MARK_IMPORT}\nimport {\n${got.map((n) => `  ${constName(n)},`).join('\n')}\n} from '../collections/solar/added.icons';\n${MARK_END}\n`;
const entryLines = [
  ...got.map((n) => `  'solar:${n}': () => ${constName(n)},`),
  ...aliasEntries.map(([alias, parent]) => `  'solar:${alias}': () => ${constOfKey.get(parent)},`),
];
const entryBlock = `${MARK_ENTRIES}\n${entryLines.join('\n')}\n  ${MARK_END}\n`;
reg = reg.replace(/\nexport const SOLAR_ICONS_REGISTRY/, `\n${importBlock}\nexport const SOLAR_ICONS_REGISTRY`);
const end = reg.lastIndexOf('\n};');
reg = reg.slice(0, end + 1) + entryBlock + reg.slice(end + 1);
// Chuẩn hoá khoảng trắng quanh hai mốc: lần chạy đầu và lần chạy lại phải ra y hệt.
reg = reg
  .replace(new RegExp(`\\n+(${esc(MARK_IMPORT)})`), '\n\n$1')
  .replace(new RegExp(`\\n+(${esc(MARK_ENTRIES)})`), '\n$1');
writeFileSync(REG, reg);

// 6. Danh mục trang /icons: dựng catalog từ metadata, thêm mục mới, sinh lại metadata
execFileSync('node', ['scripts/khoi-phuc-catalog.js'], { stdio: 'inherit' });
const catalog = JSON.parse(readFileSync(CATALOG, 'utf8'));
const inCatalog = new Set(catalog.icons.map((i) => i.name));
for (const n of got)
  if (!inCatalog.has(n))
    catalog.icons.push({ name: n, category: categoryOf.get(n) ?? 'UI', style: styleOf(n) });
// Bí danh = từ khoá của icon gốc: gõ "magnifer" ra `magnifier-linear`, không sinh ô trùng.
const byName = new Map(catalog.icons.map((i) => [i.name, i]));
for (const [alias, parent] of aliasEntries) {
  const target = byName.get(parent);
  if (!target) continue;
  target.keywords = [...new Set([...(target.keywords ?? []), alias])].sort();
}
// KHÔNG sắp lại cả danh mục: giữ thứ tự cũ, icon mới nối cuối (theo tên) — diff chỉ là phần thêm.
catalog.total = catalog.icons.length;
writeFileSync(CATALOG, JSON.stringify(catalog, null, 2) + '\n');
execFileSync('node', ['scripts/gen-registry-metadata.js'], { stdio: 'inherit' });

execFileSync('npx', ['prettier', '--write', ADDED, indexFile, REG], { stdio: 'ignore' });
console.log(
  `Bổ sung ${got.length} icon Solar (thiếu ${missing.length}) + ${aliasEntries.length}/${aliasNames.length} bí danh · registry ${have.size} → ${have.size + got.length + aliasEntries.length} khoá · danh mục ${catalog.total}`,
);

function esc(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

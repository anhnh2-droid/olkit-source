/**
 * Guard BỘ ICON LÕI — `projects/olkit-icons/src/lib/icon/core.icons.ts`.
 *
 * Chạy:  npx tsx scripts/gen-core-icons.mjs --check  (guard: icon thư viện tự vẽ có trong lõi?)
 *        npx tsx scripts/gen-core-icons.mjs          (bổ sung icon còn thiếu vào lõi)
 *
 * ## Vì sao cần
 *
 * Component tự vẽ vài chục icon (mũi tên, ✕, ✓, kính lúp, lịch…). App khách
 * không đặt `registryLoader` như app docs, nên icon nào component dùng mà
 * KHÔNG có trong `CORE_ICONS` (và component không tự `provideOlIcons`) thì
 * hiện ô trống — không lỗi build, không lỗi lúc chạy, chỉ một cảnh báo console.
 * App docs nạp đủ bốn bộ JSON nên không bao giờ thấy lỗi này.
 *
 * ## Đổi từ đợt tách gói `@edmicro/olkit-icons` (137de3eb, a600fe18)
 *
 * Bản cũ SINH LẠI cả file từ `registries/<bộ>.registry.ts` và so từng byte.
 * Từ khi tách gói, registry không còn, `core.icons.ts` được biên tập tay (khoá
 * snake_case, thêm khoá `solar_*_linear`), và đường `projects/olkit/src/lib/icon`
 * không còn — guard chết ENOENT mà không ai thấy. Nay guard kiểm điều thực sự
 * quan trọng: mọi tên icon thư viện gọi đều TRA RA được theo đúng thuật toán của
 * `OlIconService` chỉ với `CORE_ICONS` + icon component tự cấp
 * (`provideOlIcons({...})` trong cùng file component). Chế độ ghi chỉ THÊM khoá
 * thiếu (SVG lấy từ `collections/<bộ>.json`), không đụng khoá đang có.
 *
 * Danh sách lượt gọi lấy từ `check-icons.js --lib-calls` (bộ quét có mẫu thử);
 * thuật toán tra ở `scripts/icon-tra-cuu.cjs`.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import prettier from 'prettier';

const require = createRequire(import.meta.url);
const {
  BO,
  dangKy,
  docJsonBo,
  tapKhoaLoi,
  THU_MUC_ICON,
  traDuoc,
  ungVien,
} = require('./icon-tra-cuu.cjs');

const ROOT = process.cwd();
const OUT = join(THU_MUC_ICON, 'core.icons.ts');
const CHECK = process.argv.includes('--check');

const calls = JSON.parse(
  execFileSync('node', ['scripts/check-icons.js', '--lib-calls'], { encoding: 'utf8' }),
);
// Đối chứng dương: tên thư viện chắc chắn dùng phải có mặt.
const names = new Set(calls.map((c) => c.ten));
for (const must of ['close', 'check', 'chevron-down', 'magnifer']) {
  if (!names.has(must)) {
    console.error(`SCRIPT HỎNG — danh sách tên thư viện thiếu "${must}".`);
    process.exit(2);
  }
}

/** Khoá icon component tự cấp bằng `provideOlIcons({...})` trong file .ts của nó. */
const provided = new Map();
function providedKeys(file) {
  const ts = join(ROOT, file.replace(/\.html$/, '.ts'));
  if (provided.has(ts)) return provided.get(ts);
  const keys = new Set();
  if (existsSync(ts)) {
    const src = readFileSync(ts, 'utf8');
    for (const block of src.matchAll(/provideOlIcons\(\{([\s\S]*?)\}\)/g)) {
      const names = [...block[1].matchAll(/^\s*(?:'([^']+)'|([A-Za-z_$][\w$]*))\s*[:,]/gm)].map(
        (m) => m[1] ?? m[2],
      );
      dangKy(keys, names);
    }
  }
  provided.set(ts, keys);
  return keys;
}

const core = tapKhoaLoi();
const missing = new Map();
for (const c of calls) {
  if (traDuoc(c.ten, core) || traDuoc(c.ten, providedKeys(c.file))) continue;
  if (!missing.has(c.ten)) missing.set(c.ten, []);
  missing.get(c.ten).push(c.file);
}

// Đối chứng dương cho bộ đọc `provideOlIcons`: đọc hỏng thì mọi icon tự cấp
// thành "thiếu", hoặc tệ hơn, khoá rác lọt vào làm guard xanh giả.
const selectKeys = providedKeys('projects/olkit/select/src/select.component.ts');
if (!traDuoc('magnifier', selectKeys) || traDuoc('ten-icon-khong-co-that', selectKeys)) {
  console.error('SCRIPT HỎNG — không đọc đúng `provideOlIcons({...})` của ol-select.');
  process.exit(2);
}

if (CHECK) {
  if (missing.size) {
    console.error(
      `KHÔNG ĐẠT: ${missing.size} icon thư viện dùng nhưng app khách không tra ra (thiếu trong CORE_ICONS):`,
    );
    for (const [ten, files] of missing)
      console.error(`  ${ten}  ← ${[...new Set(files)].join(', ')}`);
    console.error('  Sửa: npx tsx scripts/gen-core-icons.mjs  (thêm SVG từ collections/<bộ>.json)');
    process.exit(1);
  }
  console.log(
    `ĐẠT: ${names.size} tên icon thư viện dùng đều tra ra từ CORE_ICONS hoặc provideOlIcons cục bộ.`,
  );
  process.exit(0);
}

if (!missing.size) {
  console.log('Lõi đã đủ — không ghi gì.');
  process.exit(0);
}

/** Tìm SVG cho một tên trong bốn bộ JSON, theo thứ tự ứng viên của service. */
const json = Object.fromEntries(BO.map((b) => [b, docJsonBo(b)]));
function findSvg(ten) {
  for (const cand of ungVien(ten)) {
    const m = cand.match(/^(olkit|solar|mynaui|lucide)[:_](.+)$/);
    const sets = m ? [m[1]] : BO;
    const bare = (m ? m[2] : cand).replace(/-/g, '_');
    for (const b of sets) if (json[b][bare]) return json[b][bare];
  }
  return null;
}

let src = readFileSync(OUT, 'utf8');
const added = [];
for (const ten of missing.keys()) {
  const svg = findSvg(ten);
  if (!svg) {
    console.error(`HỎNG: "${ten}" không có trong bộ JSON nào — sửa tên ở component.`);
    process.exit(1);
  }
  const key = ten.toLowerCase().replace(/[:\-]/g, '_');
  src = src.replace(/\n\};\s*$/, `\n  ${JSON.stringify(key)}: ${JSON.stringify(svg)},\n};\n`);
  added.push(key);
}
writeFileSync(
  OUT,
  await prettier.format(src, { ...(await prettier.resolveConfig(OUT)), filepath: OUT }),
);
console.log(`Thêm ${added.length} icon vào ${OUT}: ${added.join(', ')}`);

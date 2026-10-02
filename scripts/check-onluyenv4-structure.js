#!/usr/bin/env node
/**
 * Gác CẤU TRÚC thư mục của `src/app/modules/onluyenv4/`.
 *
 * Luật đầy đủ: `src/app/modules/onluyenv4/docs/structure.md` mục 2–3. Guard
 * này biến luật thành phép kiểm máy làm được, để chỗ đặt một file KHÔNG còn
 * tuỳ cảm nhận người viết ("logic", "dữ liệu"…) — đợt 2026-10-02 đã phải dời
 * hơn 40 file vì mỗi lần một người chia một kiểu.
 *
 * ## Năm luật được kiểm
 *
 * 1. **Bộ ba component.** Mọi file có `@Component(` nằm trong thư mục cùng
 *    tên (`<tên>/<tên>.component.ts`, hoặc `<tên>/<tên>.ts` cho màn cha chỉ
 *    có router-outlet), có `.html` và `.spec.ts` cùng tên, không `template:`
 *    inline. `.css` thứ tư được phép. Ngoại lệ duy nhất: khung app
 *    `layouts/layout.component.*` ở gốc `layouts/` (như `demo-v4/layouts/layout.ts`).
 * 2. **Thư mục giao diện chỉ có component.** Trong `modules/`, `layouts/`,
 *    `components/` không có thư mục `components|data|models|services|stores|
 *    functions|shared|pages`, không file nào khác ngoài bộ ba (+ `.css`) và
 *    `*.routes.ts` (chỉ trong `modules/`).
 * 3. **`common/` xếp theo NỘI DUNG file** — xét theo thứ tự, gặp đâu dừng đó:
 *      guard (`CanMatchFn` / `CanActivateFn` / `CanDeactivateFn`) → `auth/`
 *      `@Injectable` tên `*.store.ts`                         → `common/stores/`
 *      `@Injectable` tên `*.service.ts`                       → `common/services/`
 *      import file `.json`                                    → `common/data/`
 *      export hàm                                             → `common/functions/`
 *      chỉ kiểu / hằng                                        → `common/models/`
 * 4. **Có spec cạnh file** cho mọi file trong `functions/ services/ stores/
 *    auth/`, và file `data/` có export hàm.
 * 5. **Phụ thuộc một chiều** `common → auth → components → layouts → modules`:
 *    file chỉ import từ tầng của mình hoặc tầng dưới. Kiểu dùng ở file khác
 *    phải khai ở `common/models/` — không lấy kiểu từ file hàm/service/guard.
 *    Spec được miễn cả hai: spec chỉ kiểm, không phải tầng của ứng dụng.
 *
 * ## Đối chứng dương
 *
 * Trước khi quét, bộ xếp loại (luật 3) chạy trên mẫu nguồn có đáp án sẵn —
 * sai một mẫu là guard tự đỏ, không báo "ĐẠT" trên một bộ xếp loại hỏng.
 */
const fs = require('fs');
const path = require('path');

const ROOT = 'src/app/modules/onluyenv4';
const UI_DIRS = ['modules', 'layouts', 'components'];
const COMMON_DIRS = ['data', 'functions', 'models', 'services', 'stores'];
const FORBIDDEN_UI_SUBDIRS = new Set([
  'components',
  'data',
  'models',
  'services',
  'stores',
  'functions',
  'shared',
  'pages',
]);
/** Thư mục gốc giao diện → tên component được đặt thẳng ở đó (khung app). */
const ROOT_COMPONENT = { layouts: 'layout' };
/** Tầng phụ thuộc — số nhỏ là tầng dưới. File gốc `onluyenv4.routes.ts` ở trên cùng. */
const LAYERS = { common: 0, auth: 1, components: 2, layouts: 3, modules: 4 };

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out);
    else out.push(f);
  }
  return out;
}

/** Bỏ chú thích, giữ độ dài để số dòng không lệch. */
function stripComments(s) {
  return s
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"`])\/\/[^\n]*/g, (m) => m.replace(/[^\n]/g, ' '));
}

/** Luật 3: thư mục ĐÚNG của một file `.ts` trong `common/` hoặc `auth/`. */
function expectedHome(fileName, source) {
  const s = stripComments(source);
  if (/\b(CanMatchFn|CanActivateFn|CanDeactivateFn|CanActivateChildFn)\b/.test(s)) return 'auth';
  if (/@Injectable\s*\(/.test(s)) {
    if (fileName.endsWith('.store.ts')) return 'common/stores';
    if (fileName.endsWith('.service.ts')) return 'common/services';
    return 'common/(services|stores) — đặt tên *.service.ts hoặc *.store.ts';
  }
  if (/from\s+['"][^'"]+\.json['"]/.test(s)) return 'common/data';
  if (
    /^export\s+(async\s+)?function\b/m.test(s) ||
    /^export\s+const\s+\w+\s*=\s*(async\s*)?\(/m.test(s)
  )
    return 'common/functions';
  return 'common/models';
}

/** Đối chứng dương cho bộ xếp loại. */
function selfTest() {
  const samples = [
    ['a.guard.ts', 'export const g: CanMatchFn = () => true;', 'auth'],
    ['a.store.ts', "@Injectable({ providedIn: 'root' })\nexport class A {}", 'common/stores'],
    ['a.service.ts', "@Injectable({ providedIn: 'root' })\nexport class A {}", 'common/services'],
    ['a-data.ts', "import X from './a.json';\nexport const A = X;", 'common/data'],
    ['a-builder.ts', "import X from './a.json';\nexport function build() {}", 'common/data'],
    ['a-format.ts', "export function format(x: number) { return ''; }", 'common/functions'],
    ['a.ts', 'export const f = (x: number) => x;', 'common/functions'],
    ['a.types.ts', 'export interface A { x: number }\nexport type B = 1;', 'common/models'],
    [
      'a.ts',
      '// export function trong chú thích không tính\nexport const A = { x: 1 };',
      'common/models',
    ],
  ];
  const wrong = samples.filter(([n, s, want]) => expectedHome(n, s) !== want);
  if (wrong.length) {
    console.error('KHÔNG ĐẠT: bộ xếp loại sai trên mẫu đối chứng:');
    for (const [n, , want] of wrong) console.error(`  ${n}: muốn ${want}`);
    process.exit(1);
  }
  return samples.length;
}

/** Đường dẫn import tương đối → file `.ts` thật (hoặc null). */
function resolveImport(fromFile, spec) {
  if (!spec.startsWith('.')) return null;
  const base = path.normalize(path.join(path.dirname(fromFile), spec));
  for (const c of [base, base + '.ts', path.join(base, 'index.ts')]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
}

function layerOf(file) {
  const top = path.relative(ROOT, file).split(path.sep)[0];
  return top in LAYERS ? LAYERS[top] : null;
}

const positives = selfTest();
const errors = [];
const all = walk(ROOT).filter((f) => !f.includes(`${path.sep}docs${path.sep}`));
const tsFiles = all.filter((f) => f.endsWith('.ts'));
const rel = (f) => path.relative(ROOT, f);

// ── Luật 1: bộ ba component ──────────────────────────────────────────────
let components = 0;
for (const f of tsFiles) {
  if (f.endsWith('.spec.ts')) continue;
  const src = fs.readFileSync(f, 'utf8');
  if (!/@Component\s*\(/.test(stripComments(src))) continue;
  components++;
  const top = rel(f).split(path.sep)[0];
  const atRoot = path.dirname(rel(f)) === top;
  const dirName = atRoot ? (ROOT_COMPONENT[top] ?? top) : path.basename(path.dirname(f));
  const base = path.basename(f, '.ts');
  if (!UI_DIRS.includes(top))
    errors.push(`${rel(f)}: component phải nằm trong modules/ layouts/ components/`);
  if (base !== `${dirName}.component` && base !== dirName)
    errors.push(`${rel(f)}: tên file phải là ${dirName}.component.ts (trùng tên thư mục)`);
  const stem = f.slice(0, -3);
  if (!fs.existsSync(stem + '.html')) errors.push(`${rel(f)}: thiếu ${path.basename(stem)}.html`);
  if (!fs.existsSync(stem + '.spec.ts'))
    errors.push(`${rel(f)}: thiếu ${path.basename(stem)}.spec.ts`);
  if (/\btemplate\s*:\s*[`'"]/.test(stripComments(src)))
    errors.push(`${rel(f)}: không viết template inline — tách ra .html`);
}

// ── Luật 2: thư mục giao diện chỉ có component ───────────────────────────
for (const top of UI_DIRS) {
  const dir = path.join(ROOT, top);
  if (!fs.existsSync(dir)) continue;
  for (const f of walk(dir)) {
    const parts = path.relative(dir, f).split(path.sep);
    const bad = parts.slice(0, -1).find((p) => FORBIDDEN_UI_SUBDIRS.has(p));
    if (bad) {
      errors.push(
        `${rel(f)}: không có thư mục ${bad}/ trong ${top}/ — kiểu, JSON, hàm, service vào common/`,
      );
      continue;
    }
    const name = path.basename(f);
    const dirName =
      parts.length === 1 ? (ROOT_COMPONENT[top] ?? top) : path.basename(path.dirname(f));
    const isTrio = new RegExp(
      `^${dirName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\.component)?\\.(ts|html|css|spec\\.ts)$`,
    ).test(name);
    const isRoutes = top === 'modules' && name.endsWith('.routes.ts');
    if (!isTrio && !isRoutes)
      errors.push(
        `${rel(f)}: thư mục giao diện chỉ chứa bộ ba của chính nó — xếp file này theo luật 3 vào common/ hoặc auth/`,
      );
  }
}

// ── Luật 3 + 4: common/ và auth/ ─────────────────────────────────────────
for (const f of all) {
  const r = rel(f);
  const top = r.split(path.sep)[0];
  if (top !== 'common' && top !== 'auth') continue;
  const parts = r.split(path.sep);
  if (top === 'common' && (parts.length !== 3 || !COMMON_DIRS.includes(parts[1]))) {
    errors.push(`${r}: common/ chỉ có thư mục con ${COMMON_DIRS.join(' · ')}, không lồng sâu hơn`);
    continue;
  }
  if (f.endsWith('.json')) {
    if (parts[1] !== 'data') errors.push(`${r}: file JSON chỉ nằm ở common/data/`);
    continue;
  }
  if (!f.endsWith('.ts') || f.endsWith('.spec.ts')) {
    if (!f.endsWith('.spec.ts'))
      errors.push(`${r}: common/ và auth/ chỉ chứa .ts (+ .json ở data/)`);
    continue;
  }
  const src = fs.readFileSync(f, 'utf8');
  const want = expectedHome(path.basename(f), src);
  const actual = top === 'auth' ? 'auth' : `common/${parts[1]}`;
  if (want !== actual) errors.push(`${r}: theo nội dung thì thuộc ${want}/ (đang ở ${actual}/)`);

  const needsSpec =
    ['common/functions', 'common/services', 'common/stores', 'auth'].includes(actual) ||
    (actual === 'common/data' && /^export\s+(async\s+)?function\b/m.test(stripComments(src)));
  if (needsSpec && !fs.existsSync(f.slice(0, -3) + '.spec.ts'))
    errors.push(`${r}: thiếu ${path.basename(f, '.ts')}.spec.ts cạnh file`);
}

// ── Luật 5: phụ thuộc một chiều + kiểu dùng chung ở models/ ──────────────
const exportedTypes = new Map();
for (const f of tsFiles) {
  const r = rel(f);
  if (f.endsWith('.spec.ts') || !/^(common|auth)\//.test(r) || r.startsWith('common/models/'))
    continue;
  const names = [
    ...stripComments(fs.readFileSync(f, 'utf8')).matchAll(
      /^export\s+(?:interface|type|enum)\s+(\w+)/gm,
    ),
  ].map((m) => m[1]);
  if (names.length) exportedTypes.set(path.normalize(f), new Set(names));
}
for (const f of tsFiles) {
  if (f.endsWith('.spec.ts')) continue;
  const src = stripComments(fs.readFileSync(f, 'utf8'));
  const fromLayer = layerOf(f);
  for (const m of src.matchAll(
    /(?:import|export)\s+(?:type\s+)?([\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g,
  )) {
    const target = resolveImport(f, m[2]);
    if (!target) continue;
    const toLayer = layerOf(target);
    if (fromLayer !== null && toLayer !== null && toLayer > fromLayer)
      errors.push(
        `${rel(f)}: import ngược tầng từ ${rel(target)} (common → auth → components → layouts → modules)`,
      );
    const types = exportedTypes.get(path.normalize(target));
    if (!types || path.normalize(target) === path.normalize(f)) continue;
    const named = (m[1].match(/\{([\s\S]*)\}/)?.[1] ?? '')
      .split(',')
      .map(
        (x) =>
          x
            .replace(/\btype\b/, '')
            .trim()
            .split(/\s+as\s+/)[0],
      )
      .filter(Boolean);
    for (const n of named) {
      if (types.has(n))
        errors.push(
          `${rel(f)}: kiểu ${n} lấy từ ${rel(target)} — kiểu dùng ở file khác phải khai ở common/models/*.types.ts`,
        );
    }
  }
}

console.log(
  `Đối chứng dương ${positives}/${positives} · quét ${tsFiles.length} file .ts · ${components} component`,
);
if (components === 0) {
  console.error('KHÔNG ĐẠT: không tìm thấy component nào — đường dẫn quét hỏng.');
  process.exit(1);
}
if (errors.length) {
  console.error(`\nKHÔNG ĐẠT: ${errors.length} chỗ lệch cấu trúc onluyenv4\n`);
  for (const e of errors) console.error('  ' + e);
  console.error('\nLuật: src/app/modules/onluyenv4/docs/structure.md mục 2–3.');
  process.exit(1);
}
console.log(
  'ĐẠT: cấu trúc onluyenv4 đúng luật (bộ ba, thư mục giao diện, xếp common/ theo nội dung, spec, phụ thuộc một chiều).',
);

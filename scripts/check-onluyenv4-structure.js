#!/usr/bin/env node
/**
 * Gác CẤU TRÚC thư mục của `src/app/modules/onluyenv4/`.
 *
 * Luật đầy đủ: `src/app/modules/onluyenv4/docs/structure.md` mục 2–3. Guard
 * này biến luật thành phép kiểm máy làm được, để chỗ đặt một file KHÔNG còn
 * tuỳ cảm nhận người viết — đợt 2026-10-02 đã phải dời hơn 40 file, đợt
 * 2026-10-05 dời cả cây sang `core/ shared/ layouts/ features/`.
 *
 * ## Cây gốc
 *
 *   core/{data,services,guards,interceptors}/   shared/{components,directives,pipes,models,utils}/
 *   layouts/<khung>/   features/<x>/{<x>.routes.ts, pages/, components/}
 *   environments/   onluyenv4.routes.ts   CLAUDE.md   docs/
 *
 * ## Năm luật được kiểm
 *
 * 1. **Bộ ba component tên trần.** Mọi file có `@Component(` là
 *    `<tên>/<tên>.ts`, có `<tên>.html` và `<tên>.spec.ts` cạnh, không
 *    `template:` inline. `.css` thứ tư được phép. Chỉ nằm trong
 *    `shared/components/`, `layouts/`, `features/`.
 * 2. **Thư mục giao diện chỉ có component.** `features/<x>/` chỉ có
 *    `*.routes.ts`, `pages/`, `components/`. Mỗi thư mục component chỉ chứa
 *    bộ ba của chính nó và thư mục component con — không thư mục
 *    `components|pages|data|models|services|utils|…` lồng bên trong.
 * 3. **File không phải component xếp theo NỘI DUNG** — xét theo thứ tự, gặp đâu dừng đó:
 *      guard (`CanMatchFn` / `CanActivateFn` / `CanDeactivateFn`) → `core/guards/`
 *      `HttpInterceptorFn`                                    → `core/interceptors/`
 *      `@Pipe`                                                → `shared/pipes/`
 *      `@Directive`                                           → `shared/directives/`
 *      `@Injectable` tên `*.service.ts` / `*.store.ts`        → `core/services/`
 *      import file `.json`                                    → `core/data/`
 *      export hàm                                             → `shared/utils/`
 *      chỉ kiểu / hằng                                        → `shared/models/`
 *    (`environments/environment*.ts` chỉ chứa hằng.)
 * 4. **Có spec cạnh file** cho mọi file trong `shared/utils`, `core/services`,
 *    `core/guards`, `core/interceptors`, `shared/pipes`, `shared/directives`,
 *    và file `core/data/` có export hàm.
 * 5. **Phụ thuộc một chiều**, tầng thấp → cao:
 *    `shared/models`·`environments` → `shared/utils` → `core/data` →
 *    `core/services` → `core/guards`·`core/interceptors` →
 *    `shared/components|directives|pipes` → `layouts` → `features`.
 *    File chỉ import từ tầng của mình hoặc tầng dưới. Kiểu dùng ở file khác
 *    phải khai ở `shared/models/` — không lấy kiểu từ file hàm/service/guard.
 *    Spec được miễn: spec chỉ kiểm, không phải tầng của ứng dụng.
 *
 * ## Đối chứng dương
 *
 * Trước khi quét, bộ xếp loại (luật 3) chạy trên mẫu nguồn có đáp án sẵn —
 * sai một mẫu là guard tự đỏ, không báo "ĐẠT" trên một bộ xếp loại hỏng.
 */
const fs = require('fs');
const path = require('path');

const ROOT = process.env.ONLUYENV4_ROOT || 'src/app/modules/onluyenv4';

/** Mục được phép ở gốc module. */
const ROOT_ENTRIES = new Set([
  'core',
  'shared',
  'layouts',
  'features',
  'environments',
  'docs',
  'onluyenv4.routes.ts',
  'CLAUDE.md',
]);
/** Thư mục không phải giao diện — mỗi cái một loại nội dung (luật 3). */
const NON_UI = [
  'core/data',
  'core/services',
  'core/guards',
  'core/interceptors',
  'shared/models',
  'shared/utils',
  'shared/pipes',
  'shared/directives',
];
/** Thư mục giao diện — chỉ chứa component. */
const UI = ['shared/components', 'layouts', 'features'];
const SUBDIRS = {
  core: ['data', 'services', 'guards', 'interceptors'],
  shared: ['components', 'directives', 'pipes', 'models', 'utils'],
};
/** Tên thư mục cấm lồng trong một thư mục component. */
const FORBIDDEN_NESTED = new Set([
  'components',
  'pages',
  'data',
  'models',
  'services',
  'stores',
  'functions',
  'utils',
  'shared',
  'core',
  'guards',
  'interceptors',
  'pipes',
  'directives',
]);
/** Tầng phụ thuộc — số nhỏ là tầng dưới. `onluyenv4.routes.ts` ở trên cùng. */
const LAYERS = [
  ['shared/models', 0],
  ['environments', 0],
  ['shared/utils', 1],
  ['core/data', 2],
  ['core/services', 3],
  ['core/guards', 4],
  ['core/interceptors', 4],
  ['shared/components', 5],
  ['shared/directives', 5],
  ['shared/pipes', 5],
  ['layouts', 6],
  ['features', 7],
];
const LAYER_TEXT =
  'shared/models → shared/utils → core/data → core/services → core/guards|interceptors → shared/components → layouts → features';
const NEEDS_SPEC = new Set([
  'shared/utils',
  'core/services',
  'core/guards',
  'core/interceptors',
  'shared/pipes',
  'shared/directives',
]);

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

/** Luật 3: thư mục ĐÚNG của một file `.ts` không phải component. */
function expectedHome(fileName, source) {
  const s = stripComments(source);
  if (/\b(CanMatchFn|CanActivateFn|CanDeactivateFn|CanActivateChildFn)\b/.test(s))
    return 'core/guards';
  if (/\bHttpInterceptorFn\b/.test(s)) return 'core/interceptors';
  if (/@Pipe\s*\(/.test(s)) return 'shared/pipes';
  if (/@Directive\s*\(/.test(s)) return 'shared/directives';
  if (/@Injectable\s*\(/.test(s)) {
    if (fileName.endsWith('.store.ts') || fileName.endsWith('.service.ts')) return 'core/services';
    return 'core/services — đặt tên *.service.ts hoặc *.store.ts';
  }
  // Đọc JSON: import tĩnh `from './x.json'` hoặc nạp lười `import('./x.json')`.
  if (/(from\s+|import\s*\(\s*)['"][^'"]+\.json['"]/.test(s)) return 'core/data';
  if (
    /^export\s+(async\s+)?function\b/m.test(s) ||
    /^export\s+const\s+\w+\s*=\s*(async\s*)?\(/m.test(s)
  )
    return 'shared/utils';
  return 'shared/models';
}

/**
 * Luật 2b: `layouts/<khung>/…/menus/` — dữ liệu menu đặt CẠNH sidebar (người
 * dùng chọn 2026-10-06). Chỉ chứa hằng/kiểu (cùng loại `shared/models`) và
 * spec; component, hàm, service, JSON vẫn xếp theo luật 3. Trả lỗi hoặc null.
 */
function menusFileError(fileName, source) {
  if (fileName.endsWith('.spec.ts')) return null;
  if (!fileName.endsWith('.ts')) return 'menus/ chỉ chứa .ts';
  if (/@Component\s*\(/.test(stripComments(source))) return 'menus/ không chứa component';
  const home = expectedHome(fileName, source);
  return home === 'shared/models' ? null : `menus/ chỉ chứa hằng/kiểu — file này thuộc ${home}/`;
}

/** Đối chứng dương cho bộ xếp loại. */
function selfTest() {
  const samples = [
    ['a.guard.ts', 'export const g: CanMatchFn = () => true;', 'core/guards'],
    [
      'a.interceptor.ts',
      'export const i: HttpInterceptorFn = (req, next) => next(req);',
      'core/interceptors',
    ],
    ['a.pipe.ts', "@Pipe({ name: 'a' })\nexport class A {}", 'shared/pipes'],
    ['a.directive.ts', "@Directive({ selector: '[a]' })\nexport class A {}", 'shared/directives'],
    ['a.store.ts', "@Injectable({ providedIn: 'root' })\nexport class A {}", 'core/services'],
    ['a.service.ts', "@Injectable({ providedIn: 'root' })\nexport class A {}", 'core/services'],
    ['a-data.ts', "import X from './a.json';\nexport const A = X;", 'core/data'],
    ['a-builder.ts', "import X from './a.json';\nexport function build() {}", 'core/data'],
    ['a-data.ts', "export async function load() { return import('./a.json'); }", 'core/data'],
    ['a-format.ts', "export function format(x: number) { return ''; }", 'shared/utils'],
    ['a.ts', 'export const f = (x: number) => x;', 'shared/utils'],
    ['a.types.ts', 'export interface A { x: number }\nexport type B = 1;', 'shared/models'],
    [
      'a.ts',
      '// export function trong chú thích không tính\nexport const A = { x: 1 };',
      'shared/models',
    ],
  ];
  const wrong = samples.filter(([n, s, want]) => expectedHome(n, s) !== want);
  const menuSamples = [
    ['menu-a.ts', 'export const A_MENU: AppNavConfig = { groups: [] };', true],
    ['nav-menus.spec.ts', "it('x', () => {});", true],
    ['menu-b.ts', 'export function build() {}', false],
    ['menu-c.ts', "@Component({ selector: 'x' })\nexport class C {}", false],
    ['menu.json', '{}', false],
  ];
  for (const [n, src, ok] of menuSamples)
    if ((menusFileError(n, src) === null) !== ok)
      wrong.push([n, src, ok ? 'menus/ nhận' : 'menus/ chặn']);
  if (wrong.length) {
    console.error('KHÔNG ĐẠT: bộ xếp loại sai trên mẫu đối chứng:');
    for (const [n, , want] of wrong) console.error(`  ${n}: muốn ${want}`);
    process.exit(1);
  }
  return samples.length + menuSamples.length;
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

const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');
/** Vùng (`core/data`, `features`…) của một file, theo tiền tố đường dẫn. */
const zoneOf = (f) =>
  [...NON_UI, ...UI, 'environments'].find((z) => rel(f) === z || rel(f).startsWith(z + '/')) ??
  null;
function layerOf(file) {
  const z = zoneOf(file);
  const hit = LAYERS.find(([name]) => name === z);
  return hit ? hit[1] : null;
}

const positives = selfTest();
const errors = [];
if (!fs.existsSync(ROOT)) {
  console.error(`KHÔNG ĐẠT: không thấy ${ROOT}`);
  process.exit(1);
}
const all = walk(ROOT).filter((f) => !rel(f).startsWith('docs/'));
const tsFiles = all.filter((f) => f.endsWith('.ts'));

// ── Cây gốc: chỉ những mục đã biết ───────────────────────────────────────
for (const e of fs.readdirSync(ROOT)) {
  if (!ROOT_ENTRIES.has(e)) errors.push(`${e}: gốc module chỉ có ${[...ROOT_ENTRIES].join(' · ')}`);
}
for (const [top, subs] of Object.entries(SUBDIRS)) {
  const dir = path.join(ROOT, top);
  if (!fs.existsSync(dir)) continue;
  for (const e of fs.readdirSync(dir)) {
    if (!subs.includes(e)) errors.push(`${top}/${e}: ${top}/ chỉ có ${subs.join(' · ')}`);
  }
}

// ── Luật 1: bộ ba component tên trần ─────────────────────────────────────
let components = 0;
for (const f of tsFiles) {
  if (f.endsWith('.spec.ts')) continue;
  const src = fs.readFileSync(f, 'utf8');
  if (!/@Component\s*\(/.test(stripComments(src))) continue;
  components++;
  const r = rel(f);
  if (!UI.includes(zoneOf(f)))
    errors.push(`${r}: component chỉ nằm trong shared/components/ · layouts/ · features/`);
  const dirName = path.basename(path.dirname(f));
  if (path.basename(f, '.ts') !== dirName)
    errors.push(
      `${r}: tên file phải là ${dirName}.ts (trùng tên thư mục, không hậu tố .component)`,
    );
  const stem = f.slice(0, -3);
  if (!fs.existsSync(stem + '.html')) errors.push(`${r}: thiếu ${path.basename(stem)}.html`);
  if (!fs.existsSync(stem + '.spec.ts')) errors.push(`${r}: thiếu ${path.basename(stem)}.spec.ts`);
  if (/\btemplate\s*:\s*[`'"]/.test(stripComments(src)))
    errors.push(`${r}: không viết template inline — tách ra .html`);
}

// ── Luật 2: thư mục giao diện chỉ có component ───────────────────────────
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** File `f` nằm trong thư mục component: chỉ là bộ ba của chính thư mục đó. */
function checkComponentDir(f, nestedParts, where) {
  const r = rel(f);
  const bad = nestedParts.slice(0, -1).find((p) => FORBIDDEN_NESTED.has(p));
  if (bad) {
    errors.push(`${r}: không có thư mục ${bad}/ lồng trong ${where} — xếp theo luật 3`);
    return;
  }
  const dirName = path.basename(path.dirname(f));
  const ok = new RegExp(`^${escape(dirName)}\\.(ts|html|css|spec\\.ts)$`).test(path.basename(f));
  if (!ok)
    errors.push(
      `${r}: thư mục component chỉ chứa ${dirName}.ts|html|spec.ts(|css) — file khác xếp theo luật 3`,
    );
}
for (const f of all) {
  const r = rel(f);
  const parts = r.split('/');
  if (parts[0] === 'layouts' && parts.length >= 4 && parts[parts.length - 2] === 'menus') {
    const err = menusFileError(path.basename(f), fs.readFileSync(f, 'utf8'));
    if (err) errors.push(`${r}: ${err}`);
  } else if (parts[0] === 'layouts') {
    if (parts.length < 3)
      errors.push(`${r}: layouts/ chỉ chứa thư mục khung (main-layout/, auth-layout/…)`);
    else checkComponentDir(f, parts.slice(1), 'layouts/');
  } else if (r.startsWith('shared/components/')) {
    if (parts.length < 4) errors.push(`${r}: shared/components/ chỉ chứa thư mục component`);
    else checkComponentDir(f, parts.slice(2), 'shared/components/');
  } else if (parts[0] === 'features') {
    if (parts.length < 3) {
      errors.push(`${r}: features/ chỉ chứa thư mục chức năng`);
    } else if (parts.length === 3) {
      if (!parts[2].endsWith('.routes.ts'))
        errors.push(`${r}: features/${parts[1]}/ chỉ có *.routes.ts, pages/, components/`);
    } else if (parts[2] !== 'pages' && parts[2] !== 'components') {
      errors.push(
        `${r}: features/${parts[1]}/ chỉ có *.routes.ts, pages/, components/ (gặp ${parts[2]}/)`,
      );
    } else if (parts.length < 5) {
      errors.push(`${r}: ${parts[2]}/ chỉ chứa thư mục component`);
    } else {
      checkComponentDir(f, parts.slice(3), `features/${parts[1]}/${parts[2]}/`);
    }
  }
}

// ── Luật 3 + 4: file không phải component ────────────────────────────────
for (const f of all) {
  const r = rel(f);
  const zone = zoneOf(f);
  if (zone === 'environments') {
    if (!/^environments\/environment(\.\w+)?\.ts$/.test(r))
      errors.push(`${r}: environments/ chỉ có environment.ts, environment.<môi-trường>.ts`);
    else if (expectedHome(path.basename(f), fs.readFileSync(f, 'utf8')) !== 'shared/models')
      errors.push(`${r}: environment chỉ chứa hằng cấu hình`);
    continue;
  }
  if (!NON_UI.includes(zone)) continue;
  if (r.split('/').length !== 3) {
    errors.push(`${r}: ${zone}/ không lồng thư mục con`);
    continue;
  }
  if (f.endsWith('.json')) {
    if (zone !== 'core/data') errors.push(`${r}: file JSON chỉ nằm ở core/data/`);
    continue;
  }
  if (!f.endsWith('.ts')) {
    errors.push(`${r}: ${zone}/ chỉ chứa .ts (+ .json ở core/data/)`);
    continue;
  }
  if (f.endsWith('.spec.ts')) continue;
  const src = fs.readFileSync(f, 'utf8');
  const want = expectedHome(path.basename(f), src);
  if (want !== zone) errors.push(`${r}: theo nội dung thì thuộc ${want}/ (đang ở ${zone}/)`);

  const needsSpec =
    NEEDS_SPEC.has(zone) ||
    (zone === 'core/data' && /^export\s+(async\s+)?function\b/m.test(stripComments(src)));
  if (needsSpec && !fs.existsSync(f.slice(0, -3) + '.spec.ts'))
    errors.push(`${r}: thiếu ${path.basename(f, '.ts')}.spec.ts cạnh file`);
}

// ── Luật 5: phụ thuộc một chiều + kiểu dùng chung ở shared/models ────────
const exportedTypes = new Map();
for (const f of tsFiles) {
  const zone = zoneOf(f);
  if (f.endsWith('.spec.ts') || !NON_UI.includes(zone) || zone === 'shared/models') continue;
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
      errors.push(`${rel(f)}: import ngược tầng từ ${rel(target)} (${LAYER_TEXT})`);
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
          `${rel(f)}: kiểu ${n} lấy từ ${rel(target)} — kiểu dùng ở file khác phải khai ở shared/models/`,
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
  'ĐẠT: cấu trúc onluyenv4 đúng luật (cây gốc, bộ ba tên trần, thư mục giao diện, xếp file theo nội dung, spec, phụ thuộc một chiều).',
);

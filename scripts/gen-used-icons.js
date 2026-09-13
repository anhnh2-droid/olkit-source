/**
 * Rà soát icon: tên nào dự án đang dùng, tên nào chết, nằm ở bộ/file nào.
 *
 * Chạy:  node scripts/gen-used-icons.js --dry    (khuyên dùng: chỉ in báo cáo)
 *        node scripts/gen-used-icons.js          (ghi thêm used.registry.ts)
 *
 * ⚠️ ĐÃ THỬ VÀ THẤT BẠI — đừng lặp lại:
 * Ý tưởng ban đầu là sinh `used.registry.ts` import thẳng 110 hằng SVG để
 * bundler tree-shake, thay cho registry theo bộ. Đo bằng esbuild rất hứa hẹn
 * (274 byte so với 10.665.638 byte), nhưng chuỗi build thật của Angular
 * (ng-packagr + rollup) cho kết quả NGƯỢC LẠI:
 *
 *     docs initial total   564 KB  ->  11.410 KB   (build GÃY, ngưỡng cứng 3 MB)
 *     file chính fesm2022  1.233 KB -> 12.298 KB
 *     chunk solar lazy    10.922 KB ->  2.487 KB
 *
 * 8,4 MB không biến mất, chỉ chuyển từ chunk lazy sang bundle initial. Vì map
 * `{'check': () => SOLAR_CHECK_...}` tham chiếu mọi hằng nên rollup giữ
 * nguyên cả module nguồn (`solar/misc.icons.ts` 7,9 MB) — đúng lặp lại lỗi
 * của SOLAR_ICONS_REGISTRY mà nó định sửa. `sideEffects: false` đã khai sẵn,
 * không đủ.
 *
 * Muốn thật sự nhẹ thì phải tách `collections/solar/misc.icons.ts` (5.647
 * icon trong một file) thành nhiều file nhỏ, để rollup có đơn vị nhỏ hơn mà
 * loại. Đó là việc của script sinh collections, không phải script này.
 *
 * @see documents/MIGRATION-ICONS-TREE-SHAKING.md
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const ICON_LIB_PATH = path.join(PROJECT_ROOT, 'projects/olkit/src/lib/icon');
const REGISTRIES_PATH = path.join(ICON_LIB_PATH, 'registries');
const COLLECTIONS_PATH = path.join(ICON_LIB_PATH, 'collections');
const OUTPUT_FILE = path.join(ICON_LIB_PATH, 'used.registry.ts');

const SCAN_DIRS = [
  path.join(PROJECT_ROOT, 'projects/olkit/src'),
  path.join(PROJECT_ROOT, 'src/app'),
];
const COLLECTIONS = ['olkit', 'solar', 'mynaui'];
const DRY_RUN = process.argv.includes('--dry');

/**
 * Step 1: Quét tên icon đang dùng trong mã nguồn.
 *
 * Bắt ba dạng:
 *   name="check"                     — thẻ ol-icon thường
 *   icon="check"                     — component nhận icon qua thuộc tính
 *   [name]="a ? 'play' : 'pause'"    — ràng buộc động, lấy mọi chuỗi trong đó
 */
function scanUsedIcons() {
  const used = new Set();
  const dong = new Map(); // tên -> vài chỗ dùng, để in ra khi cần tra

  function scanFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const rel = path.relative(PROJECT_ROOT, filePath);

    const patterns = [
      /(?:^|\s)(?:name|icon)="([a-z][a-z0-9:-]*)"/g,
      /\[(?:name|icon)\]="[^"]*?'([a-z][a-z0-9:-]*)'/g,
    ];

    // Ràng buộc động hay chứa khoá state, không phải tên icon:
    //   [icon]="$any(pgState()['icon'])"  -> 'icon' là khoá, bỏ qua
    const KHOA_STATE = new Set([
      'icon',
      'name',
      'type',
      'size',
      'color',
      'variant',
      'shape',
      'state',
    ]);

    patterns.forEach((pattern) => {
      let m;
      while ((m = pattern.exec(content)) !== null) {
        const ten = m[1];
        // Bỏ tên trông như thuộc tính form, không phải icon
        if (ten.length < 2) continue;
        if (KHOA_STATE.has(ten)) continue;
        used.add(ten);
        if (!dong.has(ten)) dong.set(ten, []);
        if (dong.get(ten).length < 2) {
          const soDong = content.slice(0, m.index).split('\n').length;
          dong.get(ten).push(`${rel}:${soDong}`);
        }
      }
    });
  }

  function scanDirectory(dir) {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach((item) => {
      if (item.startsWith('.') || item === 'node_modules') return;
      const full = path.join(dir, item);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        scanDirectory(full);
      } else if (full.endsWith('.html') || full.endsWith('.ts')) {
        // Bỏ file spec: tên icon trong test không phải nhu cầu thật của app
        if (full.endsWith('.spec.ts')) return;
        // Bỏ chính file sinh ra, tránh tự tham chiếu
        if (full === OUTPUT_FILE) return;
        scanFile(full);
      }
    });
  }

  SCAN_DIRS.forEach(scanDirectory);
  return { used, dong };
}

/**
 * Step 2: Đọc registry theo bộ để tra tên icon -> tên hằng SVG.
 * Dạng trong file:  'check': () => SOLAR_CHECK_CIRCLE_LINEAR,
 */
function readRegistries() {
  const ten2sym = new Map(); // 'check' -> { bo, sym }

  COLLECTIONS.forEach((bo) => {
    const f = path.join(REGISTRIES_PATH, `${bo}.registry.ts`);
    if (!fs.existsSync(f)) {
      console.warn(`  ! thiếu ${bo}.registry.ts`);
      return;
    }
    const content = fs.readFileSync(f, 'utf8');
    const re = /'([a-z0-9:-]+)':\s*\(\)\s*=>\s*([A-Z_0-9]+)/g;
    let m;
    while ((m = re.exec(content)) !== null) {
      // Bộ nào tra trước thì giữ, đúng thứ tự olkit -> solar -> mynaui
      if (!ten2sym.has(m[1])) ten2sym.set(m[1], { bo, sym: m[2] });
    }
  });

  return ten2sym;
}

/**
 * Step 3: Đọc collections để tra tên hằng -> file chứa nó.
 * Dạng:  export const OLKIT_3D = `<svg ...>`;
 */
function readCollections() {
  const sym2file = new Map(); // 'OLKIT_3D' -> 'olkit/file-types.icons'

  COLLECTIONS.forEach((bo) => {
    const dir = path.join(COLLECTIONS_PATH, bo);
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir)
      .filter((f) => f.endsWith('.icons.ts'))
      .forEach((f) => {
        const content = fs.readFileSync(path.join(dir, f), 'utf8');
        const re = /^export const ([A-Z_0-9]+)\s*=/gm;
        let m;
        while ((m = re.exec(content)) !== null) {
          sym2file.set(m[1], `${bo}/${f.replace(/\.ts$/, '')}`);
        }
      });
  });

  return sym2file;
}

/**
 * Step 4: Sinh used.registry.ts — import thẳng hằng, gom theo file nguồn.
 */
function generateUsedRegistry(giaiDuoc) {
  // gom theo file nguồn để import gọn
  const theoFile = new Map();
  giaiDuoc.forEach(({ sym, file }, ten) => {
    if (!theoFile.has(file)) theoFile.set(file, new Set());
    theoFile.get(file).add(sym);
  });

  const lines = [];
  lines.push('/**');
  lines.push(' * Registry TĨNH cho icon dự án thật sự dùng — TỰ SINH, đừng sửa tay.');
  lines.push(' *');
  lines.push(' * Sinh lại:  node scripts/gen-used-icons.js');
  lines.push(' *');
  lines.push(' * Khác registries/<bộ>.registry.ts ở chỗ: file này import THẲNG từng');
  lines.push(' * hằng SVG nên bundler tree-shake được. Registry theo bộ gói mọi symbol');
  lines.push(' * vào một map nên kéo cả bộ (đo thật: 274 byte so với 10.665.638 byte).');
  lines.push(' *');
  lines.push(' * @see documents/MIGRATION-ICONS-TREE-SHAKING.md');
  lines.push(' */');
  lines.push('');

  [...theoFile.keys()].sort().forEach((file) => {
    const syms = [...theoFile.get(file)].sort();
    lines.push(`import {`);
    syms.forEach((s) => lines.push(`  ${s},`));
    lines.push(`} from './collections/${file}';`);
  });

  lines.push('');
  lines.push('export const USED_ICONS_REGISTRY: Record<string, () => string> = {');
  [...giaiDuoc.keys()].sort().forEach((ten) => {
    lines.push(`  '${ten}': () => ${giaiDuoc.get(ten).sym},`);
  });
  lines.push('};');
  lines.push('');

  return lines.join('\n');
}

function main() {
  console.log('🔍 Quét icon đang dùng...\n');

  const { used, dong } = scanUsedIcons();
  console.log(`  ${used.size} tên icon xuất hiện trong mã nguồn`);

  const ten2sym = readRegistries();
  console.log(`  ${ten2sym.size} tên có trong registries/`);

  const sym2file = readCollections();
  console.log(`  ${sym2file.size} hằng SVG trong collections/\n`);

  const giaiDuoc = new Map();
  const khongTra = [];

  [...used].sort().forEach((ten) => {
    const v = ten2sym.get(ten);
    if (!v) {
      khongTra.push(ten);
      return;
    }
    const file = sym2file.get(v.sym);
    if (!file) {
      khongTra.push(ten);
      return;
    }
    giaiDuoc.set(ten, { sym: v.sym, file });
  });

  console.log(`✅ Tra được ${giaiDuoc.size} icon`);

  if (khongTra.length) {
    console.log(`\n⚠️  ${khongTra.length} tên KHÔNG tra được (icon chết, alias, hoặc tên động):`);
    khongTra.forEach((t) => {
      console.log(`   - ${t}  ${(dong.get(t) || []).join(', ')}`);
    });
    console.log('\n   Những tên này vẫn chạy qua đường lazy cũ, chỉ chậm hơn một nhịp.');
  }

  const noiDung = generateUsedRegistry(giaiDuoc);
  const kb = Math.round(noiDung.length / 1024);

  if (DRY_RUN) {
    console.log(`\n🧪 --dry: KHÔNG ghi file. Kích thước dự kiến ${kb} KB.`);
    return;
  }

  fs.writeFileSync(OUTPUT_FILE, noiDung, 'utf-8');
  console.log(`\n📝 Đã ghi ${path.relative(PROJECT_ROOT, OUTPUT_FILE)} (${kb} KB)`);
  console.log('\n💡 Bước tiếp: chạy npm run build:lib rồi đo lại bundle.');
}

main();

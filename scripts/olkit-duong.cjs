/**
 * Đường tới mã nguồn thư viện sau hai đợt tách — dùng chung cho các guard.
 *
 * - f8dbd35a (2026-10-28) tách secondary entry: `projects/olkit/src/lib/<x>/…`
 *   thành `projects/olkit/<entry>/src/…`, và tên entry KHÔNG luôn trùng thư mục
 *   cũ (`forms/input` → `input/`, `forms/shared` → `forms-shared/`, `shared` →
 *   `core/`…).
 * - 137de3eb, a600fe18 tách gói icon: `icon`, `icon-shape`, `icon-stack` sang
 *   `projects/olkit-icons/src/lib/`.
 *
 * Gần 30 guard còn đọc `projects/olkit/src/lib` và chết ENOENT từ đó mà không
 * ai thấy. Guard quét cả cây thì dùng `GOC_LIB`; guard nhắc file theo đường cũ
 * thì tra `duongMoi('forms/input/input.component.ts')` — tra theo TÊN FILE, nếu
 * trùng tên thì chọn file có thư mục cũ trong đường mới.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
/** Gốc quét mã thư viện, tương đối với gốc repo. */
const GOC_LIB = ['projects/olkit', 'projects/olkit-icons/src/lib'];
/** Thư mục không phải mã component: dữ liệu icon sinh tự động (13.000+ file). */
const BO_QUA_THU_MUC = new Set(['node_modules', 'dist', 'collections', 'registries']);

/** Mọi file dưới các gốc thư viện, đường tương đối với gốc repo. */
function fileLib(loc = /./) {
  const ra = [];
  const di = (d) => {
    for (const e of fs.readdirSync(path.join(GOC, d), { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) {
        if (!BO_QUA_THU_MUC.has(e.name) && !e.name.endsWith('_test')) di(p);
      } else if (loc.test(e.name)) ra.push(p);
    }
  };
  for (const g of GOC_LIB) di(g);
  return ra;
}

let chiMuc = null;
/** Đường cũ (tương đối với `projects/olkit/src/lib`) → đường mới tương đối với gốc repo. */
function duongMoi(cu) {
  if (!chiMuc) {
    chiMuc = new Map();
    for (const f of fileLib()) {
      const b = path.basename(f);
      if (!chiMuc.has(b)) chiMuc.set(b, []);
      chiMuc.get(b).push(f);
    }
  }
  const ung = chiMuc.get(path.basename(cu)) ?? [];
  if (ung.length <= 1) return ung[0] ?? null;
  const thuMuc = path.dirname(cu).split('/').filter(Boolean);
  const diem = (f) =>
    thuMuc.filter((t) => f.split('/').some((x) => x === t || x.endsWith('-' + t))).length;
  return [...ung].sort((a, b) => diem(b) - diem(a))[0];
}

let congKhaiCache = null;
/**
 * File được export ra người dùng: đi từ `entryFile` trong `ng-package.json` của
 * mọi entry (cả gói chính `olkit-icons`) theo `export … from './x'`, lồng nhau.
 * Trước khi tách, "công khai" nghĩa là có trong `projects/olkit/src/public-api.ts`;
 * nay file đó gần như rỗng, mỗi entry có `src/index.ts` riêng.
 */
function fileCongKhai() {
  if (congKhaiCache) return congKhaiCache;
  const ra = new Set();
  const theo = (file) => {
    if (ra.has(file) || !fs.existsSync(path.join(GOC, file))) return;
    ra.add(file);
    const src = fs.readFileSync(path.join(GOC, file), 'utf8');
    for (const m of src.matchAll(
      /export\s+(?:\*|\{[^}]*\}|type\s+\{[^}]*\})\s+from\s+'(\.[^']+)'/g,
    )) {
      const dich = path.posix.join(path.posix.dirname(file), m[1]);
      theo(fs.existsSync(path.join(GOC, dich + '.ts')) ? dich + '.ts' : `${dich}/index.ts`);
    }
  };
  const goiCha = ['projects/olkit', 'projects/olkit-icons'];
  for (const g of goiCha) {
    const di = (d) => {
      for (const e of fs.readdirSync(path.join(GOC, d), { withFileTypes: true })) {
        if (!e.isDirectory() || BO_QUA_THU_MUC.has(e.name)) continue;
        const ng = path.join(GOC, d, e.name, 'ng-package.json');
        if (fs.existsSync(ng)) {
          const entry = JSON.parse(fs.readFileSync(ng, 'utf8')).lib?.entryFile;
          if (entry) theo(path.posix.join(d, e.name, entry));
        }
      }
    };
    di(g);
    const goc = JSON.parse(fs.readFileSync(path.join(GOC, g, 'ng-package.json'), 'utf8')).lib
      ?.entryFile;
    if (goc) theo(path.posix.join(g, goc));
  }
  congKhaiCache = ra;
  return ra;
}

// Mẫu thử: ba kiểu đổi đường khác nhau phải tra đúng.
for (const [cu, moi] of [
  ['button/button.component.ts', 'projects/olkit/button/src/button.component.ts'],
  ['forms/shared/field-tokens.ts', 'projects/olkit/forms-shared/src/field-tokens.ts'],
  [
    'icon-shape/icon-shape.component.ts',
    'projects/olkit-icons/src/lib/icon-shape/icon-shape.component.ts',
  ],
]) {
  if (duongMoi(cu) !== moi) {
    console.error(`SCRIPT HỎNG — olkit-duong.cjs: ${cu} → ${duongMoi(cu)} (phải là ${moi})`);
    process.exit(2);
  }
}

for (const f of [
  'projects/olkit/dropdown/src/dropdown.component.ts',
  'projects/olkit-icons/src/lib/icon-shape/icon-shape.component.ts',
]) {
  if (!fileCongKhai().has(f)) {
    console.error(`SCRIPT HỎNG — olkit-duong.cjs: ${f} phải là file công khai.`);
    process.exit(2);
  }
}

module.exports = { GOC, GOC_LIB, duongMoi, fileCongKhai, fileLib };

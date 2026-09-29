/**
 * Đồng bộ entry point import-từng-icon: `@edmicro/olkit/icons/<bộ>`.
 *
 * Chạy:  node scripts/sync-icon-entries.mjs          (chép)
 *        node scripts/sync-icon-entries.mjs --check  (guard: bản sao còn khớp?)
 *
 * ## Vì sao phải CHÉP, không trỏ tới một nguồn chung
 *
 * Nguồn SVG ở `projects/olkit/src/lib/icon/collections/<bộ>/` — registry lazy
 * (`name="solar:..."` chưa đăng ký) đọc từ đó. Entry phụ phục vụ
 * `import { SOLAR_STAR_BOLD } from '@edmicro/olkit/icons/solar'`.
 *
 * Hai phía KHÔNG dùng chung được một module: bundler chia chunk theo module,
 * nên module vừa bị app import 2 hằng vừa bị registry lazy dùng hết thì bị kéo
 * NGUYÊN vào bundle chính — đo 2026-09-29: import 2 icon Solar ra main.js
 * 10.404 KB. Còn ng-packagr khoá mỗi entry trong thư mục của nó (TS6059
 * "not under rootDir") nên không trỏ tương đối sang nhau được, và `build.sh`
 * gọi thẳng `ng build olkit` nên không chèn được bước sinh lúc build.
 *
 * Vậy chép y hệt từng byte. Git lưu blob trùng nội dung MỘT lần — repo không
 * phình; gói npm có hai bản, đổi lại import từng icon tree-shake đúng.
 */
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const SRC = join(ROOT, 'projects/olkit/src/lib/icon/collections');
const DEST = join(ROOT, 'projects/olkit/icons');
const SETS = ['olkit', 'solar', 'mynaui', 'lucide'];
const CHECK = process.argv.includes('--check');

const NG_PACKAGE =
  '{ "$schema": "../../../../node_modules/ng-packagr/ng-package.schema.json", "lib": { "entryFile": "index.ts" } }\n';
const INDEX = (set) => `/**
 * \`@edmicro/olkit/icons/${set}\` — import RIÊNG TỪNG icon, bundler bỏ phần không dùng.
 * Dùng kèm \`provideOlIcons\`. Thư mục \`src/\` là BẢN SAO sinh bởi
 * scripts/sync-icon-entries.mjs — sửa ở projects/olkit/src/lib/icon/collections/.
 */
export * from './src/index';
`;

const problems = [];
let files = 0;
for (const set of SETS) {
  const from = join(SRC, set);
  const to = join(DEST, set, 'src');
  const names = readdirSync(from).filter((f) => f.endsWith('.ts'));
  if (!names.includes('index.ts')) problems.push(`${set}: nguồn thiếu index.ts`);
  const expected = {
    [join(DEST, set, 'ng-package.json')]: NG_PACKAGE,
    [join(DEST, set, 'index.ts')]: INDEX(set),
  };
  if (CHECK) {
    for (const [file, content] of Object.entries(expected)) {
      let cur = null;
      try {
        cur = readFileSync(file, 'utf8');
      } catch {}
      if (cur !== content) problems.push(`${file.replace(ROOT + '/', '')} lệch`);
    }
    let destNames = [];
    try {
      destNames = readdirSync(to).filter((f) => f.endsWith('.ts'));
    } catch {}
    for (const n of names) {
      files++;
      let a, b;
      try {
        a = readFileSync(join(from, n));
        b = readFileSync(join(to, n));
      } catch {
        problems.push(`${set}/src/${n} thiếu`);
        continue;
      }
      if (!a.equals(b)) problems.push(`${set}/src/${n} lệch nguồn`);
    }
    for (const n of destNames) if (!names.includes(n)) problems.push(`${set}/src/${n} thừa`);
  } else {
    rmSync(to, { recursive: true, force: true });
    mkdirSync(to, { recursive: true });
    for (const n of names) {
      copyFileSync(join(from, n), join(to, n));
      files++;
    }
    for (const [file, content] of Object.entries(expected)) writeFileSync(file, content);
  }
}

// Đối chứng dương: phải thấy đủ bốn bộ và hàng trăm file, không thì phép quét hỏng.
if (files < 40) {
  console.error(`SCRIPT HỎNG — chỉ thấy ${files} file icon trong ${SRC}.`);
  process.exit(2);
}
if (problems.length) {
  console.error(`KHÔNG ĐẠT: ${problems.length} chỗ lệch giữa entry icon và nguồn:`);
  for (const p of problems.slice(0, 20)) console.error('  ' + p);
  console.error('  Sửa: node scripts/sync-icon-entries.mjs');
  process.exit(1);
}
console.log(
  CHECK
    ? `ĐẠT: ${files} file icon ở 4 entry khớp nguồn từng byte.`
    : `Chép ${files} file icon vào 4 entry ${DEST.replace(ROOT + '/', '')}/<bộ>/src.`,
);

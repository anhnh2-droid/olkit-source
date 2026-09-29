/**
 * Sinh BỘ ICON LÕI — `projects/olkit/src/lib/icon/core.icons.ts`.
 *
 * Chạy:  npx tsx scripts/gen-core-icons.mjs          (ghi file)
 *        npx tsx scripts/gen-core-icons.mjs --check  (guard: file lõi còn đúng?)
 *
 * ## Vì sao cần
 *
 * Component tự vẽ vài chục icon (mũi tên, ✕, ✓, kính lúp, lịch…). Trước đây
 * mỗi icon đó tra qua registry theo BỘ, nạp nguyên bộ: đo 2026-09-29 một app
 * chỉ có ô nhập + select + nút + alert tải 12,9 MB JS, 10,4 MB là bộ Solar.
 * Bộ lõi chép sẵn SVG của đúng các icon thư viện dùng (vài chục KB) vào bundle
 * chính; `OlIconService` tra nó trước, thấy thì không nạp bộ nào.
 *
 * ## Vì sao CHÉP chuỗi SVG, không import hằng
 *
 * `scripts/gen-used-icons.js` ghi lại lần thử import hằng vào thư viện chính:
 * rollup (lúc build thư viện) giữ nguyên cả file nguồn 7,9 MB, bundle ban đầu
 * của docs vọt 564 KB → 11,4 MB. Chép chuỗi thì không kéo theo gì.
 *
 * ## Tra tên y như lúc chạy
 *
 * Danh sách tên lấy từ `check-icons.js --lib-names` (bộ quét có mẫu thử). Mỗi
 * tên tra đúng thuật toán của `OlIconService.getIconSync`: bí danh
 * (`icon-aliases.ts`) thắng tuyệt đối; tên có tiền tố bộ chỉ tra bộ đó; tên
 * trần tra olkit → solar → mynaui → lucide.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import prettier from 'prettier';

const ROOT = process.cwd();
const OUT = join(ROOT, 'projects/olkit/src/lib/icon/core.icons.ts');
const CHECK = process.argv.includes('--check');

const { ICON_ALIASES } = await import(join(ROOT, 'projects/olkit/src/lib/icon/icon-aliases.ts'));
const REGISTRIES = {
  olkit: (await import(join(ROOT, 'projects/olkit/src/lib/icon/registries/olkit.registry.ts')))
    .OLKIT_ICONS_REGISTRY,
  solar: (await import(join(ROOT, 'projects/olkit/src/lib/icon/registries/solar.registry.ts')))
    .SOLAR_ICONS_REGISTRY,
  mynaui: (await import(join(ROOT, 'projects/olkit/src/lib/icon/registries/mynaui.registry.ts')))
    .MYNAUI_ICONS_REGISTRY,
  lucide: (await import(join(ROOT, 'projects/olkit/src/lib/icon/registries/lucide.registry.ts')))
    .LUCIDE_ICONS_REGISTRY,
};
const BARE_ORDER = ['olkit', 'solar', 'mynaui', 'lucide'];

/** Đúng `OlIconService.getCollectionFromName` + `getIconSync`. */
function resolveSvg(name) {
  const norm = name.trim().toLowerCase();
  const resolved = ICON_ALIASES[norm] || norm;
  const hasAlias = resolved !== norm;
  const prefix = ['solar', 'mynaui', 'olkit'].find((p) => norm.startsWith(p + ':'));
  const order = prefix ? [prefix] : BARE_ORDER;
  for (const set of order) {
    const registry = REGISTRIES[set];
    const getter = hasAlias ? registry[resolved] : registry[name] || registry[norm];
    if (getter) return { norm, set, svg: getter() };
  }
  return null;
}

const names = JSON.parse(
  execFileSync('node', ['scripts/check-icons.js', '--lib-names'], { encoding: 'utf8' }),
);
// Đối chứng dương: tên thư viện chắc chắn dùng phải có mặt.
for (const must of ['close', 'check', 'chevron-down', 'magnifer']) {
  if (!names.includes(must)) {
    console.error(`SCRIPT HỎNG — danh sách tên thư viện thiếu "${must}".`);
    process.exit(2);
  }
}

const entries = [];
const missing = [];
for (const name of names) {
  const hit = resolveSvg(name);
  if (hit?.svg) entries.push(hit);
  else missing.push(name);
}
if (missing.length) {
  console.error(`HỎNG: ${missing.length} tên không tra ra SVG: ${missing.join(', ')}`);
  process.exit(1);
}

const bySet = {};
for (const e of entries) bySet[e.set] = (bySet[e.set] || 0) + 1;
const body = entries
  .sort((a, b) => a.norm.localeCompare(b.norm))
  .map((e) => `  ${JSON.stringify(e.norm)}: ${JSON.stringify(e.svg)},`)
  .join('\n');

const source = `/**
 * Bộ icon lõi — SVG của đúng các icon mà component trong thư viện tự vẽ.
 * Sinh tự động bởi scripts/gen-core-icons.mjs — đừng sửa tay.
 *
 * \`OlIconService\` tra bảng này TRƯỚC registry theo bộ: component chỉ dùng
 * icon lõi thì không tải bộ nào (bộ Solar 10 MB). Khoá là tên ĐÃ CHUẨN HOÁ
 * (chữ thường) mà component truyền vào, giá trị là SVG đã tra theo bí danh.
 *
 * ${entries.length} icon · ${Object.entries(bySet)
   .map(([s, n]) => `${s} ${n}`)
   .join(' · ')}
 */
export const CORE_ICONS: Readonly<Record<string, string>> = {
${body}
};
`;
const formatted = await prettier.format(source, {
  ...(await prettier.resolveConfig(OUT)),
  filepath: OUT,
});

if (CHECK) {
  let current = '';
  try {
    current = readFileSync(OUT, 'utf8');
  } catch {
    /* chưa có file */
  }
  if (current !== formatted) {
    console.error(
      'KHÔNG ĐẠT: core.icons.ts lệch với tên icon thư viện đang dùng.\n' +
        '  Sửa: npx tsx scripts/gen-core-icons.mjs',
    );
    process.exit(1);
  }
  console.log(`ĐẠT: bộ lõi khớp ${entries.length} icon thư viện dùng.`);
} else {
  writeFileSync(OUT, formatted);
  console.log(`Ghi ${OUT} — ${entries.length} icon · ${(formatted.length / 1024).toFixed(1)} KB`);
}

#!/usr/bin/env node
/**
 * Sinh bộ icon Lucide cho thư viện: collections + registry + catalog.
 *
 * Chạy lại được nhiều lần (idempotent) — mỗi lần ghi đè toàn bộ file đầu ra từ
 * dữ liệu nguồn, không sửa tại chỗ.
 *
 *   node scripts/gen-lucide-icons.js [--nguon <icons.json>] [--bo-suu-tap <collection.json>] [--thu]
 *
 * Nguồn mặc định là hai file tải sẵn trong /tmp. Lấy lại bằng:
 *   curl -sSL -o /tmp/lucide.json      https://cdn.jsdelivr.net/npm/@iconify-json/lucide/icons.json
 *   curl -sSL -o /tmp/lucide-coll.json "https://api.iconify.design/collection?prefix=lucide"
 *
 * Vì sao CHỈ sinh khoá có tiền tố `lucide:` mà không sinh khoá trần: 64 tên của
 * Lucide trùng với khoá trần của solar/mynaui/olkit. Sinh khoá trần sẽ đổi ngầm
 * hình của những chỗ đang gọi `name="check"`, tuỳ theo bộ nào nạp trước.
 */
const fs = require('fs');
const path = require('path');

const doc = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const thamSo = process.argv.slice(2);
const lay = (co, macDinh) => {
  const i = thamSo.indexOf(co);
  return i >= 0 && thamSo[i + 1] ? thamSo[i + 1] : macDinh;
};
const chayThu = thamSo.includes('--thu');

const NGUON = lay('--nguon', '/tmp/lucide.json');
const BO_SUU_TAP = lay('--bo-suu-tap', '/tmp/lucide-coll.json');
const GOC = path.join(__dirname, '..', 'projects/olkit/src/lib/icon');
const GOC_ASSET = path.join(__dirname, '..', 'src/assets/iconify/lucide');

/**
 * Nhóm suy từ TÊN icon. Iconify KHÔNG khai nhóm nào cho Lucide — cả 1829 icon
 * đều `uncategorized` — nên bảng này là quyết định của mã, không phải nguồn
 * chuẩn. Xếp theo thứ tự: khớp mẫu đầu tiên thì dừng.
 */
const NHOM = [
  [
    'arrows',
    /^(arrow|chevron|corner|move|redo|undo|refresh|rotate|repeat|shuffle|skip|step|fast-forward|rewind)/,
  ],
  ['files', /(file|folder|archive|clipboard|paperclip|save|download|upload|import|export|book)/],
  [
    'communication',
    /(mail|message|send|phone|chat|bell|share|rss|at-sign|inbox|reply|forward|voicemail)/,
  ],
  [
    'media',
    /(play|pause|video|music|camera|image|film|mic|volume|speaker|headphones|radio|disc|audio|podcast)/,
  ],
  [
    'security',
    /(lock|unlock|key|shield|fingerprint|scan|eye|user-check|user-x|verified|badge-check)/,
  ],
  [
    'devices',
    /(monitor|laptop|smartphone|tablet|watch|tv|printer|keyboard|mouse|server|hard-drive|cpu|memory|usb|battery|plug|power)/,
  ],
  [
    'layout',
    /(layout|grid|columns|rows|panel|sidebar|table|align|list|menu|maximize|minimize|square|rectangle)/,
  ],
  [
    'text',
    /(text|type|font|bold|italic|underline|heading|quote|pilcrow|case|spell|indent|wrap|subscript|superscript)/,
  ],
  ['charts', /(chart|trending|activity|gauge|percent|sigma|calculator)/],
  [
    'weather',
    /(cloud|sun|moon|rain|snow|wind|thermometer|umbrella|droplet|zap|tornado|haze|sunrise|sunset)/,
  ],
  [
    'commerce',
    /(shopping|store|credit-card|wallet|banknote|coins|receipt|ticket|gift|package|truck|tag|dollar|euro|pound|bitcoin|handshake)/,
  ],
  ['maps', /(map|navigation|compass|globe|pin|route|milestone|signpost|flag|locate|earth)/],
  ['people', /(user|users|contact|person|baby|accessibility|smile|frown|meh|annoyed|laugh|angry)/],
  ['shapes', /(circle|triangle|hexagon|octagon|diamond|star|heart|shapes|spline|pentagon)/],
  [
    'nature',
    /(tree|leaf|flower|sprout|bug|bird|fish|cat|dog|rabbit|turtle|snail|shell|mountain|waves|flame)/,
  ],
  [
    'edit',
    /(edit|pen|pencil|brush|eraser|highlighter|paintbrush|palette|pipette|crop|scissors|copy|clipboard-copy|trash|delete)/,
  ],
  [
    'code',
    /(code|terminal|braces|brackets|binary|bug|git|github|gitlab|command|variable|regex|function)/,
  ],
];
const timNhom = (ten) => (NHOM.find(([, re]) => re.test(ten)) || ['other'])[0];

/** `a-arrow-down` → `LUCIDE_A_ARROW_DOWN`. */
const tenHang = (ten) => 'LUCIDE_' + ten.toUpperCase().replace(/[^A-Z0-9]+/g, '_');

function dungSvg(body, w, h) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}

function main() {
  const nguon = doc(NGUON);
  const bst = doc(BO_SUU_TAP);
  const hien = bst.uncategorized || [];
  const rong = nguon.width || 24;
  const cao = nguon.height || 24;

  // ─── đối chứng dương: dữ liệu nguồn phải đọc được và khớp nhau ───
  const thieu = hien.filter((t) => !nguon.icons[t]);
  if (!hien.length || thieu.length) {
    console.error(
      'NGUỒN HỎNG — %d tên hiển thị, %d tên không có thân SVG',
      hien.length,
      thieu.length,
    );
    process.exit(2);
  }

  const dsIcon = hien
    .map((ten) => ({
      ten,
      nhom: timNhom(ten),
      hang: tenHang(ten),
      svg: dungSvg(nguon.icons[ten].body, rong, cao),
    }))
    .sort((a, b) => a.ten.localeCompare(b.ten));

  // tên hằng phải duy nhất, nếu không hai icon ghi đè nhau im lặng
  const dem = new Map();
  for (const i of dsIcon) dem.set(i.hang, (dem.get(i.hang) || 0) + 1);
  const trung = [...dem].filter(([, n]) => n > 1);
  if (trung.length) {
    console.error('TÊN HẰNG TRÙNG:', trung.slice(0, 5));
    process.exit(2);
  }

  const theoNhom = new Map();
  for (const i of dsIcon) {
    if (!theoNhom.has(i.nhom)) theoNhom.set(i.nhom, []);
    theoNhom.get(i.nhom).push(i);
  }

  if (chayThu) {
    console.log('CHẠY THỬ — không ghi file nào\n');
    console.log('icon: %d · nhóm: %d', dsIcon.length, theoNhom.size);
    for (const [n, ds] of [...theoNhom].sort((a, b) => b[1].length - a[1].length)) {
      console.log('  ' + n.padEnd(16) + String(ds.length).padStart(5));
    }
    return;
  }

  // ─── 1. collections/lucide/<nhóm>.icons.ts ───
  fs.mkdirSync(path.join(GOC, 'collections/lucide'), { recursive: true });
  for (const [nhom, ds] of theoNhom) {
    const noi = [
      '/**',
      ` * Lucide Icons - ${nhom}`,
      ' * Tree-shakeable individual exports',
      ' * Auto-generated: scripts/gen-lucide-icons.js — ĐỪNG SỬA TAY',
      ' */',
      '',
      ...ds.map((i) => `export const ${i.hang} = \`${i.svg}\`;\n`),
    ].join('\n');
    fs.writeFileSync(path.join(GOC, `collections/lucide/${nhom}.icons.ts`), noi);
  }
  fs.writeFileSync(
    path.join(GOC, 'collections/lucide/index.ts'),
    [
      '/**',
      ' * Lucide Icons - Barrel Export',
      ' */',
      '',
      ...[...theoNhom.keys()].sort().map((n) => `export * from './${n}.icons';`),
      '',
    ].join('\n'),
  );

  // ─── 2. registries/lucide.registry.ts ───
  const nhapTheoNhom = [...theoNhom.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const reg = [
    '/**',
    ' * LUCIDE Icons Registry',
    ' * Auto-generated: scripts/gen-lucide-icons.js — ĐỪNG SỬA TAY',
    ' *',
    ' * CHỈ có khoá mang tiền tố `lucide:`. 64 tên của Lucide trùng với khoá trần',
    ' * của solar/mynaui/olkit; sinh khoá trần sẽ đổi ngầm hình ở những chỗ đang',
    ' * gọi tên trần, tuỳ bộ nào nạp trước.',
    ' */',
    '',
    ...nhapTheoNhom.map(
      ([nhom, ds]) =>
        `import {\n${ds.map((i) => `  ${i.hang},`).join('\n')}\n} from '../collections/lucide/${nhom}.icons';`,
    ),
    '',
    'export const LUCIDE_ICONS_REGISTRY: Record<string, () => string> = {',
    ...dsIcon.map((i) => `  'lucide:${i.ten}': () => ${i.hang},`),
    '};',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(GOC, 'registries/lucide.registry.ts'), reg);

  // ─── 3. src/assets/iconify/lucide/catalog.json ───
  fs.mkdirSync(GOC_ASSET, { recursive: true });
  fs.writeFileSync(
    path.join(GOC_ASSET, 'catalog.json'),
    JSON.stringify({
      prefix: 'lucide',
      title: 'Lucide',
      total: dsIcon.length,
      license: {
        title: 'ISC',
        spdx: 'ISC',
        url: 'https://github.com/lucide-icons/lucide/blob/main/LICENSE',
      },
      styles: { '': 'Regular' },
      icons: dsIcon.map((i) => [i.ten, i.nhom, 'regular']),
    }) + '\n',
  );

  const byte = (p) => fs.statSync(p).size;
  console.log('icon: %d · nhóm: %d', dsIcon.length, theoNhom.size);
  console.log(
    'registry: %s KB',
    (byte(path.join(GOC, 'registries/lucide.registry.ts')) / 1024).toFixed(0),
  );
  console.log('catalog : %s KB', (byte(path.join(GOC_ASSET, 'catalog.json')) / 1024).toFixed(0));
  const tongCol = [...theoNhom.keys()].reduce(
    (s, n) => s + byte(path.join(GOC, `collections/lucide/${n}.icons.ts`)),
    0,
  );
  console.log('collections: %s KB / %d file', (tongCol / 1024).toFixed(0), theoNhom.size);
}

main();

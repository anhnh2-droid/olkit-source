#!/usr/bin/env node
/**
 * Gác GIÁ TRỊ MẶC ĐỊNH trong bảng API docs: cột `default` phải khớp giá trị
 * thật mà `input()`/`model()` khai trong mã.
 *
 * `check-bang-api.js` chỉ gác việc dòng có TỒN TẠI hay không — nó không đọc
 * cột `default`, nên bảng ghi sai giá trị vẫn ĐẠT. Chạy lần đầu (2026-09-15)
 * bắt được 11 dòng sai thật, trong đó hai ca ngược nhau:
 *
 *   /autocomplete  mã 'md'  · bảng ghi 'base'
 *   /toggle        mã 'base' · bảng ghi 'md'   (mà union còn không có 'md')
 *
 * và một dòng gán nhầm component: `/carousel` công bố `active` kiểu `number`
 * mặc định `0`, trong khi `ol-carousel` dùng `activeIndex`, còn `active` là
 * `boolean` của `ol-carousel-slide`.
 *
 * BỐN SAI DƯƠNG phải loại, nếu không guard sẽ đỏ trên mã đúng:
 *
 *  1. Giá trị là TEMPLATE LITERAL (`ol-tab-${++n}`) — docs buộc phải mô tả
 *     bằng lời, không chép nguyên được.
 *  2. `input<string>()` KHÔNG tham số — mặc định thật là `undefined`, đọc thô
 *     ra chuỗi rỗng.
 *  3. Giá trị là mảng / object / lời gọi hàm — so chuỗi thô vô nghĩa.
 *  4. Chuỗi CHỨA DẤU PHẨY (`'Tìm lệnh, trang, thiết lập…'`) — regex cắt tại
 *     dấu phẩy đầu tiên thì báo oan. Phải bắt trọn literal chuỗi trước.
 *
 * Chỉ đọc mảng `DocApiProperty[]` / `DocApiEvent[]`, KHÔNG đọc
 * `PlaygroundControl[]` — playground có cột `default` riêng cho khung thử,
 * không phải tài liệu API.
 */
const fs = require('fs');
const { fileLib } = require('./olkit-duong.cjs');
const path = require('path');
const { KEO_THEM, TRANG_GOP, BANG_INTERFACE } = require('./ban-do-trang-docs');

/** Bỏ nháy bao ngoài (bảng hay ghi `"'brand'"`), trả chuỗi so sánh được. */
function chuan(v) {
  if (v == null) return null;
  let s = String(v).trim();
  for (let i = 0; i < 2; i++) s = s.replace(/^["'`]|["'`]$/g, '').trim();
  return s;
}

function duyet(thuMuc, re, ra = []) {
  for (const e of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const f = path.join(thuMuc, e.name);
    if (e.isDirectory()) duyet(f, re, ra);
    else if (re.test(f) && !f.endsWith('.spec.ts')) ra.push(f);
  }
  return ra;
}

/** selector -> { thuMuc, macDinh: Map<tên, giá trị đã chuẩn hoá> } */
function traLib() {
  const bang = new Map();
  for (const f of fileLib(/\.ts$/)) {
    const ts = fs.readFileSync(f, 'utf8');
    const m =
      ts.match(/selector:\s*'(ol-[a-z-]+)'/) ??
      (() => {
        const d = ts.match(/selector:\s*'\[ol([A-Z][a-zA-Z0-9]*)\]'/);
        return d ? [d[0], 'ol-' + d[1].replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()] : null;
      })();
    if (!m) continue;
    const macDinh = new Map();
    // Bắt TRỌN literal chuỗi trước rồi mới tới giá trị trần — sai dương (4).
    for (const x of ts.matchAll(
      /(?:readonly\s+)?([a-zA-Z0-9_]+)\s*=\s*(?:input|model)\s*<[^>]*>\s*\(\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`|[^,)]*?)\s*(?:,|\))/g,
    )) {
      if (/^[({[]/.test(x[2])) continue; // sai dương (3)
      // Hằng khai ở đầu cùng file (`const DEFAULT_VIEW: DataTableView = 'table'`)
      // — tra ra literal, không so tên hằng với cột default của bảng.
      const hang = /^[A-Z][A-Z0-9_]*$/.test(x[2])
        ? ts.match(
            new RegExp(
              `\\bconst\\s+${x[2]}\\s*(?::[^=]+)?=\\s*('[^']*'|"[^"]*"|-?\\d[\\d.]*|true|false)\\s*;`,
            ),
          )
        : null;
      macDinh.set(x[1], chuan(hang ? hang[1] : x[2]));
    }
    bang.set(m[1], { thuMuc: path.dirname(f), macDinh });
  }
  return bang;
}

/** Các mảng `DocApiProperty[]`/`DocApiEvent[]` -> [{ name, default }]. */
function bangApiCua(src) {
  const ra = new Map();
  for (const m of src.matchAll(/readonly\s+(\w+)\s*:\s*DocApi(?:Property|Event)\[\]\s*=\s*\[/g)) {
    let i = src.indexOf('[', m.index + m[0].length - 1);
    let d = 0;
    let j = i;
    for (; j < src.length; j++) {
      if (src[j] === '[') d++;
      else if (src[j] === ']') {
        d--;
        if (!d) break;
      }
    }
    const than = src.slice(i, j);
    const dong = [];
    for (const x of than.matchAll(/\{\s*name:\s*'([^']+)'[\s\S]{0,400}?\n\s*\}/g)) {
      const dd = x[0].match(/default:\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^,\n}]+)/);
      if (dd) dong.push({ ten: x[1], macDinh: chuan(dd[1]) });
    }
    ra.set(m[1], dong);
  }
  return ra;
}

const lib = traLib();

// ── Mẫu thử nhúng ─────────────────────────────────────────────────────────
const hong = [];
// Mẫu kiểm CƠ CHẾ đọc mặc định, không kiểm giá trị của riêng badge. Neo cũ là
// `ol-badge.theme` = 'gray'; `theme` nay là bí danh mặc định chuỗi rỗng nên
// chuyển sang `color` — trục thật, mặc định vẫn 'gray'.
if (lib.get('ol-badge')?.macDinh.get('color') !== 'gray') {
  hong.push('không đọc được mặc định ol-badge.color');
}
// Sai dương (4): chuỗi có dấu phẩy phải đọc TRỌN, không cắt giữa.
if (lib.get('ol-command')?.macDinh.get('placeholder') !== 'Tìm lệnh, trang, thiết lập…') {
  hong.push(
    'cắt nhầm chuỗi mặc định có dấu phẩy: ' +
      JSON.stringify(lib.get('ol-command')?.macDinh.get('placeholder')),
  );
}
// Directive attribute selector phải tra được (cùng luật với check-bang-api).
if (!lib.has('ol-tooltip')) hong.push('không nhận directive selector [olTooltip]');
{
  const mau = bangApiCua(
    `readonly xProps: DocApiProperty[] = [\n    {\n      name: 'a',\n      default: "'brand'",\n    },\n  ];`,
  );
  const d = mau.get('xProps')?.[0];
  if (d?.ten !== 'a' || d?.macDinh !== 'brand') hong.push('không cắt được cột default');
}
{
  // Playground KHÔNG được đọc — nó có cột `default` riêng cho khung thử.
  const mau = bangApiCua(
    `readonly playgroundControls: PlaygroundControl[] = [{ name: 'size', default: 'md' }];`,
  );
  if (mau.size !== 0) hong.push('đọc nhầm PlaygroundControl[] như bảng API');
}
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const h of hong) console.error('  ' + h);
  process.exit(2);
}

/** Gom mặc định của cả họ (mọi selector cùng thư mục): tên -> [[sel, giá trị]] */
function hoCua(sel) {
  const tm = lib.get(sel)?.thuMuc;
  const ra = new Map();
  for (const [s, v] of lib) {
    if (v.thuMuc !== tm) continue;
    for (const [k, d] of v.macDinh) {
      if (!ra.has(k)) ra.set(k, []);
      ra.get(k).push([s, d]);
    }
  }
  return ra;
}

/** Sai dương (1) và (2): không so được thì bỏ qua. */
const khongSoDuoc = (ds) => ds.some(([, v]) => /\$\{/.test(String(v)) || v === '');

// ── Quét thật ─────────────────────────────────────────────────────────────
const loi = [];
let soDong = 0;
let soTrang = 0;
for (const f of duyet('src/app/modules/docs', /-doc\.component\.ts$/)) {
  const src = fs.readFileSync(f, 'utf8');
  const trang = f.replace('src/app/modules/docs/', '').split('/')[0];
  const ten = trang.replace(/-doc$/, '');
  const gop = TRANG_GOP[trang];
  const chinh = gop ? gop[0] : ['ol-' + ten, 'ol-' + ten.replace(/s$/, '')].find((x) => lib.has(x));
  if (!chinh) continue;
  soTrang++;

  const ho = hoCua(chinh);
  for (const sel of [...(gop ?? []), ...(KEO_THEM[trang] ?? [])]) {
    if (!lib.has(sel)) {
      console.error(`SCRIPT HỎNG: bản đồ nhắc selector không tồn tại: ${sel}`);
      process.exit(2);
    }
    for (const [k, v] of hoCua(sel)) {
      if (!ho.has(k)) ho.set(k, []);
      ho.get(k).push(...v);
    }
  }

  for (const [tenBang, dong] of bangApiCua(src)) {
    if (BANG_INTERFACE.has(tenBang)) continue;
    for (const { ten: nm, macDinh } of dong) {
      const ds = ho.get(nm);
      if (!ds || khongSoDuoc(ds)) continue;
      soDong++;
      if (!ds.some(([, v]) => v === macDinh)) {
        loi.push(
          `${trang}  ${tenBang}  ${nm}  bảng="${macDinh}"  mã=${ds
            .map(([s, v]) => `${s}:"${v}"`)
            .join(' ')}`,
        );
      }
    }
  }
}

console.log(`Đối chiếu ${soDong} cột default trên ${soTrang} trang · ${lib.size} selector lib`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} cột default không khớp mã\n`);
  for (const l of loi) console.error('  ' + l);
  console.error('\n  Sửa bảng cho đúng mã, hoặc sửa mã nếu Figma nói khác.');
  console.error('  Đừng sửa mã chỉ để bảng hết báo lỗi — Figma là nguồn chuẩn.');
  process.exit(1);
}
console.log('ĐẠT: mọi cột default trong bảng API đều khớp giá trị thật trong mã.');

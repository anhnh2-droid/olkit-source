#!/usr/bin/env node
/**
 * Sinh `src/app/modules/onluyenv4/core/data/manager-materials-report.json` từ
 * `documents/Bao_cao_HLS_HP.xlsx` — bảng Học liệu số của Sở GD Hải Phòng.
 *
 * Chạy: `node scripts/gen-bao-cao-hls.cjs`
 *
 * ## Vì sao có script này thay vì chép tay 475 dòng
 *
 * File nguồn sẽ còn được gửi lại mỗi kỳ. Chép tay một lần nữa là 475 cơ hội
 * gõ nhầm một chữ số mà không ai đối chiếu nổi; chạy lại script thì JSON mới
 * khác JSON cũ ĐÚNG ở phần số liệu, và `git diff` đọc được.
 *
 * ## Không thêm thư viện đọc xlsx
 *
 * `.xlsx` là gói zip chứa vài file XML — bộ GHI của dự án
 * (`shared/utils/xlsx.ts`) cũng tự viết vì đúng lý do này. Ở đây chỉ cần đọc
 * một sheet chữ/số, nên script tự bóc zip bằng `zlib` có sẵn của Node thay vì
 * gọi `unzip`/`Expand-Archive` — thứ không chắc có, và trên Windows thì
 * `Expand-Archive` còn từ chối đuôi `.xlsx`.
 *
 * Script DỪNG khi dữ liệu nguồn tự mâu thuẫn (một trường hai cấp học, một mã
 * môn hai tên, một cặp trường–môn hai dòng) thay vì lặng lẽ lấy giá trị cuối:
 * ba thứ đó là lỗi của file nguồn, và lấy bừa thì bảng sai mà không ai biết.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'documents', 'Bao_cao_HLS_HP.xlsx');
const OUT = path.join(ROOT, 'src/app/modules/onluyenv4/core/data/manager-materials-report.json');

/** Ngày chốt số liệu — KHÔNG có trong file nguồn; sửa tay khi nhận file mới. */
const SNAPSHOT_AT = '2026-12-21';
const PROVINCE = 'Sở Giáo dục và Đào tạo Hải Phòng';

/** Thứ tự cấp học trên ô lọc — nhỏ → lớn, không theo thứ tự gặp trong file. */
const LEVEL_ORDER = ['Tiểu học', 'THCS', 'THCS & THPT', 'THPT'];

function die(msg) {
  console.error(`gen-bao-cao-hls: ${msg}`);
  process.exit(1);
}

const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Bóc MỘT file ra khỏi gói zip.
 *
 * Đọc theo BẢNG THƯ MỤC TRUNG TÂM ở cuối gói chứ không quét tuần tự từ đầu:
 * bản ghi cục bộ có thể bật cờ "kích thước ghi sau dữ liệu", lúc đó độ dài ở
 * phần đầu là 0 và quét tuần tự sẽ đọc lệch.
 */
function readZipEntry(buf, wanted) {
  let end = buf.length - 22;
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) die('không thấy phần cuối gói zip — file nguồn hỏng?');

  let p = buf.readUInt32LE(end + 16);
  const count = buf.readUInt16LE(end + 10);
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) die('bảng thư mục zip hỏng');
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const offset = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    if (name === wanted) {
      const localNameLen = buf.readUInt16LE(offset + 26);
      const localExtraLen = buf.readUInt16LE(offset + 28);
      const start = offset + 30 + localNameLen + localExtraLen;
      const data = buf.subarray(start, start + size);
      if (method === 0) return data.toString('utf8');
      if (method === 8) return zlib.inflateRawSync(data).toString('utf8');
      return die(`cách nén ${method} chưa hỗ trợ`);
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  return die(`gói không có ${wanted}`);
}

const decode = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

/** Mỗi `<row>` → `{ A: '…', B: '…' }`; ô trống không có khoá. */
function readRows(xml) {
  const out = [];
  const rowRe = /<row[^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g;
  let m;
  while ((m = rowRe.exec(xml))) {
    const cells = {};
    const cellRe = /<c ([^>]*?)(\/>|>([\s\S]*?)<\/c>)/g;
    let c;
    while ((c = cellRe.exec(m[2]))) {
      const attrs = c[1];
      const inner = c[3] || '';
      const ref = (attrs.match(/r="([A-Z]+)\d+"/) || [])[1];
      const type = (attrs.match(/t="([^"]+)"/) || [])[1];
      let value = '';
      if (type === 'inlineStr') {
        value = decode([...inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join(''));
      } else {
        const v = inner.match(/<v>([\s\S]*?)<\/v>/);
        if (v) value = decode(v[1]);
      }
      if (ref) cells[ref] = value.trim();
    }
    out.push({ r: Number(m[1]), cells });
  }
  return out;
}

const raw = readRows(readZipEntry(fs.readFileSync(SRC), 'xl/worksheets/sheet1.xml'));
// Dòng 1 là đầu bảng; dòng cuối "Tổng" không có SchoolID nên tự rụng.
const body = raw.slice(1).filter((row) => row.cells.B);
if (!body.length) die('sheet không có dòng dữ liệu nào');

const num = (v, r, col) => {
  const n = Number(v || 0);
  if (!Number.isInteger(n) || n < 0)
    die(`dòng ${r} cột ${col}: số không hợp lệ ${JSON.stringify(v)}`);
  return n;
};

const schools = new Map();
const subjects = new Map();
const levels = new Set();
const seen = new Set();
const rows = [];

for (const { r, cells } of body) {
  const schoolId = cells.B;
  const subjectId = cells.E;
  if (!subjectId) die(`dòng ${r}: thiếu mã môn`);
  if (!cells.C) die(`dòng ${r}: thiếu tên trường`);
  if (!cells.D) die(`dòng ${r}: thiếu cấp học`);

  const known = schools.get(schoolId);
  if (known && known.name !== cells.C) die(`dòng ${r}: trường ${schoolId} mang hai tên`);
  if (known && known.level !== cells.D) die(`dòng ${r}: trường ${schoolId} mang hai cấp học`);
  schools.set(schoolId, { name: cells.C, level: cells.D });
  levels.add(cells.D);

  const subjectName = subjects.get(subjectId);
  if (subjectName && subjectName !== cells.F) die(`dòng ${r}: mã môn ${subjectId} mang hai tên`);
  subjects.set(subjectId, cells.F);

  const key = `${schoolId}|${subjectId}`;
  if (seen.has(key)) die(`dòng ${r}: cặp trường–môn ${key} xuất hiện hai lần`);
  seen.add(key);

  rows.push({
    schoolId,
    subjectId,
    lecture: num(cells.G, r, 'G'),
    presentation: num(cells.H, r, 'H'),
    interactive: num(cells.I, r, 'I'),
    assessment: num(cells.J, r, 'J'),
    selfStudy: num(cells.K, r, 'K'),
    pending: num(cells.L, r, 'L'),
  });
}

for (const level of levels) {
  if (!LEVEL_ORDER.includes(level)) die(`cấp học lạ "${level}" — bổ sung vào LEVEL_ORDER`);
}

const byName = (a, b) => a.name.localeCompare(b.name, 'vi');

const data = {
  province: PROVINCE,
  snapshotAt: SNAPSHOT_AT,
  source: 'documents/Bao_cao_HLS_HP.xlsx',
  levels: LEVEL_ORDER.filter((l) => levels.has(l)).map((name) => ({ id: slug(name), name })),
  subjects: [...subjects].map(([id, name]) => ({ id, name })).sort(byName),
  schools: [...schools]
    .map(([id, s]) => ({ id, name: s.name, levelId: slug(s.level) }))
    .sort(byName),
  rows,
};

fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log(
  `gen-bao-cao-hls: ${data.rows.length} dòng · ${data.schools.length} trường · ` +
    `${data.subjects.length} môn · ${data.levels.length} cấp → ${path.relative(ROOT, OUT)}`,
);

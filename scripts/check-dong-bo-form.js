#!/usr/bin/env node
/**
 * Gác CHÍN component họ form dùng CHUNG một thang kích thước.
 *
 * Đo ngày 2026-09-23, trước khi có bảng chuẩn — mỗi component tự khai riêng và
 * chúng đã trôi khỏi nhau:
 *
 *   thiếu cỡ `xl`   3 component  (select · autocomplete · input-counter)
 *   nền sai          3 component  (autocomplete · timepicker · datepicker)
 *   viền sai         5 component
 *   đệm ngang lệch   2px ở ba cỡ đầu (datepicker so với input)
 *   cỡ chữ `sm` lệch 2px (14px vs 12px)
 *
 * NỀN VÀ VIỀN LỆCH CHỈ LỘ Ở CHẾ ĐỘ TỐI. Chế độ sáng `--bg-secondary` và
 * `--bg-secondary-medium` cùng ra `#f9fafb`; chế độ tối là `gray-950` vs
 * `gray-800`. Người dựng nhìn chế độ sáng, thấy giống hệt nhau, nên lỗi này
 * sống rất lâu — đó là lý do phải có guard chứ không trông vào mắt người.
 *
 * VÌ SAO LÀ GUARD CHỨ KHÔNG PHẢI SPEC: spec thư viện chạy trong trình duyệt
 * giả, không có `node:fs` để đọc tệp nguồn. Mà jsdom cũng không tính CSS nên
 * dựng component rồi đọc `getComputedStyle` chỉ ra chuỗi rỗng.
 *
 * Bảng chuẩn là `projects/olkit/src/lib/forms/shared/field-tokens.ts` —
 * guard này đọc chính tệp đó, không chép giá trị. Đổi thang thì sửa một chỗ.
 */
const fs = require('fs');
const path = require('path');

const LIB = 'projects/olkit';
const { duongMoi } = require('./olkit-duong.cjs');
const BANG_CHUAN = `${LIB}/forms-shared/src/field-tokens.ts`;

/**
 * Chín component họ form.
 *
 * `heightKind: 'min'` cho component cao theo nội dung — `ol-select` nhiều lựa
 * chọn, `ol-tag-input` nhiều thẻ. Chúng phải giãn khi nội dung xuống dòng nên
 * dùng `min-h-*`; `h-*` cố định sẽ cắt mất.
 *
 * `coIcon: true` thì bỏ qua phép kiểm đệm ngang: component có icon cố định
 * dùng `ps-*` thay `px-*` để chừa chỗ cho icon.
 */
const FIELDS = [
  { ten: 'input', duong: 'forms/input/input.component', height: 'fixed' },
  { ten: 'select', duong: 'forms/select/select.component', height: 'min' },
  { ten: 'autocomplete', duong: 'forms/autocomplete/autocomplete.component', height: 'min' },
  {
    ten: 'timepicker',
    duong: 'forms/timepicker/timepicker.component',
    height: 'fixed',
    coIcon: true,
  },
  {
    ten: 'tag-input',
    duong: 'forms/tag-input/tag-input.component',
    height: 'min',
    // Dùng `p-*` (đệm bốn phía) chứ không `px-*`: thẻ tag bên trong cần đệm
    // dọc để không dính vào viền ô. Khác biệt hợp lý, không phải lệch thang.
    coIcon: true,
  },
  {
    ten: 'input-counter',
    duong: 'forms/input-counter/input-counter.component',
    height: 'fixed',
    coIcon: true,
  },
  { ten: 'datepicker', duong: 'datepicker/datepicker.component', height: 'fixed', coIcon: true },
  {
    ten: 'date-range-picker',
    duong: 'datepicker/date-range-picker.component',
    height: 'fixed',
    coIcon: true,
  },
];

/** Đọc bảng chuẩn từ chính tệp nguồn, không chép giá trị vào guard. */
function docBangChuan() {
  const src = fs.readFileSync(BANG_CHUAN, 'utf8');
  const lay = (ten) => {
    const m = src.match(new RegExp(`export const ${ten}[^=]*=\\s*\\{([^}]*)\\}`, 's'));
    if (!m) throw new Error(`Không đọc được ${ten} trong ${BANG_CHUAN}`);
    return Object.fromEntries([...m[1].matchAll(/(\w+):\s*'([^']+)'/g)].map((x) => [x[1], x[2]]));
  };
  return {
    height: lay('FIELD_HEIGHT'),
    minHeight: lay('FIELD_MIN_HEIGHT'),
    paddingX: lay('FIELD_PADDING_X'),
    text: lay('FIELD_TEXT'),
  };
}

/** Đọc cả `.ts` lẫn `.html` — lớp nằm ở cả hai chỗ tuỳ component. */
function docNguon(duong) {
  const phan = [];
  for (const ext of ['.ts', '.html']) {
    // `duong` vẫn viết theo cây cũ `src/lib/…`; tra sang đường sau tách entry.
    const p = duongMoi(duong + ext);
    if (p && fs.existsSync(p)) phan.push(fs.readFileSync(p, 'utf8'));
  }
  return phan.join('\n');
}

/**
 * Tìm một lớp Tailwind NGUYÊN VẸN.
 *
 * Hai bẫy đã mắc khi viết hàm này:
 *
 *   1. Không có ranh giới thì `h-1` khớp vào `h-10` — sai dương, guard báo
 *      xanh trong khi mã vẫn hỏng.
 *   2. Ranh giới thiếu dấu CHẤM thì bỏ sót `[class.h-9]=` của binding Angular
 *      — sai âm, guard báo đỏ trong khi mã đúng. Lần chạy đầu ra 32 lỗi giả,
 *      trong đó `ol-input` (vốn là chuẩn) cũng bị báo thiếu cả bốn cỡ.
 *
 * Ranh giới sau: khoảng trắng · nháy các loại · `:` (biến thể Tailwind) ·
 * `[` `]` · `.` (binding Angular) · `=` · `"` `'`.
 */
function coLop(src, lop) {
  const esc = lop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[\\s'"\`:\\[.])${esc}($|[\\s'"\`\\]=])`).test(src);
}

/**
 * Component đã chuyển sang bảng chuẩn thì viết `FIELD_HEIGHT.sm` chứ không
 * viết `'h-9'` — quét chuỗi không thấy, và đó là SAI ÂM: guard báo đỏ trong
 * khi component làm đúng hơn cả yêu cầu.
 *
 * Nhận cả hai cách: chuỗi trần (component chưa chuyển) và tham chiếu bảng
 * (component đã chuyển).
 */
function dungBangChuan(src, tenBang, co) {
  // Dạng tra tĩnh: `FIELD_HEIGHT.sm`
  if (new RegExp(`${tenBang}\\.${co}\\b`).test(src)) return true;

  // Dạng tra ĐỘNG: `FIELD_PADDING_X[this.resolvedSize()]` — component tra cả
  // bảng bằng một biến nên đương nhiên phủ mọi cỡ. Không nhận dạng này thì
  // guard báo thiếu đúng những component làm chuẩn nhất.
  return new RegExp(`${tenBang}\\[`).test(src);
}

/**
 * Đệm ngang đạt chuẩn khi: có lớp trần, tra `FIELD_PADDING_X`, hoặc tra CẢ
 * HAI bảng tách đầu `FIELD_PADDING_START` + `FIELD_PADDING_END` (ô có icon bỏ
 * đệm phía có icon — `ol-input`, `ol-select`). Chỉ một trong hai là thiếu.
 */
function coDemNgang(src, co) {
  return (
    coLop(src, chuan.paddingX[co]) ||
    dungBangChuan(src, 'FIELD_PADDING_X', co) ||
    (dungBangChuan(src, 'FIELD_PADDING_START', co) && dungBangChuan(src, 'FIELD_PADDING_END', co))
  );
}

const CO = ['sm', 'base', 'lg', 'xl'];
const chuan = docBangChuan();
const loi = [];
let soDo = 0;

// ── Mẫu thử: guard phải tự bắt được lỗi tiêm vào ────────────────────
// Neo vào CƠ CHẾ tìm lớp, không neo vào giá trị đang gác — neo vào giá trị
// thì lúc đổi thang là mẫu thử đỏ theo và che mất lỗi thật.
const mauThu = [
  [coLop('class="h-10 px-3"', 'h-10'), true, 'tìm được lớp có thật'],
  [coLop('class="h-10 px-3"', 'h-1'), false, 'KHÔNG khớp nhầm tiền tố h-1 vào h-10'],
  [coLop("'px-2.5'", 'px-2.5'), true, 'tìm được lớp trong nháy đơn'],
  [coLop("'px-2.5'", 'px-2'), false, 'KHÔNG khớp nhầm px-2 vào px-2.5'],
  // Binding Angular — bẫy làm lần chạy đầu ra 32 lỗi GIẢ
  [coLop('[class.h-9]="size() === \'sm\'"', 'h-9'), true, 'thấy lớp trong [class.x]='],
  [coLop('[class.h-10]="x"', 'h-1'), false, 'KHÔNG khớp h-1 vào [class.h-10]'],
  // Nhánh tham chiếu bảng chuẩn
  [dungBangChuan('${FIELD_HEIGHT.sm} px-3', 'FIELD_HEIGHT', 'sm'), true, 'thấy tham chiếu bảng'],
  [dungBangChuan('${FIELD_HEIGHT.sm}', 'FIELD_HEIGHT', 'base'), false, 'KHÔNG nhầm cỡ khác'],
  // Nhánh tra ĐỘNG — phải nhận, nhưng KHÔNG được nhận nhầm bảng khác
  [dungBangChuan('FIELD_PADDING_X[this.size()]', 'FIELD_PADDING_X', 'xl'), true, 'thấy tra động'],
  [
    dungBangChuan('FIELD_PADDING_X[x]', 'FIELD_HEIGHT', 'sm'),
    false,
    'tra động KHÔNG nhận nhầm bảng',
  ],
  [dungBangChuan('không có gì', 'FIELD_HEIGHT', 'sm'), false, 'nguồn trắng thì không nhận'],
  // Bảng đệm tách hai đầu: phải đủ CẶP mới tính
  [coDemNgang('FIELD_PADDING_START[s] FIELD_PADDING_END[s]', 'sm'), true, 'nhận cặp START + END'],
  [coDemNgang('FIELD_PADDING_START[s]', 'sm'), false, 'chỉ START thì KHÔNG nhận'],
];
for (const [thuc, mong, ten] of mauThu) {
  if (thuc !== mong) {
    console.error(`MẪU THỬ HỎNG: ${ten}`);
    process.exit(2);
  }
}

for (const f of FIELDS) {
  const src = docNguon(f.duong);
  if (src.length < 500) {
    console.error(`KHÔNG đọc được nguồn của ${f.ten} (${f.duong}) — đường dẫn sai?`);
    process.exit(2);
  }

  const bangCao = f.height === 'min' ? chuan.minHeight : chuan.height;
  const tenBang = f.height === 'min' ? 'FIELD_MIN_HEIGHT' : 'FIELD_HEIGHT';

  for (const co of CO) {
    soDo++;
    if (!coLop(src, bangCao[co]) && !dungBangChuan(src, tenBang, co)) {
      loi.push(`${f.ten}  cỡ ${co}: thiếu ${bangCao[co]}`);
    }
  }

  if (!f.coIcon) {
    for (const co of CO) {
      soDo++;
      if (!coDemNgang(src, co)) {
        loi.push(`${f.ten}  cỡ ${co}: thiếu đệm ${chuan.paddingX[co]}`);
      }
    }
  }

  // Cỡ chữ: `text-xs` hợp lệ ở chữ trợ giúp và huy hiệu. Chỉ là lỗi khi nó
  // đứng CÙNG DÒNG với một lớp chiều cao — tức đang tả chính ô nhập.
  soDo++;
  const dongChuNho = src
    .split('\n')
    .filter((d) => /\btext-xs\b/.test(d) && /\b(min-)?h-(9|10|12|13)\b/.test(d));
  if (dongChuNho.length > 0) {
    loi.push(`${f.ten}  ô nhập dùng text-xs (phải là text-sm, 14px)`);
  }

  // Nền và viền — bậc `-medium`, lệch chỉ lộ ở chế độ tối.
  soDo += 2;
  const nenTran = coLop(src, 'bg-neutral-secondary');
  const nenMedium = coLop(src, 'bg-neutral-secondary-medium');
  if ((nenTran || nenMedium) && !nenMedium) {
    loi.push(`${f.ten}  nền phải là bg-neutral-secondary-medium (lệch ở chế độ tối)`);
  } else if (nenTran && nenMedium) {
    loi.push(`${f.ten}  còn sót bg-neutral-secondary trần cạnh bản -medium`);
  }

  const vienTran = coLop(src, 'border-default');
  const vienMedium = coLop(src, 'border-default-medium');
  if ((vienTran || vienMedium) && !vienMedium) {
    loi.push(`${f.ten}  viền phải là border-default-medium (lệch ở chế độ tối)`);
  }
}

console.log(
  `Quét ${FIELDS.length} component họ form · ${soDo} phép đo · mẫu thử ${mauThu.length}/${mauThu.length}`,
);

if (loi.length > 0) {
  console.error(`\nKHÔNG ĐẠT — ${loi.length} chỗ lệch thang chuẩn:\n`);
  for (const d of loi) console.error(`  ${d}`);
  console.error(`\nThang chuẩn ở ${BANG_CHUAN}.`);
  console.error('Sửa component cho khớp, đừng nới bảng chuẩn để guard hết đỏ.');
  process.exit(1);
}

console.log('ĐẠT: chín component họ form cùng một thang.');

#!/usr/bin/env node
/**
 * Gác hoạ tiết `ol-pattern` (20 kiểu Figma "Pattern" #1240:55097):
 *
 *   1. Mỗi kiểu trong `OL_PATTERN_TYPES` có file `styles/patterns/<kiểu>.svg`
 *      và luật `.ol-pattern--<kiểu>` trỏ đúng file trong `styles/patterns.css`.
 *   2. Không có SVG / luật thừa (kiểu đã gỡ khỏi danh sách mà file còn nằm lại).
 *   3. SVG đã lọc nền của frame Figma: không còn nền xám #F0F0F0 hay khung tối
 *      #101828 — còn thì mask phủ đặc cả khối thành một mảng màu.
 *   4. `ng-package.json` chép SVG vào gói (thiếu thì consumer import CSS mà
 *      url() trỏ vào hư không, hoạ tiết im lặng biến mất).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const LIB = path.join(ROOT, 'projects/olkit');
const STYLES = path.join(LIB, 'src/styles');
const src = fs.readFileSync(path.join(LIB, 'src/lib/pattern/pattern.component.ts'), 'utf8');
const list = src.match(/OL_PATTERN_TYPES = \[([\s\S]*?)\] as const/);
if (!list) {
  console.error('KHÔNG ĐẠT: không đọc được OL_PATTERN_TYPES');
  process.exit(1);
}
const types = [...list[1].matchAll(/'([a-z-]+)'/g)].map((m) => m[1]);
const css = fs.readFileSync(path.join(STYLES, 'patterns.css'), 'utf8');
const svgs = fs.readdirSync(path.join(STYLES, 'patterns')).filter((f) => f.endsWith('.svg'));
const errors = [];

for (const t of types) {
  const file = path.join(STYLES, 'patterns', `${t}.svg`);
  if (!fs.existsSync(file)) errors.push(`${t}: thiếu styles/patterns/${t}.svg`);
  else {
    const svg = fs.readFileSync(file, 'utf8').toUpperCase();
    if (svg.includes('#F0F0F0') || svg.includes('#101828'))
      errors.push(`${t}.svg: còn nền frame Figma (#F0F0F0 / #101828)`);
  }
  if (!css.includes(`.ol-pattern--${t} {`) || !css.includes(`url('./patterns/${t}.svg')`))
    errors.push(`${t}: patterns.css thiếu luật .ol-pattern--${t} trỏ ./patterns/${t}.svg`);
}
for (const f of svgs) {
  if (!types.includes(f.replace(/\.svg$/, '')))
    errors.push(`patterns/${f}: thừa — không có trong OL_PATTERN_TYPES`);
}
const ngp = JSON.parse(fs.readFileSync(path.join(LIB, 'ng-package.json'), 'utf8'));
if (
  !(ngp.assets || []).some(
    (a) => typeof a === 'object' && /patterns/.test(a.input) && /svg/.test(a.glob),
  )
)
  errors.push('ng-package.json: chưa chép styles/patterns/*.svg vào gói');

if (errors.length) {
  console.error(`KHÔNG ĐẠT: ${errors.length} lỗi hoạ tiết\n`);
  errors.forEach((e) => console.error('  ' + e));
  process.exit(1);
}
console.log(`ĐẠT: ${types.length} hoạ tiết — đủ SVG đã lọc nền, luật CSS, chép vào gói.`);
